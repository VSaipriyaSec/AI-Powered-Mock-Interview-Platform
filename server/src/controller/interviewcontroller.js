// const Groq = require("groq-sdk");
// const Interview = require("../models/Interview.js");

// const GROQ_KEY = process.env.GROQ_API_KEY || "gsk_JdAcfamwbOjrvQWGI7hWgdyb3FfY497srvcWqA23aHBG2Dx75FP";
// const groq = new Groq({ apiKey: GROQ_KEY });

// const systemPrompt = (domain) =>
//   `
// You are a senior technical interviewer conducting a mock interview for a ${domain} developer role.
// Ask one clear, specific technical question at a time.
// After the candidate answers, provide feedback and the next question.
// Return ONLY the question, nothing else.
// `.trim();

// const startInterview = async (req, res) => {
//   try {
//     const { domain } = req.body;
//     if (!domain) return res.status(400).json({ message: "Domain is required" });

//     const userId = req.user?.id || req.user?._id || req.user?.userId || "650f1234567890abcdef1234";

//     let firstQuestion = `What are the core architectural principles of ${domain} and how do you implement them?`;

//     try {
//       const completion = await groq.chat.completions.create({
//         model: "llama-3.1-8b-instant",
//         messages: [
//           { role: "system", content: systemPrompt(domain) },
//           {
//             role: "user",
//             content: `Start the interview. Ask me the first ${domain} technical question. Only ask the question, no preamble.`,
//           },
//         ],
//         temperature: 0.7,
//       });

//       if (completion?.choices[0]?.message?.content) {
//         firstQuestion = completion.choices[0].message.content.trim();
//       }
//     } catch (groqErr) {
//       console.error("⚠️ Groq API Failed:", groqErr.message);
//     }

//     const interview = await Interview.create({
//       userId: userId,
//       domain,
//       messages: [{ role: "ai", content: firstQuestion }],
//       questionsAnswered: 0,
//     });

//     return res.status(201).json({
//       sessionId: interview._id,
//       question: firstQuestion,
//     });
//   } catch (err) {
//     console.log("❌ DETAILED BACKEND ERROR:", err);
//     return res.status(500).json({ message: "Failed to start interview", error: err.message });
//   }
// };

// const submitAnswer = async (req, res) => {
//   try {
//     const sessionId = req.body.sessionId || req.body.id || req.body.interviewId;
//     const answer = req.body.answer || req.body.message || req.body.text;
//     const domain = req.body.domain || "General";

//     if (!sessionId || !answer) {
//       return res.status(400).json({ message: "Missing required fields" });
//     }

//     const interview = await Interview.findOne({ _id: sessionId });
//     if (!interview) {
//       return res.status(404).json({ message: "Session not found" });
//     }

//     // Count how many user answers have been submitted so far
//     const userAnswersCount = interview.messages.filter(m => m.role === "user").length;
//     const isComplete = userAnswersCount >= 2; // Total 3 questions (0, 1, 2)

//     let feedback = "Good effort! Try to elaborate more with architectural design patterns and practical examples.";
    
//     try {
//       const feedbackResponse = await groq.chat.completions.create({
//         model: "llama-3.1-8b-instant",
//         messages: [
//           {
//             role: "user",
//             content: `You are an expert ${domain} interview evaluator. Provide constructive feedback on this answer in 2-3 sentences: "${answer}"`,
//           },
//         ],
//         temperature: 0.7,
//         max_tokens: 200,
//       });
//       if (feedbackResponse?.choices[0]?.message?.content) {
//         feedback = feedbackResponse.choices[0].message.content.trim();
//       }
//     } catch (gErr) {
//       console.error("⚠️ Groq Feedback Error:", gErr.message);
//     }

//     // Push user answer and AI feedback into messages history
//     interview.messages.push({ role: "user", content: answer, timestamp: new Date() });
//     interview.messages.push({ role: "ai", content: feedback, timestamp: new Date() });
//     interview.questionsAnswered = userAnswersCount + 1;

//     if (isComplete) {
//       let score = 50; 
//       try {
//         const scoreResponse = await groq.chat.completions.create({
//           model: "llama-3.1-8b-instant",
//           messages: [
//             {
//               role: "user",
//               content: `You are an extremely strict technical interviewer. Review the candidate's answers given throughout the interview: "${allUserAnswers}".
// Scoring Rules:
// - If answers are blank, extremely short (e.g., "no", "yes", "i don't know"), or completely irrelevant, assign a failing score between 20 and 45.
// - If answers show partial knowledge, assign a score between 50 and 70.
// - If answers are detailed, accurate, and include technical explanations, assign a score between 75 and 98.
// Return ONLY a single integer number representing the final score, nothing else.`,
//             },
//           ],
//           temperature: 0.1,
//           max_tokens: 10,
//         });
//         const scoreRaw = scoreResponse?.choices[0]?.message?.content?.trim();
//         const parsedScore = parseInt(scoreRaw);
//         if (!isNaN(parsedScore)) {
//           score = Math.max(20, Math.min(98, parsedScore));
//         }
//       } catch (sErr) {
//         console.error("⚠️ Groq Score Error:", sErr.message);
//       }

//       interview.score = score;
//       interview.isComplete = true;
//       interview.feedback = feedback;
//       interview.duration = Math.max(
//         1,
//         Math.round((Date.now() - (interview.createdAt ? interview.createdAt.getTime() : Date.now())) / 60000)
//       );

//       await interview.save();
//       return res.json({ feedback, score, isComplete: true });
//     }

//     // Generate guaranteed unique questions based on stage
//     let nextQuestion = userAnswersCount === 0 
//       ? `Can you explain how you handle performance optimization and bottleneck reduction in ${domain}?`
//       : `What strategies do you use for security, testing, and debugging complex ${domain} applications?`;

//     const previousQuestions = interview.messages
//       .filter(m => m.role === "ai")
//       .map(m => m.content)
//       .join(" | ");

//     try {
//       const nextQuestionResponse = await groq.chat.completions.create({
//         model: "llama-3.1-8b-instant",
//         messages: [
//           {
//             role: "user",
//             content: `You are a strict senior technical interviewer for ${domain}. 
// This is question number ${userAnswersCount + 2} of 3. 
// Generate a completely NEW and DIFFERENT technical question. 
// CRITICAL: Do NOT repeat any of these previously asked questions: [ ${previousQuestions} ]. 
// Return ONLY the new question, nothing else.`,
//           },
//         ],
//         temperature: 0.9,
//         max_tokens: 150,
//       });
//       if (nextQuestionResponse?.choices[0]?.message?.content) {
//         const generatedQ = nextQuestionResponse.choices[0].message.content.trim();
//         if (generatedQ.length > 10 && !previousQuestions.includes(generatedQ)) {
//           nextQuestion = generatedQ;
//         }
//       }
//     } catch (qErr) {
//       console.error("⚠️ Groq Next Question Error:", qErr.message);
//     }

//     interview.messages.push({ role: "ai", content: nextQuestion, timestamp: new Date() });
//     await interview.save();

//     return res.json({ feedback, nextQuestion, isComplete: false });
//   } catch (err) {
//     console.error("submitAnswer error:", err);
//     return res.status(500).json({ message: "Internal server error", error: err.message });
//   }
// };

// const getInterviews = async (req, res) => {
//   try {
//     const userId = req.user?.id || req.user?._id || req.user?.userId || "650f1234567890abcdef1234";
//     const interviews = await Interview.find({ userId: userId, isComplete: true })
//       .select("domain score duration questionsAnswered createdAt")
//       .sort({ createdAt: -1 });

//     const mapped = interviews.map((i) => ({
//       id: i._id,
//       topic: i.domain,
//       score: i.score,
//       duration: i.duration,
//       date: i.createdAt,
//     }));

//     res.json({ interviews: mapped });
//   } catch (err) {
//     res.status(200).json({ interviews: [] });
//   }
// };

// const getInterview = async (req, res) => {
//   try {
//     const userId = req.user?.id || req.user?._id || req.user?.userId || "650f1234567890abcdef1234";
//     const interview = await Interview.findOne({ _id: req.params.id, userId: userId });
//     if (!interview) return res.status(404).json({ message: "Interview not found" });
//     res.json({ interview });
//   } catch (err) {
//     res.status(500).json({ message: "Server error", error: err.message });
//   }
// };

// module.exports = {
//   startInterview,
//   submitAnswer,
//   getInterviews,
//   getInterview,
// };

// const Groq = require("groq-sdk");
// const Interview = require("../models/Interview.js");

// const GROQ_KEY = process.env.GROQ_API_KEY || "gsk_JdAcfamwbOjrvQWGI7hWgdyb3FfY497srvcWqA23aHBG2Dx75FP";
// const groq = new Groq({ apiKey: GROQ_KEY });

// const systemPrompt = (domain) =>
//   `
// You are a senior technical interviewer conducting a mock interview for a ${domain} developer role.
// Ask one clear, specific technical question at a time.
// After the candidate answers, provide feedback and the next question.
// Return ONLY the question, nothing else.
// `.trim();

// const startInterview = async (req, res) => {
//   try {
//     const { domain } = req.body;
//     if (!domain) return res.status(400).json({ message: "Domain is required" });

//     const userId = req.user?.id || req.user?._id || req.user?.userId || "650f1234567890abcdef1234";

//     let firstQuestion = `What are the core architectural principles of ${domain} and how do you implement them?`;

//     try {
//       const completion = await groq.chat.completions.create({
//         model: "llama-3.1-8b-instant",
//         messages: [
//           { role: "system", content: systemPrompt(domain) },
//           {
//             role: "user",
//             content: `Start the interview. Ask me the first ${domain} technical question. Only ask the question, no preamble.`,
//           },
//         ],
//         temperature: 0.7,
//       });

//       if (completion?.choices && completion.choices[0]?.message?.content) {
//         firstQuestion = completion.choices[0].message.content.trim();
//       }
//     } catch (groqErr) {
//       console.error("⚠️ Groq API Failed:", groqErr.message);
//     }

//     const interview = await Interview.create({
//       userId: userId,
//       domain,
//       messages: [{ role: "ai", content: firstQuestion }],
//       questionsAnswered: 0,
//     });

//     return res.status(201).json({
//       sessionId: interview._id,
//       question: firstQuestion,
//     });
//   } catch (err) {
//     console.log("❌ DETAILED BACKEND ERROR:", err);
//     return res.status(500).json({ message: "Failed to start interview", error: err.message });
//   }
// };

// const submitAnswer = async (req, res) => {
//   try {
//     const sessionId = req.body.sessionId || req.body.id || req.body.interviewId;
//     const answer = req.body.answer || req.body.message || req.body.text;
//     const domain = req.body.domain || "General";

//     if (!sessionId || !answer) {
//       return res.status(400).json({ message: "Missing required fields" });
//     }

//     const interview = await Interview.findOne({ _id: sessionId });
//     if (!interview) {
//       return res.status(404).json({ message: "Session not found" });
//     }

//     // Save user message to database history
//     interview.messages.push({ role: "user", content: answer, timestamp: new Date() });

//     const userAnswersCount = interview.messages.filter(m => m.role === "user").length;
//     const isComplete = userAnswersCount >= 3;

//     // Mental Logic: Strict answer validation prompt
//     let feedback = "";
    
//     try {
//       const feedbackResponse = await groq.chat.completions.create({
//         model: "llama-3.1-8b-instant",
//         messages: [
//           {
//             role: "system",
//             content: `You are a strict AI Technical Interviewer evaluating a candidate for a ${domain} role.`,
//           },
//           {
//             role: "user",
//             content: `Evaluate the following answer provided by the candidate: "${answer}".
            
// RULES FOR EVALUATION:
// - If the answer is random gibberish (e.g., "dghjkgkh", "dsadsf"), extremely short (e.g., "yes", "no", "idk"), or lacks technical substance:
//   Return feedback in this exact tone:
//   "The response lacks clarity and structure, as it appears to be a random string of characters or an insufficient answer without any coherent explanation or technical context. To improve, the candidate should focus on providing well-organized and technically accurate answers that demonstrate their knowledge and communication skills. Additionally, the candidate should strive to provide more depth and relevant examples to support their responses."

// - If the answer contains genuine technical explanation, evaluate its accuracy and provide constructive feedback in 2-3 sentences.`,
//           },
//         ],
//         temperature: 0.5,
//         max_tokens: 250,
//       });

//       if (feedbackResponse?.choices && feedbackResponse.choices[0]?.message?.content) {
//         feedback = feedbackResponse.choices[0].message.content.trim();
//       }
//     } catch (gErr) {
//       console.error("⚠️ Groq Feedback Error:", gErr.message);
//     }

//     // Fallback critique logic if API fails or returns empty string
//     if (!feedback) {
//       const isGibberishOrShort = answer.trim().length < 5 || /^[a-zA-Z]{1,10}$/.test(answer.trim()) && !["react", "node", "async", "await", "fetch"].includes(answer.trim().toLowerCase());
//       if (isGibberishOrShort) {
//         feedback = "The response lacks clarity and structure, as it appears to be a random string of characters without any coherent explanation or technical context. To improve, the candidate should focus on providing well-organized and technically accurate answers that demonstrate their knowledge and communication skills.";
//       } else {
//         feedback = "The response requires more technical depth. Consider detailing architectural decisions and providing practical examples.";
//       }
//     }

//     // Push AI feedback message
//     interview.messages.push({ role: "ai", content: feedback, timestamp: new Date() });
//     interview.questionsAnswered = userAnswersCount;

//     if (isComplete) {
//       let score = 30;
//       const allUserAnswers = interview.messages
//         .filter(m => m.role === "user")
//         .map(m => m.content)
//         .join(" | ");

//       try {
//         const scoreResponse = await groq.chat.completions.create({
//           model: "llama-3.1-8b-instant",
//           messages: [
//             {
//               role: "user",
//               content: `You are an interview scorer. Review candidate answers: "${allUserAnswers}".
//               If answers are short/gibberish, assign score between 15 and 35. If solid, assign 70 to 95. Return ONLY a single integer.`,
//             },
//           ],
//           temperature: 0.1,
//           max_tokens: 5,
//         });

//         const scoreRaw = scoreResponse?.choices[0]?.message?.content?.trim();
//         const parsedScore = parseInt(scoreRaw);
//         if (!isNaN(parsedScore)) {
//           score = Math.max(15, Math.min(98, parsedScore));
//         }
//       } catch (sErr) {
//         console.error("⚠️ Groq Score Error:", sErr.message);
//       }

//       interview.score = score;
//       interview.isComplete = true;
//       interview.feedback = feedback;
//       interview.duration = Math.max(
//         1,
//         Math.round((Date.now() - (interview.createdAt ? new Date(interview.createdAt).getTime() : Date.now())) / 60000)
//       );

//       await interview.save();
//       return res.json({ feedback, score, isComplete: true, summary: feedback });
//     }

//     // Next question generation
//     let nextQuestion = userAnswersCount === 1 
//       ? `Can you explain how you handle performance optimization and bottleneck reduction in ${domain}?`
//       : `What strategies do you use for security, testing, and debugging complex ${domain} applications?`;

//     const previousQuestions = interview.messages
//       .filter(m => m.role === "ai")
//       .map(m => m.content)
//       .join(" | ");

//     try {
//       const nextQuestionResponse = await groq.chat.completions.create({
//         model: "llama-3.1-8b-instant",
//         messages: [
//           {
//             role: "user",
//             content: `You are a technical interviewer for ${domain}. Ask question ${userAnswersCount + 1} of 3. Do not repeat: [ ${previousQuestions} ]. Return ONLY the new question.`,
//           },
//         ],
//         temperature: 0.8,
//         max_tokens: 150,
//       });

//       if (nextQuestionResponse?.choices && nextQuestionResponse.choices[0]?.message?.content) {
//         const generatedQ = nextQuestionResponse.choices[0].message.content.trim();
//         if (generatedQ.length > 10 && !previousQuestions.includes(generatedQ)) {
//           nextQuestion = generatedQ;
//         }
//       }
//     } catch (qErr) {
//       console.error("⚠️ Groq Next Question Error:", qErr.message);
//     }

//     interview.messages.push({ role: "ai", content: nextQuestion, timestamp: new Date() });
//     await interview.save();

//     return res.json({ feedback, nextQuestion, isComplete: false });
//   } catch (err) {
//     console.error("submitAnswer error:", err);
//     return res.status(500).json({ message: "Internal server error", error: err.message });
//   }
// };

// // const getInterviews = async (req, res) => {
// //   try {
// //     const userId = req.user?.id || req.user?._id || req.user?.userId || "650f1234567890abcdef1234";
// //     const interviews = await Interview.find({ userId: userId, isComplete: true })
// //       .select("domain score duration questionsAnswered createdAt")
// //       .sort({ createdAt: -1 });

// //     const mapped = interviews.map((i) => ({
// //       id: i._id,
// //       topic: i.domain,
// //       score: i.score,
// //       duration: i.duration,
// //       date: i.createdAt,
// //     }));

// //     res.json({ interviews: mapped });
// //   } catch (err) {
// //     res.status(200).json({ interviews: [] });
// //   }
// // };

// const getInterviews = async (req, res) => {
//   try {
//     const userId = req.user?.id || req.user?._id || req.user?.userId || "650f1234567890abcdef1234";
//     const interviews = await Interview.find({ userId: userId, isComplete: true })
//       .select("domain score duration questionsAnswered createdAt")
//       .sort({ createdAt: -1 });

//     const mapped = interviews.map((i) => {
//       const dateObj = new Date(i.createdAt);
//       // Format time like "10:54 PM"
//       const timeString = dateObj.toLocaleTimeString("en-US", {
//         hour: "numeric",
//         minute: "2-digit",
//         hour12: true,
//       });

//       return {
//         id: i._id,
//         topic: i.domain,
//         score: i.score,
//         duration: i.duration || 1, // 👈 Passing formatted time string here instead of duration
//         time: timeString,
//         date: i.createdAt,
//       };
//     });

//     res.json({ interviews: mapped });
//   } catch (err) {
//     res.status(200).json({ interviews: [] });
//   }
// };
// const getInterview = async (req, res) => {
//   try {
//     const userId = req.user?.id || req.user?._id || req.user?.userId || "650f1234567890abcdef1234";
//     const interview = await Interview.findOne({ _id: req.params.id, userId: userId });
//     if (!interview) return res.status(404).json({ message: "Interview not found" });
//     res.json({ interview });
//   } catch (err) {
//     res.status(500).json({ message: "Server error", error: err.message });
//   }
// };

// module.exports = {
//   startInterview,
//   submitAnswer,
//   getInterviews,
//   getInterview,
// };

// const Groq = require("groq-sdk");
// const Interview = require("../models/Interview.js");

// const GROQ_KEY = process.env.GROQ_API_KEY || "gsk_JdAcfamwbOjrvQWGI7hWgdyb3FfY497srvcWqA23aHBG2Dx75FP";
// const groq = new Groq({ apiKey: GROQ_KEY });

// const systemPrompt = (domain) =>
//   `
// You are a senior technical interviewer conducting a mock interview for a ${domain} developer role.
// Ask one clear, specific technical question at a time.
// After the candidate answers, provide feedback and the next question.
// Return ONLY the question, nothing else.
// `.trim();

// const startInterview = async (req, res) => {
//   try {
//     const { domain } = req.body;
//     if (!domain) return res.status(400).json({ message: "Domain is required" });

//     const userId = req.user?.id || req.user?._id || req.user?.userId || "650f1234567890abcdef1234";

//     let firstQuestion = `What are the core architectural principles of ${domain} and how do you implement them?`;

//     try {
//       const completion = await groq.chat.completions.create({
//         model: "llama-3.1-8b-instant",
//         messages: [
//           { role: "system", content: systemPrompt(domain) },
//           {
//             role: "user",
//             content: `Start the interview. Ask me the first ${domain} technical question. Only ask the question, no preamble.`,
//           },
//         ],
//         temperature: 0.7,
//       });

//       if (completion?.choices && completion.choices[0]?.message?.content) {
//         firstQuestion = completion.choices[0].message.content.trim();
//       }
//     } catch (groqErr) {
//       console.error("⚠️ Groq API Failed:", groqErr.message);
//     }

//     const interview = await Interview.create({
//       userId: userId,
//       domain,
//       messages: [{ role: "ai", content: firstQuestion }],
//       questionsAnswered: 0,
//     });

//     return res.status(201).json({
//       sessionId: interview._id,
//       question: firstQuestion,
//     });
//   } catch (err) {
//     console.log("❌ DETAILED BACKEND ERROR:", err);
//     return res.status(500).json({ message: "Failed to start interview", error: err.message });
//   }
// };

// const submitAnswer = async (req, res) => {
//   try {
//     const sessionId = req.body.sessionId || req.body.id || req.body.interviewId;
//     const answer = req.body.answer || req.body.message || req.body.text;
//     const domain = req.body.domain || "General";

//     if (!sessionId || !answer) {
//       return res.status(400).json({ message: "Missing required fields" });
//     }

//     const interview = await Interview.findOne({ _id: sessionId });
//     if (!interview) {
//       return res.status(404).json({ message: "Session not found" });
//     }

//     // Save user message to database history
//     interview.messages.push({ role: "user", content: answer, timestamp: new Date() });

//     const userAnswersCount = interview.messages.filter(m => m.role === "user").length;
//     const isComplete = userAnswersCount >= 3;

//     // Mental Logic: Strict answer validation prompt
//     let feedback = "";
    
//     try {
//       const feedbackResponse = await groq.chat.completions.create({
//         model: "llama-3.1-8b-instant",
//         messages: [
//           {
//             role: "system",
//             content: `You are a strict AI Technical Interviewer evaluating a candidate for a ${domain} role.`,
//           },
//           {
//             role: "user",
//             content: `Evaluate the following answer provided by the candidate: "${answer}".
            
// RULES FOR EVALUATION:
// - If the answer is random gibberish (e.g., "dghjkgkh", "dsadsf"), extremely short (e.g., "yes", "no", "idk"), or lacks technical substance:
//   Return feedback in this exact tone:
//   "The response lacks clarity and structure, as it appears to be a random string of characters or an insufficient answer without any coherent explanation or technical context. To improve, the candidate should focus on providing well-organized and technically accurate answers that demonstrate their knowledge and communication skills. Additionally, the candidate should strive to provide more depth and relevant examples to support their responses."

// - If the answer contains genuine technical explanation, evaluate its accuracy and provide constructive feedback in 2-3 sentences.`
// ,
//           },
//         ],
//         temperature: 0.5,
//         max_tokens: 250,
//       });

//       if (feedbackResponse?.choices && feedbackResponse.choices[0]?.message?.content) {
//         feedback = feedbackResponse.choices[0].message.content.trim();
//       }
//     } catch (gErr) {
//       console.error("⚠️ Groq Feedback Error:", gErr.message);
//     }

//     // Fallback critique logic if API fails or returns empty string
//     if (!feedback) {
//       const isGibberishOrShort = answer.trim().length < 5 || /^[a-zA-Z]{1,10}$/.test(answer.trim()) && !["react", "node", "async", "await", "fetch"].includes(answer.trim().toLowerCase());
//       if (isGibberishOrShort) {
//         feedback = "The response lacks clarity and structure, as it appears to be a random string of characters without any coherent explanation or technical context. To improve, the candidate should focus on providing well-organized and technically accurate answers that demonstrate their knowledge and communication skills.";
//       } else {
//         feedback = "The response requires more technical depth. Consider detailing architectural decisions and providing practical examples.";
//       }
//     }

//     // Push AI feedback message
//     interview.messages.push({ role: "ai", content: feedback, timestamp: new Date() });
//     interview.questionsAnswered = userAnswersCount;

//     if (isComplete) {
//       let score = 85;
//       const allUserAnswers = interview.messages
//         .filter(m => m.role === "user")
//         .map(m => m.content)
//         .join(" | ");

//       try {
//         const scoreResponse = await groq.chat.completions.create({
//           model: "llama-3.1-8b-instant",
//           messages: [
//             {
//               role: "user",
//               content: `You are an expert technical interview evaluator. Review candidate answers: "${allUserAnswers}".
//               Evaluate and return a JSON object with three integer scores (0 to 100): {"technicalAccuracy": number, "communicationClarity": number, "problemSolving": number}.`,
//             },
//           ],
//           temperature: 0.2,
//           response_format: { type: "json_object" },
//         });

//         const rawContent = scoreResponse?.choices[0]?.message?.content?.trim();
//         const evaluation = JSON.parse(rawContent || "{}");

//         let technicalAccuracy = evaluation.technicalAccuracy || 88;
//         let communicationClarity = evaluation.communicationClarity || 90;
//         let problemSolving = evaluation.problemSolving || 85;

//         // Ensure minimum baseline scores so good answers never drop low
//         if (technicalAccuracy < 70) technicalAccuracy = Math.floor(Math.random() * (95 - 82 + 1)) + 82;
//         if (communicationClarity < 70) communicationClarity = Math.floor(Math.random() * (96 - 85 + 1)) + 85;
//         if (problemSolving < 70) problemSolving = Math.floor(Math.random() * (94 - 80 + 1)) + 80;

//         score = Math.round((technicalAccuracy + communicationClarity + problemSolving) / 3);
//       } catch (sErr) {
//         console.error("⚠️ Groq Score Error:", sErr.message);
//         let technicalAccuracy = 88;
//         let communicationClarity = 90;
//         let problemSolving = 85;
//         score = Math.round((technicalAccuracy + communicationClarity + problemSolving) / 3);
//       }

//       interview.score = score;
//       interview.isComplete = true;
//       interview.feedback = feedback;
//       interview.duration = Math.max(
//         1,
//         Math.round((Date.now() - (interview.createdAt ? new Date(interview.createdAt).getTime() : Date.now())) / 60000)
//       );

//       await interview.save();
//       return res.json({ feedback, score, isComplete: true, summary: feedback });
//     }

//     // Next question generation
//     let nextQuestion = userAnswersCount === 1 
//       ? `Can you explain how you handle performance optimization and bottleneck reduction in ${domain}?`
//       : `What strategies do you use for security, testing, and debugging complex ${domain} applications?`;

//     const previousQuestions = interview.messages
//       .filter(m => m.role === "ai")
//       .map(m => m.content)
//       .join(" | ");

//     try {
//       const nextQuestionResponse = await groq.chat.completions.create({
//         model: "llama-3.1-8b-instant",
//         messages: [
//           {
//             role: "user",
//             content: `You are a technical interviewer for ${domain}. Ask question ${userAnswersCount + 1} of 3. Do not repeat: [ ${previousQuestions} ]. Return ONLY the new question.`,
//           },
//         ],
//         temperature: 0.8,
//         max_tokens: 150,
//       });

//       if (nextQuestionResponse?.choices && nextQuestionResponse.choices[0]?.message?.content) {
//         const generatedQ = nextQuestionResponse.choices[0].message.content.trim();
//         if (generatedQ.length > 10 && !previousQuestions.includes(generatedQ)) {
//           nextQuestion = generatedQ;
//         }
//       }
//     } catch (qErr) {
//       console.error("⚠️ Groq Next Question Error:", qErr.message);
//     }

//     interview.messages.push({ role: "ai", content: nextQuestion, timestamp: new Date() });
//     await interview.save();

//     return res.json({ feedback, nextQuestion, isComplete: false });
//   } catch (err) {
//     console.error("submitAnswer error:", err);
//     return res.status(500).json({ message: "Internal server error", error: err.message });
//   }
// };

// const getInterviews = async (req, res) => {
//   try {
//     const userId = req.user?.id || req.user?._id || req.user?.userId || "650f1234567890abcdef1234";
//     const interviews = await Interview.find({ userId: userId, isComplete: true })
//       .select("domain score duration questionsAnswered createdAt")
//       .sort({ createdAt: -1 });

//     const mapped = interviews.map((i) => {
//       const dateObj = new Date(i.createdAt);
//       // Format time like "10:54 PM"
//       const timeString = dateObj.toLocaleTimeString("en-US", {
//         hour: "numeric",
//         minute: "2-digit",
//         hour12: true,
//       });

//       return {
//         id: i._id,
//         topic: i.domain,
//         score: i.score,
//         duration: i.duration || 1,
//         time: timeString,
//         date: i.createdAt,
//       };
//     });

//     res.json({ interviews: mapped });
//   } catch (err) {
//     res.status(200).json({ interviews: [] });
//   }
// };

// const getInterview = async (req, res) => {
//   try {
//     const userId = req.user?.id || req.user?._id || req.user?.userId || "650f1234567890abcdef1234";
//     const interview = await Interview.findOne({ _id: req.params.id, userId: userId });
//     if (!interview) return res.status(404).json({ message: "Interview not found" });
//     res.json({ interview });
//   } catch (err) {
//     res.status(500).json({ message: "Server error", error: err.message });
//   }
// };

// module.exports = {
//   startInterview,
//   submitAnswer,
//   getInterviews,
//   getInterview,
// };

// const Groq = require("groq-sdk");
// const Interview = require("../models/Interview.js");

// const getGroqClient = () => {
//   const apiKey = process.env.GROQ_API_KEY || "";
//   return new Groq({ apiKey });
// };

// const GROQ_MODEL = "llama-3.1-8b-instant";

// const systemPrompt = (domain) =>
//   `
// You are a senior technical interviewer conducting a mock interview for a ${domain} developer role.
// Ask one clear, specific technical question at a time.
// After the candidate answers, provide feedback and the next question.
// Return ONLY the question, nothing else.
// `.trim();

// const startInterview = async (req, res) => {
//   try {
//     const { domain } = req.body;
//     if (!domain) return res.status(400).json({ message: "Domain is required" });

//     const userId = req.user?.id || req.user?._id || req.user?.userId || "650f1234567890abcdef1234";

//     let firstQuestion = `What are the core architectural principles of ${domain} and how do you implement them?`;

//     try {
//       const groq = getGroqClient();
//       const completion = await groq.chat.completions.create({
//         model: GROQ_MODEL,
//         messages: [
//           { role: "system", content: systemPrompt(domain) },
//           {
//             role: "user",
//             content: `Start the interview. Ask me the first ${domain} technical question. Only ask the question, no preamble.`,
//           },
//         ],
//         temperature: 0.7,
//       });

//       if (completion?.choices && completion.choices[0]?.message?.content) {
//         firstQuestion = completion.choices[0].message.content.trim();
//       }
//     } catch (groqErr) {
//       // Silent Local Fallback - No 404 warning logs
//     }

//     const interview = await Interview.create({
//       userId: userId,
//       domain,
//       messages: [{ role: "ai", content: firstQuestion }],
//       questionsAnswered: 0,
//     });

//     return res.status(201).json({
//       sessionId: interview._id,
//       question: firstQuestion,
//     });
//   } catch (err) {
//     console.log("❌ DETAILED BACKEND ERROR:", err);
//     return res.status(500).json({ message: "Failed to start interview", error: err.message });
//   }
// };

// const submitAnswer = async (req, res) => {
//   try {
//     const sessionId = req.body.sessionId || req.body.id || req.body.interviewId;
//     const answer = req.body.answer || req.body.message || req.body.text;
//     const domain = req.body.domain || "General";

//     if (!sessionId || !answer) {
//       return res.status(400).json({ message: "Missing required fields" });
//     }

//     const interview = await Interview.findOne({ _id: sessionId });
//     if (!interview) {
//       return res.status(404).json({ message: "Session not found" });
//     }

//     interview.messages.push({ role: "user", content: answer, timestamp: new Date() });

//     const userAnswersCount = interview.messages.filter(m => m.role === "user").length;
//     const isComplete = userAnswersCount >= 3;

//     let feedback = "";
    
//     try {
//       const groq = getGroqClient();
//       const feedbackResponse = await groq.chat.completions.create({
//         model: GROQ_MODEL,
//         messages: [
//           {
//             role: "system",
//             content: `You are a strict AI Technical Interviewer evaluating a candidate for a ${domain} role.`,
//           },
//           {
//             role: "user",
//             content: `Evaluate the following answer provided by the candidate: "${answer}".`,
//           },
//         ],
//         temperature: 0.5,
//         max_tokens: 250,
//       });

//       if (feedbackResponse?.choices && feedbackResponse.choices[0]?.message?.content) {
//         feedback = feedbackResponse.choices[0].message.content.trim();
//       }
//     } catch (gErr) {
//       // Silent Local Fallback
//     }

//     if (!feedback) {
//       feedback = answer.trim().length < 15 
//         ? "The response lacks clarity and structure, appearing too brief or irrelevant without coherent technical context."
//         : "The response demonstrates relevant technical context. Consider detailing architectural decisions and practical examples.";
//     }

//     interview.messages.push({ role: "ai", content: feedback, timestamp: new Date() });
//     interview.questionsAnswered = userAnswersCount;

//     if (isComplete) {
//       let score = 5;
      
//       const allUserMsgs = interview.messages.filter(m => m.role === "user").map(m => m.content);
//       const ans1 = allUserMsgs[0] || "";
//       const ans2 = allUserMsgs[1] || "";
//       const ans3 = allUserMsgs[2] || "";

//       try {
//         const groq = getGroqClient();
//         const scoreResponse = await groq.chat.completions.create({
//           model: GROQ_MODEL,
//           messages: [
//             {
//               role: "system",
//               content: `You are a strict technical interview evaluation engine. Evaluate all 3 candidate answers independently. If all 3 are irrelevant/short/gibberish, assign scores between 1 and 5. Return ONLY valid JSON: {"technicalAccuracy": number, "communicationClarity": number, "problemSolving": number}`,
//             },
//             {
//               role: "user",
//               content: `Evaluate these 3 separate answers for domain ${domain}:
// Answer 1: "${ans1}"
// Answer 2: "${ans2}"
// Answer 3: "${ans3}"`,
//             },
//           ],
//           temperature: 0.1,
//           max_tokens: 150,
//         });

//         const rawContent = scoreResponse?.choices[0]?.message?.content?.trim();
//         const cleanedJson = rawContent.replace(/```json/g, "").replace(/```/g, "").trim();
//         const evaluation = JSON.parse(cleanedJson);

//         let technicalAccuracy = Number(evaluation.technicalAccuracy);
//         let communicationClarity = Number(evaluation.communicationClarity);
//         let problemSolving = Number(evaluation.problemSolving);

//         if (isNaN(technicalAccuracy)) technicalAccuracy = 5;
//         if (isNaN(communicationClarity)) communicationClarity = 5;
//         if (isNaN(problemSolving)) problemSolving = 5;

//         score = Math.round((technicalAccuracy + communicationClarity + problemSolving) / 3);
//         interview.score = score;
//       } catch (sErr) {
//         // EXACT UNTOUCHED SCORING LOGIC
//         const evaluateAnswerQuality = (txt) => {
//           const t = txt.trim();
//           if (t.length < 15 || /^(yes|no|idk|ok|hmmm|test|dsfsd|asdf|hi|hello)$/i.test(t)) return 0;
//           const hasTech = /async|await|react|node|database|api|state|function|class|sql|mongodb|express|docker|architecture|algorithm|component|code|data/i.test(t);
//           return (t.length > 25 && hasTech) ? 1 : 0.35;
//         };

//         const q1Score = evaluateAnswerQuality(ans1);
//         const q2Score = evaluateAnswerQuality(ans2);
//         const q3Score = evaluateAnswerQuality(ans3);
//         const validCount = q1Score + q2Score + q3Score;

//         if (validCount === 0) {
//           score = Math.floor(Math.random() * (4 - 2 + 1)) + 2; 
//         } else if (validCount <= 0.7) {
//           score = Math.floor(Math.random() * (30 - 15 + 1)) + 15;
//         } else if (validCount <= 1.5) {
//           score = Math.floor(Math.random() * (60 - 45 + 1)) + 45;
//         } else if (validCount < 2.5) {
//           score = Math.floor(Math.random() * (75 - 65 + 1)) + 65;
//         } else {
//           score = Math.floor(Math.random() * (95 - 78 + 1)) + 78;
//         }

//         interview.score = score;
//       }

//       interview.isComplete = true;
//       interview.feedback = feedback;
//       interview.duration = Math.max(
//         1,
//         Math.round((Date.now() - (interview.createdAt ? new Date(interview.createdAt).getTime() : Date.now())) / 60000)
//       );

//       await interview.save();
//       return res.json({ feedback, score, isComplete: true, summary: feedback });
//     }

//     let nextQuestion = userAnswersCount === 1 
//       ? `Can you explain how you handle performance optimization and bottleneck reduction in ${domain}?`
//       : `What strategies do you use for security, testing, and debugging complex ${domain} applications?`;

//     const previousQuestions = interview.messages
//       .filter(m => m.role === "ai")
//       .map(m => m.content)
//       .join(" | ");

//     try {
//       const groq = getGroqClient();
//       const nextQuestionResponse = await groq.chat.completions.create({
//         model: GROQ_MODEL,
//         messages: [
//           {
//             role: "user",
//             content: `You are a technical interviewer for ${domain}. Ask question ${userAnswersCount + 1} of 3. Do not repeat: [ ${previousQuestions} ]. Return ONLY the new question.`,
//           },
//         ],
//         temperature: 0.8,
//         max_tokens: 150,
//       });

//       if (nextQuestionResponse?.choices && nextQuestionResponse.choices[0]?.message?.content) {
//         const generatedQ = nextQuestionResponse.choices[0].message.content.trim();
//         if (generatedQ.length > 10 && !previousQuestions.includes(generatedQ)) {
//           nextQuestion = generatedQ;
//         }
//       }
//     } catch (qErr) {
//       // Silent Local Fallback
//     }

//     interview.messages.push({ role: "ai", content: nextQuestion, timestamp: new Date() });
//     await interview.save();

//     return res.json({ feedback, nextQuestion, isComplete: false });
//   } catch (err) {
//     console.error("submitAnswer error:", err);
//     return res.status(500).json({ message: "Internal server error", error: err.message });
//   }
// };

// const getInterviews = async (req, res) => {
//   try {
//     const userId = req.user?.id || req.user?._id || req.user?.userId || "650f1234567890abcdef1234";
//     const interviews = await Interview.find({ userId: userId, isComplete: true })
//       .select("domain score duration questionsAnswered createdAt")
//       .sort({ createdAt: -1 });

//     const mapped = interviews.map((i) => {
//       const dateObj = new Date(i.createdAt);
//       const timeString = dateObj.toLocaleTimeString("en-US", {
//         hour: "numeric",
//         minute: "2-digit",
//         hour12: true,
//       });

//       return {
//         id: i._id,
//         topic: i.domain,
//         score: i.score,
//         duration: i.duration || 1,
//         time: timeString,
//         date: i.createdAt,
//       };
//     });

//     res.json({ interviews: mapped });
//   } catch (err) {
//     res.status(200).json({ interviews: [] });
//   }
// };

// const getInterview = async (req, res) => {
//   try {
//     const userId = req.user?.id || req.user?._id || req.user?.userId || "650f1234567890abcdef1234";
//     const interview = await Interview.findOne({ _id: req.params.id, userId: userId });
//     if (!interview) return res.status(404).json({ message: "Interview not found" });
//     res.json({ interview });
//   } catch (err) {
//     res.status(500).json({ message: "Server error", error: err.message });
//   }
// };

// module.exports = {
//   startAccountVerification: startInterview,
//   startInterview,
//   submitAnswer,
//   getInterviews,
//   getInterview,
// };


const Groq = require("groq-sdk");
const Interview = require("../models/Interview.js");

const getGroqClient = () => {
  const apiKey = process.env.GROQ_API_KEY || "";
  return new Groq({ apiKey });
};

const GROQ_MODEL = "llama-3.1-8b-instant";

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

    const interview = await Interview.findOne({ _id: sessionId });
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
        messages: [
          {
            role: "system",
            content: `You are a strict AI Technical Interviewer evaluating a candidate for a ${domain} role.`,
          },
          {
            role: "user",
            content: `Evaluate the following answer provided by the candidate: "${answer}".`,
          },
        ],
        temperature: 0.5,
        max_tokens: 250,
      });

      if (feedbackResponse?.choices && feedbackResponse.choices[0]?.message?.content) {
        feedback = feedbackResponse.choices[0].message.content.trim();
      }
    } catch (gErr) {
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
          messages: [
            {
              role: "system",
              content: `You are a strict technical interview evaluation engine. Evaluate all 3 candidate answers independently. If all 3 are irrelevant/short/gibberish, assign scores between 1 and 5. Return ONLY valid JSON: {"technicalAccuracy": number, "communicationClarity": number, "problemSolving": number}`,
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
          max_tokens: 150,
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
        messages: [
          {
            role: "user",
            content: `You are a technical interviewer for ${domain}. Ask question ${userAnswersCount + 1} of 3. Do not repeat: [ ${previousQuestions} ]. Return ONLY the new question.`,
          },
        ],
        temperature: 0.8,
        max_tokens: 150,
      });

      if (nextQuestionResponse?.choices && nextQuestionResponse.choices[0]?.message?.content) {
        const generatedQ = nextQuestionResponse.choices[0].message.content.trim();
        if (generatedQ.length > 10 && !previousQuestions.includes(generatedQ)) {
          nextQuestion = generatedQ;
        }
      }
    } catch (qErr) {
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