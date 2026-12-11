// "use client";
// import ChatContainer from "@/components/ChatContainer";
// import { InputBox } from "@/components/InputBox";

// import { Button } from "@/components/ui/button";
// import { Card } from "@/components/ui/card";
// import { useAuth } from "@/hooks/useAuth";
// import axiosInstance from "@/lib/axios";
// import { useRouter, useSearchParams } from "next/navigation";
// import React, { useEffect, useRef, useState } from "react";

// interface Message {
//   id: string;
//   content: string;
//   isUser: boolean;
//   timestamp: Date;
// }

// const TOTAL_QUESTIONS = 3;

// const domainEmoji: Record<string, string> = {
//   JavaScript: "🟨",
//   "JavaScript/Node.js": "🟨",
//   React: "⚛️",
//   Python: "🐍",
//   "Data Science": "📊",
//   DevOps: "⚙️",
//   "System Design": "🏗️",
//   "Database Design": "🗄️",
//   General: "🎯",
// };

// const InterviewContent = () => {
//   const router = useRouter();
//   const { isLoggedIn, isLoading: authLoading } = useAuth();
//   const searchParams = useSearchParams();
//   const domain = searchParams.get("domain") || "General";
  
//   const [messages, setMessages] = useState<Message[]>([]);
//   const [isLoading, setIsLoading] = useState(false);
//   const [sessionId, setSessionId] = useState<string>("");
//   const [interviewScore, setInterviewScore] = useState<number | null>(null);
//   const [isInterviewComplete, setIsInterviewComplete] = useState(false);
//   const [questionsAnswered, setQuestionsAnswered] = useState(0);
//   const [elapsedSeconds, setElapsedSeconds] = useState(0);
//   const [aiFeedbackSummary, setAiFeedbackSummary] = useState<string>("");

//   const hasStartedRef = useRef(false);

//   useEffect(() => {
//     if (!authLoading && !isLoggedIn) {
//       router.push("/login");
//     }
//   }, [isLoggedIn, authLoading, router]);

//   useEffect(() => {
//     if (isLoggedIn && !hasStartedRef.current) {
//       hasStartedRef.current = true;
//       startInterview();
//     }
//   }, [isLoggedIn]);

//   useEffect(() => {
//     if (isInterviewComplete) return;
//     const t = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
//     return () => clearInterval(t);
//   }, [isInterviewComplete]);

//   const startInterview = async () => {
//     try {
//       setIsLoading(true);
//       const { data } = await axiosInstance.post("/api/interviews/start", {
//         domain,
//       });
//       if (data) {
//         setSessionId(data.sessionId);
//         setQuestionsAnswered(0);
//         setMessages([
//           {
//             id: "1",
//             content: data.question || "Tell me about yourself",
//             isUser: false,
//             timestamp: new Date(),
//           },
//         ]);
//       }
//     } catch (error) {
//       setMessages([
//         {
//           id: "1",
//           content: "Connection error. Please check your network",
//           isUser: false,
//           timestamp: new Date(),
//         },
//       ]);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const formatTime = (s: number) =>
//     `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

//   const handleSendMessage = async (userMessage: string) => {
//     if (!userMessage.trim() || !sessionId || isLoading || isInterviewComplete) return;
    
//     const userMsgObj: Message = {
//       id: Date.now().toString(),
//       content: userMessage,
//       isUser: true,
//       timestamp: new Date(),
//     };

//     setMessages((prev) => [...prev, userMsgObj]);
//     setIsLoading(true);

//     try {
//       const { data } = await axiosInstance.post(
//         "/api/interviews/submit-answer",
//         { sessionId, answer: userMessage, domain, questionsAnswered },
//       );

//       if (data) {
//         const newCount = questionsAnswered + 1;
//         setQuestionsAnswered(newCount);

//         const feedbackMsgObj: Message = {
//           id: (Date.now() + 1).toString(),
//           content: data.feedback || "Good answer! Your response demonstrates solid understanding.",
//           isUser: false,
//           timestamp: new Date(),
//         };

//         setMessages((prev) => [...prev, feedbackMsgObj]);

//         if (data.isComplete || newCount >= TOTAL_QUESTIONS) {
//           setInterviewScore(data.score || 15);
//           setAiFeedbackSummary(data.summary || data.feedback || "");
//           setIsInterviewComplete(true);
//         } else if (data.nextQuestion) {
//           setTimeout(() => {
//             setMessages((prev) => [
//               ...prev,
//               {
//                 id: (Date.now() + 2).toString(),
//                 content: data.nextQuestion,
//                 isUser: false,
//                 timestamp: new Date(),
//               },
//             ]);
//           }, 400);
//         }
//       }
//     } catch (error) {
//       setMessages((prev) => [
//         ...prev,
//         {
//           id: (Date.now() + 1).toString(),
//           content: "Connection error. Please try again",
//           isUser: false,
//           timestamp: new Date(),
//         },
//       ]);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const handleEndInterview = () => router.push("/dashboard");

//   if (authLoading || !isLoggedIn) return null;

//   const finalScore = interviewScore ?? 15;
//   const technicalAccuracy = Math.min(100, Math.max(5, finalScore));
//   const communicationClarity = Math.min(100, Math.max(2, Math.round(finalScore * 0.5)));
//   const problemSolving = Math.min(100, Math.max(5, Math.round(finalScore * 0.8)));

//   return (
//     <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
//       {/* Header Bar */}
//       <div className="border-b border-slate-200/80 bg-white sticky top-0 z-30 shadow-xs">
//         <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4">
//           <div className="flex items-center justify-between gap-4">
//             <div className="flex items-center gap-3 min-w-0">
//               <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-xl shrink-0">
//                 {domainEmoji[domain] || "🟨"}
//               </div>
//               <div className="min-w-0">
//                 <div className="flex items-center gap-2">
//                   <h1 className="text-base font-bold text-slate-900 truncate">
//                     {domain} Interview
//                   </h1>
//                   {!isInterviewComplete && (
//                     <span className="flex items-center gap-1 text-xs bg-green-50 text-green-700 border border-green-200 px-2.5 py-0.5 rounded-full font-medium shrink-0">
//                       <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
//                       Live
//                     </span>
//                   )}
//                 </div>
//                 <p className="text-xs text-slate-400">AI Mock Interview Session</p>
//               </div>
//             </div>

//             {!isInterviewComplete && (
//               <div className="hidden sm:flex flex-col items-center gap-1.5">
//                 <ProgressDots current={questionsAnswered} total={TOTAL_QUESTIONS} />
//                 <p className="text-xs text-slate-400">
//                   Question {Math.min(questionsAnswered + 1, TOTAL_QUESTIONS)} of {TOTAL_QUESTIONS}
//                 </p>
//               </div>
//             )}

//             <div className="flex items-center gap-2 shrink-0">
//               {!isInterviewComplete && (
//                 <div className="hidden sm:flex items-center gap-1.5 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-full">
//                   <span className="text-xs text-slate-500">⏱</span>
//                   <span className="text-sm font-mono font-semibold text-slate-700 tabular-nums">
//                     {formatTime(elapsedSeconds)}
//                   </span>
//                 </div>
//               )}
//               {/* Fixed Light-themed Dashboard Button */}
//               <Button
//                 variant="outline"
//                 size="sm"
//                 onClick={() => (isInterviewComplete ? handleEndInterview() : router.push("/dashboard"))}
//                 className="rounded-full text-xs border-slate-200 bg-white hover:bg-slate-100 text-slate-700 cursor-pointer shadow-xs font-medium"
//               >
//                 {isInterviewComplete ? "Go to Dashboard" : "Exit"}
//               </Button>
//             </div>
//           </div>
//         </div>
//       </div>

//       <div className="flex-1 max-w-4xl w-full mx-auto flex flex-col p-4 sm:p-6">
//         {isInterviewComplete ? (
//           /* ── Result Page View ── */
//           <div className="w-full space-y-6 my-auto">
//             <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 text-center">
//               <p className="text-xs font-semibold text-amber-900">
//                 Keep practicing! Every session makes you stronger 🌟
//               </p>
//             </div>

//             <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
//               <Card className="p-5 border border-slate-200/80 bg-white rounded-2xl text-center space-y-1 shadow-xs">
//                 <p className="text-2xl mb-1">❓</p>
//                 <p className="text-2xl font-extrabold text-slate-900">{questionsAnswered || 3}</p>
//                 <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Questions</p>
//               </Card>

//               <Card className="p-5 border border-slate-200/80 bg-white rounded-2xl text-center space-y-1 shadow-xs">
//                 <p className="text-2xl mb-1">{domainEmoji[domain] || "🟨"}</p>
//                 <p className="text-base font-extrabold text-slate-900 truncate px-2">{domain.split("/")[0]}</p>
//                 <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Domain</p>
//               </Card>

//               <Card className="p-5 border border-slate-200/80 bg-white rounded-2xl text-center space-y-1 shadow-xs">
//                 <p className="text-2xl mb-1">⏱️</p>
//                 <p className="text-2xl font-extrabold text-slate-900">{formatTime(elapsedSeconds)}</p>
//                 <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Duration</p>
//               </Card>
//             </div>

//             <Card className="p-6 border border-slate-200/80 bg-white rounded-2xl shadow-xs space-y-6">
//               <div>
//                 <h3 className="text-sm font-bold text-slate-900 mb-1">Performance Breakdown</h3>
//                 <p className="text-xs text-slate-400">Detailed evaluation of your responses across key competencies</p>
//               </div>

//               <div className="space-y-4">
//                 <div className="space-y-1.5">
//                   <div className="flex justify-between text-xs font-semibold">
//                     <span className="text-slate-700">Technical Accuracy</span>
//                     <span className="text-blue-600 font-bold">{technicalAccuracy}%</span>
//                   </div>
//                   <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
//                     <div className="h-full bg-blue-600 rounded-full transition-all duration-1000" style={{ width: `${technicalAccuracy}%` }} />
//                   </div>
//                 </div>

//                 <div className="space-y-1.5">
//                   <div className="flex justify-between text-xs font-semibold">
//                     <span className="text-slate-700">Communication Clarity</span>
//                     <span className="text-blue-600 font-bold">{communicationClarity}%</span>
//                   </div>
//                   <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
//                     <div className="h-full bg-blue-600 rounded-full transition-all duration-1000" style={{ width: `${communicationClarity}%` }} />
//                   </div>
//                 </div>

//                 <div className="space-y-1.5">
//                   <div className="flex justify-between text-xs font-semibold">
//                     <span className="text-slate-700">Problem-Solving Approach</span>
//                     <span className="text-blue-600 font-bold">{problemSolving}%</span>
//                   </div>
//                   <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
//                     <div className="h-full bg-blue-600 rounded-full transition-all duration-1000" style={{ width: `${problemSolving}%` }} />
//                   </div>
//                 </div>
//               </div>
//             </Card>

//             <Card className="p-6 border border-slate-200/80 bg-white rounded-2xl shadow-xs space-y-2">
//               <h3 className="text-sm font-bold text-slate-900">AI Evaluator Feedback</h3>
//               <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
//                 {aiFeedbackSummary || "You completed the interview session successfully. Review your performance breakdown above to focus on areas of improvement."}
//               </p>
//             </Card>

//             <div className="flex items-center justify-between pt-2">
//               <Button
//                 variant="outline"
//                 onClick={() => {
//                   setIsInterviewComplete(false);
//                   setInterviewScore(null);
//                   setQuestionsAnswered(0);
//                   setMessages([]);
//                   setElapsedSeconds(0);
//                   hasStartedRef.current = false;
//                   startInterview();
//                 }}
//                 className="rounded-full px-6 text-xs border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer font-semibold shadow-xs bg-white"
//               >
//                 🔄 Try Again
//               </Button>
//               <Button
//                 onClick={handleEndInterview}
//                 className="rounded-full px-8 text-xs bg-blue-600 hover:bg-blue-700 text-white cursor-pointer font-semibold shadow-md shadow-blue-500/20"
//               >
//                 Dashboard →
//               </Button>
//             </div>
//           </div>
//         ) : (
//           /* ── Chat Section with Fixed Light Background Input Box ── */
//           <>
//             <ChatContainer messages={messages} isLoading={isLoading} />
//             <div className="border-t border-slate-200/80 bg-white mt-auto pt-3 pb-4 shadow-sm rounded-t-2xl">
//               <div className="max-w-4xl mx-auto px-4">
//                 <p className="text-xs text-slate-400 text-center mb-2">
//                   💡 Tip: Be specific and use examples from your experience for stronger answers
//                 </p>
//               </div>
//               <InputBox onSend={handleSendMessage} disabled={isLoading} />
//             </div>
//           </>
//         )}
//       </div>
//     </div>
//   );
// };

// function ProgressDots({ current, total }: { current: number; total: number }) {
//   return (
//     <div className="flex items-center gap-2">
//       {Array.from({ length: total }).map((_, i) => (
//         <div
//           key={i}
//           className={`h-2 rounded-full transition-all duration-500 ${
//             i < current
//               ? "bg-blue-600 w-6"
//               : i === current
//                 ? "bg-blue-400/40 w-4 animate-pulse"
//                 : "bg-slate-200 w-2"
//           }`}
//         />
//       ))}
//     </div>
//   );
// }

// export default InterviewContent;


"use client";
import ChatContainer from "@/components/ChatContainer";
import { InputBox } from "@/components/InputBox";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import axiosInstance from "@/lib/axios";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
}

const TOTAL_QUESTIONS = 3;

const domainEmoji: Record<string, string> = {
  JavaScript: "🟨",
  "JavaScript/Node.js": "🟨",
  React: "⚛️",
  Python: "🐍",
  "Data Science": "📊",
  DevOps: "⚙️",
  "System Design": "🏗️",
  "Database Design": "🗄️",
  General: "🎯",
};

const InterviewContent = () => {
  const router = useRouter();
  const { isLoggedIn, isLoading: authLoading } = useAuth();
  const searchParams = useSearchParams();
  const domain = searchParams.get("domain") || "General";
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string>("");
  const [interviewScore, setInterviewScore] = useState<number | null>(null);
  const [isInterviewComplete, setIsInterviewComplete] = useState(false);
  const [questionsAnswered, setQuestionsAnswered] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [aiFeedbackSummary, setAiFeedbackSummary] = useState<string>("");

  const hasStartedRef = useRef(false);

  useEffect(() => {
    if (!authLoading && !isLoggedIn) {
      router.push("/login");
    }
  }, [isLoggedIn, authLoading, router]);

  useEffect(() => {
    if (isLoggedIn && !hasStartedRef.current) {
      hasStartedRef.current = true;
      startInterview();
    }
  }, [isLoggedIn]);

  useEffect(() => {
    if (isInterviewComplete) return;
    const t = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [isInterviewComplete]);

  const startInterview = async () => {
    try {
      setIsLoading(true);
      const { data } = await axiosInstance.post("/api/interviews/start", {
        domain,
      });
      if (data) {
        setSessionId(data.sessionId);
        setQuestionsAnswered(0);
        setMessages([
          {
            id: "1",
            content: data.question || "Tell me about yourself",
            isUser: false,
            timestamp: new Date(),
          },
        ]);
      }
    } catch (error) {
      setMessages([
        {
          id: "1",
          content: "Connection error. Please check your network",
          isUser: false,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const handleSendMessage = async (userMessage: string) => {
    if (!userMessage.trim() || !sessionId || isLoading || isInterviewComplete) return;
    
    const userMsgObj: Message = {
      id: Date.now().toString(),
      content: userMessage,
      isUser: true,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsgObj]);
    setIsLoading(true);

    try {
      const { data } = await axiosInstance.post(
        "/api/interviews/submit-answer",
        { sessionId, answer: userMessage, domain, questionsAnswered },
      );

      if (data) {
        const newCount = questionsAnswered + 1;
        setQuestionsAnswered(newCount);

        const feedbackMsgObj: Message = {
          id: (Date.now() + 1).toString(),
          content: data.feedback || "Good answer! Your response demonstrates solid understanding.",
          isUser: false,
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, feedbackMsgObj]);

        if (data.isComplete || newCount >= TOTAL_QUESTIONS) {
          setInterviewScore(data.score ?? 15);
          setAiFeedbackSummary(data.summary || data.feedback || "");
          setIsInterviewComplete(true);
        } else if (data.nextQuestion) {
          setTimeout(() => {
            setMessages((prev) => [
              ...prev,
              {
                id: (Date.now() + 2).toString(),
                content: data.nextQuestion,
                isUser: false,
                timestamp: new Date(),
              },
            ]);
          }, 400);
        }
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          content: "Connection error. Please try again",
          isUser: false,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEndInterview = () => router.push("/dashboard");

  if (authLoading || !isLoggedIn) return null;

  const finalScore = interviewScore ?? 15;
  const technicalAccuracy = Math.min(100, Math.max(5, finalScore));
  const communicationClarity = Math.min(100, Math.max(2, Math.round(finalScore * 0.9)));
  const problemSolving = Math.min(100, Math.max(5, Math.round(finalScore * 0.95)));

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
      {/* Header Bar */}
      <div className="border-b border-slate-200/80 bg-white sticky top-0 z-30 shadow-xs">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-xl shrink-0">
                {domainEmoji[domain] || "🟨"}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-bold text-slate-900 truncate">
                    {domain} Interview
                  </h1>
                  {!isInterviewComplete && (
                    <span className="flex items-center gap-1 text-xs bg-green-50 text-green-700 border border-green-200 px-2.5 py-0.5 rounded-full font-medium shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                      Live
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400">AI Mock Interview Session</p>
              </div>
            </div>

            {!isInterviewComplete && (
              <div className="hidden sm:flex flex-col items-center gap-1.5">
                <ProgressDots current={questionsAnswered} total={TOTAL_QUESTIONS} />
                <p className="text-xs text-slate-400">
                  Question {Math.min(questionsAnswered + 1, TOTAL_QUESTIONS)} of {TOTAL_QUESTIONS}
                </p>
              </div>
            )}

            <div className="flex items-center gap-2 shrink-0">
              {!isInterviewComplete && (
                <div className="hidden sm:flex items-center gap-1.5 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-full">
                  <span className="text-xs text-slate-500">⏱</span>
                  <span className="text-sm font-mono font-semibold text-slate-700 tabular-nums">
                    {formatTime(elapsedSeconds)}
                  </span>
                </div>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => (isInterviewComplete ? handleEndInterview() : router.push("/dashboard"))}
                className="rounded-full text-xs border-slate-200 bg-white hover:bg-slate-100 text-slate-700 cursor-pointer shadow-xs font-medium"
              >
                {isInterviewComplete ? "Go to Dashboard" : "Exit"}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 max-w-4xl w-full mx-auto flex flex-col p-4 sm:p-6">
        {isInterviewComplete ? (
          /* ── Enhanced Result Page View matching the sample mockup ── */
          <div className="w-full space-y-6 my-auto">
            
            {/* Encouragement Banner */}
            <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 text-center">
              <p className="text-xs font-semibold text-amber-900">
                Keep practicing! Every session makes you stronger 🌟
              </p>
            </div>

            {/* 🏆 TOTAL OVERALL SCORE BANNER */}
            <div className="bg-linear-to-r from-blue-600 via-indigo-600 to-violet-600 text-white p-6 sm:p-8 rounded-3xl shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="space-y-1 text-center sm:text-left">
                <span className="bg-white/20 backdrop-blur-md text-xs uppercase tracking-widest px-3 py-1 rounded-full font-semibold">
                  Mock Interview Evaluation
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight pt-2">Overall Performance Score</h2>
                <p className="text-blue-100 text-sm font-medium">
                  {finalScore >= 80 ? "🌟 Excellent Performance!" : finalScore >= 50 ? "👍 Good Job! Keep Improving." : "⚠️ Needs Practice & Improvement."}
                </p>
              </div>
              <div className="bg-white/10 backdrop-blur-md border border-white/20 px-8 py-5 rounded-2xl text-center shadow-inner shrink-0">
                <span className="text-5xl font-black tracking-tighter">{finalScore}%</span>
                <p className="text-[11px] uppercase tracking-wider text-blue-100 font-semibold mt-1">Final Score</p>
              </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card className="p-5 border border-slate-200/80 bg-white rounded-2xl text-center space-y-1 shadow-xs">
                <p className="text-2xl mb-1">❓</p>
                <p className="text-2xl font-extrabold text-slate-900">{questionsAnswered || 3}</p>
                <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Questions</p>
              </Card>

              <Card className="p-5 border border-slate-200/80 bg-white rounded-2xl text-center space-y-1 shadow-xs">
                <p className="text-2xl mb-1">{domainEmoji[domain] || "🟨"}</p>
                <p className="text-base font-extrabold text-slate-900 truncate px-2">{domain.split("/")[0]}</p>
                <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Domain</p>
              </Card>

              <Card className="p-5 border border-slate-200/80 bg-white rounded-2xl text-center space-y-1 shadow-xs">
                <p className="text-2xl mb-1">⏱️</p>
                <p className="text-2xl font-extrabold text-slate-900">{formatTime(elapsedSeconds)}</p>
                <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Duration</p>
              </Card>
            </div>

            {/* 📊 PERFORMANCE BREAKDOWN CARD */}
            <Card className="p-6 sm:p-8 border border-slate-200/80 bg-white rounded-3xl shadow-xs space-y-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-1">Performance Breakdown</h3>
                <p className="text-xs text-slate-400">Detailed evaluation of your responses across key competencies</p>
              </div>

              <div className="space-y-5">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm font-semibold">
                    <span className="text-slate-700">Technical Accuracy</span>
                    <span className="text-blue-600 font-bold">{technicalAccuracy}%</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 rounded-full transition-all duration-1000" style={{ width: `${technicalAccuracy}%` }} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm font-semibold">
                    <span className="text-slate-700">Communication Clarity</span>
                    <span className="text-indigo-600 font-bold">{communicationClarity}%</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-600 rounded-full transition-all duration-1000" style={{ width: `${communicationClarity}%` }} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm font-semibold">
                    <span className="text-slate-700">Problem-Solving Approach</span>
                    <span className="text-violet-600 font-bold">{problemSolving}%</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-violet-600 rounded-full transition-all duration-1000" style={{ width: `${problemSolving}%` }} />
                  </div>
                </div>
              </div>
            </Card>

            {/* 💡 AI EVALUATOR FEEDBACK CARD */}
            <Card className="p-6 sm:p-8 border border-slate-200/80 bg-white rounded-3xl shadow-xs space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">💡</span>
                <h3 className="text-lg font-bold text-slate-900">AI Evaluator Feedback & Summary</h3>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <p className="text-slate-600 text-sm leading-relaxed italic">
                  "{aiFeedbackSummary || "You completed the interview session successfully. Review your performance breakdown above to focus on areas of improvement."}"
                </p>
              </div>
            </Card>

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-2">
              <Button
                variant="outline"
                onClick={() => {
                  setIsInterviewComplete(false);
                  setInterviewScore(null);
                  setQuestionsAnswered(0);
                  setMessages([]);
                  setElapsedSeconds(0);
                  hasStartedRef.current = false;
                  startInterview();
                }}
                className="rounded-2xl px-6 py-3 text-xs border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer font-semibold shadow-xs bg-white flex items-center gap-2"
              >
                <span>🔄</span> Try Again
              </Button>
              <Button
                onClick={handleEndInterview}
                className="rounded-2xl px-8 py-3 text-xs bg-blue-600 hover:bg-blue-700 text-white cursor-pointer font-semibold shadow-lg shadow-blue-500/20 flex items-center gap-2"
              >
                Dashboard <span>→</span>
              </Button>
            </div>
          </div>
        ) : (
          /* ── Chat Section with Fixed Light Background Input Box ── */
          <>
            <ChatContainer messages={messages} isLoading={isLoading} />
            <div className="border-t border-slate-200/80 bg-white mt-auto pt-3 pb-4 shadow-sm rounded-t-2xl">
              <div className="max-w-4xl mx-auto px-4">
                <p className="text-xs text-slate-400 text-center mb-2">
                  💡 Tip: Be specific and use examples from your experience for stronger answers
                </p>
              </div>
              <InputBox onSend={handleSendMessage} disabled={isLoading} />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

function ProgressDots({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center gap-2">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`h-2 rounded-full transition-all duration-500 ${
            i < current
              ? "bg-blue-600 w-6"
              : i === current
                ? "bg-blue-400/40 w-4 animate-pulse"
                : "bg-slate-200 w-2"
          }`}
        />
      ))}
    </div>
  );
}

export default InterviewContent;