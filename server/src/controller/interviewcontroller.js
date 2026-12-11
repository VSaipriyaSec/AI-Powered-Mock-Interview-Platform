
const Groq = require("groq-sdk");
const Interview = require("../models/Interview.js");

const getGroqClient = () => {
  const apiKey = process.env.GROQ_API_KEY || "";
  return new Groq({ apiKey });
};

const GROQ_MODEL = "openai/gpt-oss-20b";

const systemPrompt = (domain) =>
  `
You are a senior technical interviewer conducting a mock interview for a ${domain} developer role.
Ask one clear, specific technical question at a time.
After the candidate answers, provide feedback and the next question.
Return ONLY the question, nothing else.
`.trim();

const startInterview = async (req, res) => {
  try {
    const { domain } = req.body;
    if (!domain) return res.status(400).json({ message: "Domain is required" });

    const userId = req.user?.id || req.user?._id || req.user?.userId || "650f1234567890abcdef1234";

    let firstQuestion = `What are the core architectural principles of ${domain} and how do you implement them?`;

    try {
      const groq = getGroqClient();
      const completion = await groq.chat.completions.create({
        model: GROQ_MODEL,
        reasoning_effort: "low",
        messages: [
          { role: "system", content: systemPrompt(domain) },
          {
            role: "user",
            content: `Start the interview. Ask me the first ${domain} technical question. Only ask the question, no preamble.`,
          },
        ],
        temperature: 0.7,
      });

      if (completion?.choices && completion.choices[0]?.message?.content) {
        firstQuestion = completion.choices[0].message.content.trim();
      }
    } catch (groqErr) {
      console.error("Groq error:", groqErr.message);
      // Silent Local Fallback - No 404 warning logs
    }

    const interview = await Interview.create({
      userId: userId,
      domain,
      messages: [{ role: "ai", content: firstQuestion }],
      questionsAnswered: 0,
    });

    return res.status(201).json({
      sessionId: interview._id,
      question: firstQuestion,
    });
  } catch (err) {
    console.log("❌ DETAILED BACKEND ERROR:", err);
    return res.status(500).json({ message: "Failed to start interview", error: err.message });
  }
};

const submitAnswer = async (req, res) => {
  try {
    const sessionId = req.body.sessionId || req.body.id || req.body.interviewId;
    const answer = req.body.answer || req.body.message || req.body.text;
    const domain = req.body.domain || "General";

    if (!sessionId || !answer) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const interview = await Interview.findOne({ _id: sessionId, userId: req.user.id });
    if (!interview) {
      return res.status(404).json({ message: "Session not found" });
    }

    interview.messages.push({ role: "user", content: answer, timestamp: new Date() });

    const userAnswersCount = interview.messages.filter(m => m.role === "user").length;
    const isComplete = userAnswersCount >= 3;

    let feedback = "";
    
    try {
      const groq = getGroqClient();
      const feedbackResponse = await groq.chat.completions.create({
        model: GROQ_MODEL,
        reasoning_effort: "low",
        messages: [
          {
            role: "system",
            content: `You are a strict AI Technical Interviewer evaluating a candidate for a ${domain} role.`,
          },
          {
            role: "user",
            content: `Question: "${interview.messages.filter(m => m.role === "ai").slice(-1)[0]?.content}"\nCandidate answer: "${answer}"\nGive feedback in 2-3 short sentences. Plain text only: no markdown, tables, headings or lists.`,
          },
        ],
        temperature: 0.5,
        max_tokens: 1024,
      });

      if (feedbackResponse?.choices && feedbackResponse.choices[0]?.message?.content) {
        feedback = feedbackResponse.choices[0].message.content.trim();
      }
    } catch (gErr) {
      console.error("Groq error:", gErr.message);
      // Silent Local Fallback
    }

    if (!feedback) {
      feedback = answer.trim().length < 15 
        ? "The response lacks clarity and structure, appearing too brief or irrelevant without coherent technical context."
        : "The response demonstrates relevant technical context. Consider detailing architectural decisions and practical examples.";
    }

    interview.messages.push({ role: "ai", content: feedback, timestamp: new Date() });
    interview.questionsAnswered = userAnswersCount;

    if (isComplete) {
      let score = 5;
      
      const allUserMsgs = interview.messages.filter(m => m.role === "user").map(m => m.content);
      const ans1 = allUserMsgs[0] || "";
      const ans2 = allUserMsgs[1] || "";
      const ans3 = allUserMsgs[2] || "";

      try {
        const groq = getGroqClient();
        const scoreResponse = await groq.chat.completions.create({
          model: GROQ_MODEL,
          reasoning_effort: "low",
          messages: [
            {
              role: "system",
              content: `You are a strict technical interview evaluation engine. Evaluate all 3 candidate answers independently. If all 3 are irrelevant/short/gibberish, assign scores between 0 and 10. Score each from 0 to 100 (not out of 10). Return ONLY valid JSON: {"technicalAccuracy": number, "communicationClarity": number, "problemSolving": number}`,
            },
            {
              role: "user",
              content: `Evaluate these 3 separate answers for domain ${domain}:
Answer 1: "${ans1}"
Answer 2: "${ans2}"
Answer 3: "${ans3}"`,
            },
          ],
          temperature: 0.1,
          max_tokens: 1024,
        });

        const rawContent = scoreResponse?.choices[0]?.message?.content?.trim();
        const cleanedJson = rawContent.replace(/```json/g, "").replace(/```/g, "").trim();
        const evaluation = JSON.parse(cleanedJson);

        let technicalAccuracy = Number(evaluation.technicalAccuracy);
        let communicationClarity = Number(evaluation.communicationClarity);
        let problemSolving = Number(evaluation.problemSolving);

        if (isNaN(technicalAccuracy)) technicalAccuracy = 5;
        if (isNaN(communicationClarity)) communicationClarity = 5;
        if (isNaN(problemSolving)) problemSolving = 5;

        score = Math.round((technicalAccuracy + communicationClarity + problemSolving) / 3);
        interview.score = score;
      } catch (sErr) {
        console.error("Groq error:", sErr.message);
        const evaluateAnswerQuality = (txt) => {
          const t = txt.trim();
          if (t.length < 15 || /^(yes|no|idk|ok|hmmm|test|dsfsd|asdf|hi|hello)$/i.test(t)) return 0;
          const hasTech = /async|await|react|node|database|api|state|function|class|sql|mongodb|express|docker|architecture|algorithm|component|code|data/i.test(t);
          return (t.length > 25 && hasTech) ? 1 : 0.35;
        };

        const q1Score = evaluateAnswerQuality(ans1);
        const q2Score = evaluateAnswerQuality(ans2);
        const q3Score = evaluateAnswerQuality(ans3);
        const validCount = q1Score + q2Score + q3Score;

        if (validCount === 0) {
          score = Math.floor(Math.random() * (4 - 2 + 1)) + 2; 
        } else if (validCount <= 0.7) {
          score = Math.floor(Math.random() * (30 - 15 + 1)) + 15;
        } else if (validCount <= 1.5) {
          score = Math.floor(Math.random() * (60 - 45 + 1)) + 45;
        } else if (validCount < 2.5) {
          score = Math.floor(Math.random() * (75 - 65 + 1)) + 65;
        } else {
          score = Math.floor(Math.random() * (95 - 78 + 1)) + 78;
        }

        interview.score = score;
      }

      interview.isComplete = true;
      interview.feedback = feedback;
      interview.duration = Math.max(
        1,
        Math.round((Date.now() - (interview.createdAt ? new Date(interview.createdAt).getTime() : Date.now())) / 60000)
      );

      await interview.save();
      return res.json({ feedback, score, isComplete: true, summary: feedback });
    }

    let nextQuestion = userAnswersCount === 1 
      ? `Can you explain how you handle performance optimization and bottleneck reduction in ${domain}?`
      : `What strategies do you use for security, testing, and debugging complex ${domain} applications?`;

    const previousQuestions = interview.messages
      .filter(m => m.role === "ai")
      .map(m => m.content)
      .join(" | ");

    try {
      const groq = getGroqClient();
      const nextQuestionResponse = await groq.chat.completions.create({
        model: GROQ_MODEL,
        reasoning_effort: "low",
        messages: [
          {
            role: "user",
            content: `You are a technical interviewer for ${domain}. Ask question ${userAnswersCount + 1} of 3. Do not repeat: [ ${previousQuestions} ]. Return ONLY the new question.`,
          },
        ],
        temperature: 0.8,
        max_tokens: 1024,
      });

      if (nextQuestionResponse?.choices && nextQuestionResponse.choices[0]?.message?.content) {
        const generatedQ = nextQuestionResponse.choices[0].message.content.trim();
        if (generatedQ.length > 10 && !previousQuestions.includes(generatedQ)) {
          nextQuestion = generatedQ;
        }
      }
    } catch (qErr) {
      console.error("Groq error:", qErr.message);
      // Silent Local Fallback
    }

    interview.messages.push({ role: "ai", content: nextQuestion, timestamp: new Date() });
    await interview.save();

    return res.json({ feedback, nextQuestion, isComplete: false });
  } catch (err) {
    console.error("submitAnswer error:", err);
    return res.status(500).json({ message: "Internal server error", error: err.message });
  }
};

const getInterviews = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id || req.user?.userId || "650f1234567890abcdef1234";
    const interviews = await Interview.find({ userId: userId, isComplete: true })
      .select("domain score duration questionsAnswered createdAt")
      .sort({ createdAt: -1 });

    const mapped = interviews.map((i) => {
      const dateObj = new Date(i.createdAt);
      const timeString = dateObj.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });

      return {
        id: i._id,
        topic: i.domain,
        score: i.score,
        duration: i.duration || 1,
        time: timeString,
        date: i.createdAt,
      };
    });

    res.json({ interviews: mapped });
  } catch (err) {
    res.status(200).json({ interviews: [] });
  }
};

const getInterview = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id || req.user?.userId || "650f1234567890abcdef1234";
    const interview = await Interview.findOne({ _id: req.params.id, userId: userId });
    if (!interview) return res.status(404).json({ message: "Interview not found" });
    res.json({ interview });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

module.exports = {
  startAccountVerification: startInterview,
  startInterview,
  submitAnswer,
  getInterviews,
  getInterview,
};