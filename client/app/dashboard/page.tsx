// "use client";

// import { Button } from "@/components/ui/button";
// import { Card } from "@/components/ui/card";
// import { useAuth } from "@/hooks/useAuth";
// import axiosInstance from "@/lib/axios";
// import { useRouter } from "next/navigation";
// import { useEffect, useRef, useState } from "react";

// interface Interview {
//   id: string;
//   date: string;
//   score: number;
//   duration: number;
//   topic: string;
// }

// interface ResumeAnalysis {


//   summary: string;
//   strengths: string[];
//   recommendedDomains: { label: string; reason: string; confidence: number }[];
//   experienceLevel: "Junior" | "Mid" | "Senior";
//   skillsDetected: string[];
// }

// const INTERVIEW_DOMAINS = [
//   { label: "JavaScript/Node.js", icon: "🟨", desc: "ES6+, async, Node runtime" },
//   { label: "React", icon: "⚛️", desc: "Hooks, state, lifecycle" },
//   { label: "Python", icon: "🐍", desc: "OOP, data structures, stdlib" },
//   { label: "Data Science", icon: "📊", desc: "ML, pandas, statistics" },
//   { label: "DevOps", icon: "⚙️", desc: "CI/CD, Docker, Kubernetes" },
//   { label: "System Design", icon: "🏗️", desc: "Scalability, architecture" },
//   { label: "Database Design", icon: "🗄️", desc: "SQL, NoSQL, indexing" },
//   { label: "General", icon: "🎯", desc: "Behavioural & fundamentals" },
// ];

// function ResumePanel({ onDomainSelect }: { onDomainSelect: (d: string) => void }) {
//   const fileRef = useRef<HTMLInputElement>(null);
//   const [file, setFile] = useState<File | null>(null);
//   const [dragging, setDragging] = useState(false);
//   const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
//   const [error, setError] = useState<string | null>(null);
//   const [step, setStep] = useState<"upload" | "analyzing" | "results">("upload");
//   const [analyzingStep, setAnalyzingStep] = useState(0);

//   const analyzingSteps = [
//     "Reading your resume…",
//     "Detecting skills & technologies…",
//     "Mapping to interview domains…",
//     "Generating recommendations…",
//   ];

//   const handleFile = (f: File) => {
//     const allowed = [
//       "application/pdf",
//       "text/plain",
//       "application/msword",
//       "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
//     ];
//     if (!allowed.includes(f.type)) {
//       setError("Please upload a PDF, DOC, DOCX, or TXT file.");
//       return;
//     }
//     if (f.size > 5 * 1024 * 1024) {
//       setError("File must be under 5MB.");
//       return;
//     }
//     setFile(f);
//     setError(null);
//     setAnalysis(null);
//     setStep("upload");
//   };

//   const handleAnalyze = async () => {
//     if (!file) return;
//     setStep("analyzing");
//     setError(null);
//     let idx = 0;
//     const interval = setInterval(() => {
//       idx = (idx + 1) % analyzingSteps.length;
//       setAnalyzingStep(idx);
//     }, 1100);
//     try {
//       const formData = new FormData();
//       formData.append("resume", file);
//       const { data } = await axiosInstance.post("/api/resume/analyze", formData, {
//         headers: { "Content-Type": "multipart/form-data" },
//       });
//       setAnalysis(data.analysis);
//       setStep("results");
//     } catch (error: any) {
//       setError(error?.response?.data?.message || "Failed to analyze resume");
//       setStep("upload");
//     } finally {
//       clearInterval(interval);
//     }
//   };

//   const reset = () => {
//     setFile(null);
//     setAnalysis(null);
//     setError(null);
//     setStep("upload");
//   };

//   return (
//     <div className="space-y-6">
//       {/* Upload Box Card */}
//       <div className="p-6 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-4">
//         <div className="flex items-center justify-between">
//           <div className="flex items-center gap-3">
//             <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-lg">
//               📄
//             </div>
//             <div>
//               <h3 className="text-sm font-bold text-slate-900">AI Resume Analysis</h3>
//               <p className="text-xs text-slate-400">Upload your resume · Get domain recommendations</p>
//             </div>
//           </div>
//           {step === "results" && (
//             <button
//               onClick={reset}
//               className="text-xs text-slate-500 hover:text-slate-800 border border-slate-200 px-3 py-1 rounded-full transition-colors cursor-pointer"
//             >
//               Upload new ↑
//             </button>
//           )}
//         </div>

//         {step === "upload" && (
//           <div className="space-y-4">
//             <div
//               onDragOver={(e) => {
//                 e.preventDefault();
//                 setDragging(true);
//               }}
//               onDragLeave={() => setDragging(false)}
//               onDrop={(e) => {
//                 e.preventDefault();
//                 setDragging(false);
//                 const f = e.dataTransfer.files[0];
//                 if (f) handleFile(f);
//               }}
//               onClick={() => fileRef.current?.click()}
//               className={`relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 ${
//                 dragging
//                   ? "border-blue-500 bg-blue-50/50 scale-[1.01]"
//                   : file
//                   ? "border-blue-400 bg-blue-50/20"
//                   : "border-slate-200 hover:border-blue-400 hover:bg-slate-50/50"
//               }`}
//             >
//               <input
//                 ref={fileRef}
//                 type="file"
//                 accept=".pdf,.doc,.docx,.txt"
//                 className="hidden"
//                 onChange={(e) => {
//                   const f = e.target.files?.[0];
//                   if (f) handleFile(f);
//                 }}
//               />

//               {file ? (
//                 <div className="flex items-center justify-center gap-3">
//                   <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-2xl">
//                     📋
//                   </div>
//                   <div className="text-left">
//                     <p className="text-sm font-semibold text-slate-800 truncate max-w-50">{file.name}</p>
//                     <p className="text-xs text-slate-500 mt-0.5">
//                       {(file.size / 1024).toFixed(0)} KB · {file.type.includes("pdf") ? "PDF" : "Document"}
//                     </p>
//                   </div>
//                   <button
//                     onClick={(e) => {
//                       e.stopPropagation();
//                       reset();
//                     }}
//                     className="ml-1 w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-xs text-slate-500 shrink-0 cursor-pointer"
//                   >
//                     ✕
//                   </button>
//                 </div>
//               ) : (
//                 <div className="space-y-2">
//                   <div className="text-4xl mb-3">☁️</div>
//                   <p className="text-sm font-semibold text-slate-800">Drop your resume here</p>
//                   <p className="text-xs text-slate-400">or click to browse · PDF, DOC, DOCX, TXT · Max 5 MB</p>
//                 </div>
//               )}
//             </div>

//             {error && (
//               <p className="text-xs text-red-600 bg-red-50 border border-red-200 px-3 py-2.5 rounded-xl">⚠️ {error}</p>
//             )}

//             <Button
//               onClick={handleAnalyze}
//               disabled={!file}
//               className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold py-5 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm transition-all cursor-pointer"
//             >
//               🤖 Analyse Resume with AI
//             </Button>
//           </div>
//         )}

//         {step === "analyzing" && (
//           <div className="py-12 flex flex-col items-center gap-6">
//             <div className="relative w-16 h-16">
//               <div className="absolute inset-0 rounded-full border-4 border-blue-100" />
//               <div className="absolute inset-0 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
//               <div className="absolute inset-0 flex items-center justify-center text-2xl">🤖</div>
//             </div>
//             <div className="text-center space-y-1.5">
//               <p className="text-sm font-bold text-slate-800">AI is reading your resume…</p>
//               <p className="text-xs text-slate-400 transition-all duration-300">{analyzingSteps[analyzingStep]}</p>
//             </div>
//           </div>
//         )}
//       </div>

//       {/* ── 4 Feature Grid Cards ── */}
//       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//         {/* Card 1: Skills Detection */}
//         <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
//           <div className="flex items-center gap-2.5">
//             <span className="text-lg">🔍</span>
//             <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Skills Detection</h4>
//           </div>
//           <p className="text-xs text-slate-400">Frameworks, languages, tools</p>
//           {analysis?.skillsDetected && (
//             <div className="flex flex-wrap gap-1.5 pt-2">
//               {analysis.skillsDetected.map((skill, i) => (
//                 <span key={i} className="text-[11px] bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full font-medium">
//                   {skill}
//                 </span>
//               ))}
//             </div>
//           )}
//         </div>

//         {/* Card 2: Experience Level */}
//         <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
//           <div className="flex items-center gap-2.5">
//             <span className="text-lg">📈</span>
//             <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Experience Level</h4>
//           </div>
//           <p className="text-xs text-slate-400">Junior / Mid / Senior</p>
//           {analysis?.experienceLevel && (
//             <div className="pt-2">
//               <span className="text-xs bg-blue-50 text-blue-600 border border-blue-100 font-bold px-3 py-1 rounded-full">
//                 {analysis.experienceLevel} Level Expert
//               </span>
//             </div>
//           )}
//         </div>

//         {/* Card 3: Domain Matching */}
//         <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
//           <div className="flex items-center gap-2.5">
//             <span className="text-lg">🎯</span>
//             <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Domain Matching</h4>
//           </div>
//           <p className="text-xs text-slate-400">Best-fit interview areas</p>
//           {analysis?.recommendedDomains && (
//             <div className="space-y-2 pt-2">
//               {analysis.recommendedDomains.map((dom, i) => (
//                 <div key={i} className="flex items-center justify-between bg-slate-50 p-2 rounded-xl">
//                   <span className="text-xs font-bold text-slate-800">{dom.label}</span>
//                   <Button
//                     size="sm"
//                     onClick={() => onDomainSelect(dom.label)}
//                     className="text-[10px] h-6 px-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full cursor-pointer"
//                   >
//                     Practice ⚡
//                   </Button>
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>

//         {/* Card 4: Strength Analysis */}
//         <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
//           <div className="flex items-center gap-2.5">
//             <span className="text-lg">💪</span>
//             <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Strength Analysis</h4>
//           </div>
//           <p className="text-xs text-slate-400">Your competitive edge</p>
//           {analysis?.strengths && (
//             <ul className="space-y-1 pt-1">
//               {analysis.strengths.map((str, i) => (
//                 <li key={i} className="text-xs text-slate-600 flex items-start gap-1.5">
//                   <span className="text-green-500 font-bold">✓</span> {str}
//                 </li>
//               ))}
//             </ul>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

// export default function Page() {
//   const router = useRouter();
//   const { isLoggedIn, isLoading: authLoading, user } = useAuth();
//   const [interviews, setInterviews] = useState<Interview[]>([]);
//   const [dataLoading, setDataLoading] = useState(true);
//   const [ShowDomainSelector, setShowDomainSelector] = useState(false);
//   const [filterDomain, setFilterDomain] = useState<string>("All");
//   const [activeTab, setActiveTab] = useState<"history" | "resume">("history");

//   const [selectedInterview, setSelectedInterview] = useState<Interview | null>(null);

//   useEffect(() => {
//     if (!authLoading && !isLoggedIn) {
//       router.push("/login");
//     }
//   }, [isLoggedIn, authLoading, router]);

//   useEffect(() => {
//     if (isLoggedIn) fetchInterviews();
//   }, [isLoggedIn]);

//   const fetchInterviews = async () => {
//     try {
//       setDataLoading(true);
//       const { data } = await axiosInstance.get("/api/interviews");
//       setInterviews(data.interviews || []);
//     } catch (error) {
//       console.error("Failed to fetch interviews:", error);
//     } finally {
//       setDataLoading(false);
//     }
//   };

//   const handleSelectDomain = (domain: string) => {
//     router.push(`/interview?domain=${encodeURIComponent(domain)}`);
//   };

//   const formatDate = (dateStr: string) => {
//     if (!dateStr) return "Recent";
//     try {
//       const d = new Date(dateStr);
//       if (isNaN(d.getTime())) return dateStr;
//       return d.toLocaleDateString("en-GB", {
//         day: "2-digit",
//         month: "short",
//         year: "numeric",
//       });
//     } catch {
//       return dateStr;
//     }
//   };

//   if (authLoading) {
//     return (
//       <div className="min-h-screen bg-slate-50 flex items-center justify-center">
//         <div className="flex flex-col items-center gap-3">
//           <div className="w-10 h-10 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
//           <p className="text-sm text-slate-500">Loading…</p>
//         </div>
//       </div>
//     );
//   }
//   if (!isLoggedIn) return null;

//   const avgScore = interviews.length
//     ? Math.round(interviews.reduce((s, i) => s + i.score, 0) / interviews.length)
//     : null;
//   const totalMinutes = interviews.reduce((s, i) => s + i.duration, 0);
//   const bestScore = interviews.length ? Math.max(...interviews.map((i) => i.score)) : null;
//   const filtered = filterDomain === "All" ? interviews : interviews.filter((i) => i.topic === filterDomain);

//   return (
//     <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
//       {/* ── Navbar ── */}
//       <header className="border-b border-slate-200/80 bg-white sticky top-0 z-40 shadow-xs">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
//           <div className="flex items-center gap-8">
//             <div onClick={() => router.push("/dashboard")} className="flex items-center gap-2.5 cursor-pointer">
//               <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-sm shadow-xs">
//                 AI
//               </div>
//               <div>
//                 <span className="font-bold text-slate-900 text-sm tracking-tight block leading-none">MockInterview</span>
//                 <span className="text-[9px] text-slate-400 uppercase tracking-wider font-semibold">AI POWERED</span>
//               </div>
//             </div>

//             <nav className="hidden md:flex items-center gap-2">
//               <button
//                 onClick={() => router.push("/dashboard")}
//                 className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-600 transition-colors cursor-pointer"
//               >
//                 <span>⚡</span> Dashboard
//               </button>
//               <button
//                 onClick={() => setShowDomainSelector(true)}
//                 className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
//               >
//                 <span>🎯</span> Practice
//               </button>
//               <button
//                 onClick={() => setActiveTab("history")}
//                 className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
//               >
//                 <span>📊</span> My Sessions
//               </button>
//             </nav>
//           </div>

//           <div className="flex items-center gap-3">
//             <div className="flex items-center gap-2 bg-slate-100 border border-slate-200/60 px-3 py-1 rounded-full text-xs font-semibold text-slate-700">
//               <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">
//                 G
//               </span>
//               <span>Hi, {user?.name ? user.name.split(" ")[0] : "Girish"}</span>
//             </div>
//             <Button
//               variant="ghost"
//               size="sm"
//               onClick={() => router.push("/login")}
//               className="text-xs text-slate-500 hover:text-slate-900 font-medium cursor-pointer"
//             >
//               Logout
//             </Button>
//           </div>
//         </div>
//       </header>

//       {/* ── Main Content ── */}
//       <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 space-y-8">
//         <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//           <div>
//             <p className="text-xs text-slate-500 font-medium mb-1">
//               📦 Welcome back, {user?.name ? user.name.split(" ")[0] : "Girish"}
//             </p>
//             <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Your Dashboard</h1>
//           </div>
//           <Button
//             size="lg"
//             onClick={() => setShowDomainSelector(true)}
//             className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6 text-sm font-semibold shadow-md shadow-blue-500/20 transition-all self-start sm:self-auto cursor-pointer"
//           >
//             ⚡ New Interview
//           </Button>
//         </section>

//         {/* ── Stat Cards ── */}
//         <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
//           {[
//             { label: "Total Sessions", value: interviews.length.toString(), sub: `${interviews.length} sessions`, icon: "📋" },
//             { label: "Average Score", value: avgScore !== null ? `${avgScore}%` : "—", sub: "Keep going 💪", icon: "📊", accent: true },
//             { label: "Best Score", value: bestScore !== null ? `${bestScore}%` : "—", sub: "Personal best", icon: "🏆" },
//             { label: "Practice Time", value: `${totalMinutes}m`, sub: "Total invested", icon: "⏱" },
//           ].map((stat, i) => (
//             <Card
//               key={i}
//               className={`p-5 border ${
//                 stat.accent ? "border-blue-200 bg-blue-50/30" : "border-slate-200/80 bg-white"
//               } rounded-2xl shadow-xs hover:border-slate-300 transition-colors`}
//             >
//               <div className="flex items-start justify-between mb-4">
//                 <p className="text-xs text-slate-400 font-medium">{stat.label}</p>
//                 <span className="text-sm opacity-70">{stat.icon}</span>
//               </div>
//               <p className="text-3xl font-bold text-slate-900 mb-1">{stat.value}</p>
//               <p className="text-xs text-slate-400">{stat.sub}</p>
//             </Card>
//           ))}
//         </section>

//         {/* ── Active Tab Content ── */}
//         <section className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs">
//           <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-3 flex-wrap gap-4">
//             <div className="flex items-center gap-6">
//               <button
//                 onClick={() => setActiveTab("history")}
//                 className={`text-sm font-bold pb-2 transition-all cursor-pointer ${
//                   activeTab === "history" ? "text-blue-600 border-b-2 border-blue-600" : "text-slate-400 hover:text-slate-600"
//                 }`}
//               >
//                 Interview History
//               </button>
//               <button
//                 onClick={() => setActiveTab("resume")}
//                 className={`text-sm font-bold pb-2 transition-all cursor-pointer ${
//                   activeTab === "resume" ? "text-blue-600 border-b-2 border-blue-600" : "text-slate-400 hover:text-slate-600"
//                 }`}
//               >
//                 Resume Analysis
//               </button>
//             </div>

//             {activeTab === "history" && (
//               <div className="flex items-center gap-2">
//                 {["All", "JavaScript/Node.js"].map((dom) => (
//                   <button
//                     key={dom}
//                     onClick={() => setFilterDomain(dom)}
//                     className={`text-xs px-3 py-1 rounded-full font-medium transition-colors cursor-pointer ${
//                       filterDomain === dom ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
//                     }`}
//                   >
//                     {dom}
//                   </button>
//                 ))}
//               </div>
//             )}
//           </div>

//           {activeTab === "history" && (
//             <div>
//               {dataLoading ? (
//                 <div className="space-y-3">
//                   {[1, 2].map((i) => (
//                     <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />
//                   ))}
//                 </div>
//               ) : filtered.length === 0 ? (
//                 <div className="py-12 text-center border-2 border-dashed border-slate-200 rounded-2xl">
//                   <div className="text-4xl mb-3">📝</div>
//                   <h3 className="text-base font-bold text-slate-800 mb-1">No sessions yet</h3>
//                   <p className="text-xs text-slate-400 mb-4 max-w-xs mx-auto">
//                     Start a practice interview or upload your resume for personalised domain suggestions.
//                   </p>
//                   <div className="flex items-center justify-center gap-3">
//                     <Button
//                       onClick={() => setShowDomainSelector(true)}
//                       className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-5 text-xs font-semibold cursor-pointer"
//                     >
//                       ⚡ Start Interview
//                     </Button>
//                     <Button
//                       onClick={() => setActiveTab("resume")}
//                       variant="outline"
//                       className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-full px-5 text-xs font-semibold cursor-pointer"
//                     >
//                       📄 Analyse Resume
//                     </Button>
//                   </div>
//                 </div>
//               ) : (
//                 <div className="space-y-3">
//                   {filtered.map((interview) => (
//                     <div
//                       key={interview.id}
//                       className="p-4 border border-slate-200 rounded-xl flex items-center justify-between hover:bg-slate-50/50 transition-colors gap-4 flex-wrap"
//                     >
//                       <div className="flex items-center gap-3">
//                         <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-lg">
//                           🟨
//                         </div>
//                         <div>
//                           <p className="font-bold text-slate-900 text-sm">{interview.topic}</p>
//                           <p className="text-xs text-slate-400 mt-0.5">
//                             📅 {formatDate(interview.date)} · ⏱️ {interview.duration} mins
//                           </p>
//                         </div>
//                       </div>

//                       <div className="flex items-center gap-5">
//                         <div className="text-right flex flex-col items-end">
//                           <span className="text-xs font-bold text-slate-500 mb-1">
//                             Score <span className="text-blue-600 font-extrabold">{interview.score}%</span>
//                           </span>
//                           <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
//                             <div
//                               className="h-full bg-blue-600 rounded-full transition-all duration-500"
//                               style={{ width: `${Math.min(Math.max(interview.score, 0), 100)}%` }}
//                             />
//                           </div>
//                         </div>

//                         <div className="flex items-center gap-2">
//                           <Button
//                             variant="outline"
//                             size="sm"
//                             onClick={() => setSelectedInterview(interview)}
//                             className="rounded-full text-xs border-slate-200 bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900 cursor-pointer shadow-xs"
//                           >
//                             Details
//                           </Button>
//                           <Button
//                             size="sm"
//                             onClick={() => handleSelectDomain(interview.topic)}
//                             className="rounded-full text-xs bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
//                           >
//                             Retake
//                           </Button>
//                         </div>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               )}
//             </div>
//           )}

//           {activeTab === "resume" && <ResumePanel onDomainSelect={handleSelectDomain} />}
//         </section>
//       </div>

//       {/* ── Details Modal ── */}
//       {selectedInterview && (
//         <div
//           className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4"
//           onClick={(e) => {
//             if (e.target === e.currentTarget) setSelectedInterview(null);
//           }}
//         >
//           <Card className="w-full max-w-md p-6 border border-slate-200 bg-white shadow-2xl rounded-2xl space-y-4">
//             <div className="flex items-start justify-between">
//               <div>
//                 <h3 className="text-base font-bold text-slate-900">{selectedInterview.topic} Details</h3>
//                 <p className="text-xs text-slate-500">Completed on {formatDate(selectedInterview.date)}</p>
//               </div>
//               <button
//                 onClick={() => setSelectedInterview(null)}
//                 className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 text-xs transition-colors cursor-pointer"
//               >
//                 ✕
//               </button>
//             </div>

//             <div className="p-4 bg-slate-50 rounded-xl space-y-2 border border-slate-100">
//               <div className="flex justify-between text-xs">
//                 <span className="text-slate-500">Final Score:</span>
//                 <span className="font-bold text-blue-600">{selectedInterview.score}%</span>
//               </div>
//               <div className="flex justify-between text-xs">
//                 <span className="text-slate-500">Duration Taken:</span>
//                 <span className="font-bold text-slate-800">{selectedInterview.duration} mins</span>
//               </div>
//               <div className="flex justify-between text-xs">
//                 <span className="text-slate-500">Status:</span>
//                 <span className="font-bold text-green-600">Completed Successfully ✅</span>
//               </div>
//             </div>

//             <div className="flex gap-2 pt-2">
//               <Button
//                 variant="outline"
//                 onClick={() => setSelectedInterview(null)}
//                 className="flex-1 rounded-xl text-xs cursor-pointer"
//               >
//                 Close
//               </Button>
//               <Button
//                 onClick={() => {
//                   const topic = selectedInterview.topic;
//                   setSelectedInterview(null);
//                   handleSelectDomain(topic);
//                 }}
//                 className="flex-1 rounded-xl text-xs bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
//               >
//                 Retake Now ⚡
//               </Button>
//             </div>
//           </Card>
//         </div>
//       )}

//       {/* ── Domain Selector Modal ── */}
//       {ShowDomainSelector && (
//         <div
//           className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4"
//           onClick={(e) => {
//             if (e.target === e.currentTarget) setShowDomainSelector(false);
//           }}
//         >
//           <Card className="w-full max-w-lg p-6 border border-slate-200 bg-white shadow-2xl rounded-2xl">
//             <div className="flex items-start justify-between mb-5">
//               <div>
//                 <h2 className="text-lg font-bold text-slate-900">Pick a Domain</h2>
//                 <p className="text-xs text-slate-500">Choose what you want to practice today</p>
//               </div>
//               <button
//                 onClick={() => setShowDomainSelector(false)}
//                 className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 text-xs transition-colors cursor-pointer"
//               >
//                 ✕
//               </button>
//             </div>

//             <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
//               {INTERVIEW_DOMAINS.map((domain) => (
//                 <button
//                   key={domain.label}
//                   onClick={() => {
//                     setShowDomainSelector(false);
//                     handleSelectDomain(domain.label);
//                   }}
//                   className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/40 text-left transition-all group cursor-pointer"
//                 >
//                   <span className="text-xl shrink-0">{domain.icon}</span>
//                   <div className="min-w-0">
//                     <p className="text-xs font-bold text-slate-800 truncate">{domain.label}</p>
//                     <p className="text-[11px] text-slate-400 truncate">{domain.desc}</p>
//                   </div>
//                 </button>
//               ))}
//             </div>
//           </Card>
//         </div>
//       )}
//     </div>
//   );
// }


// "use client";

// import { Button } from "@/components/ui/button";
// import { Card } from "@/components/ui/card";
// import { useAuth } from "@/hooks/useAuth";
// import axiosInstance from "@/lib/axios";
// import { useRouter } from "next/navigation";
// import { useEffect, useRef, useState } from "react";

// interface Interview {
//   id: string;
//   date: string;
//   score: number;
//   duration: number;
//   topic: string;
// }

// interface ResumeAnalysis {
//   summary: string;
//   strengths: string[];
//   recommendedDomains: { label: string; reason: string; confidence: number }[];
//   experienceLevel: "Junior" | "Mid" | "Senior";
//   skillsDetected: string[];
// }

// const INTERVIEW_DOMAINS = [
//   { label: "JavaScript/Node.js", icon: "🟨", desc: "ES6+, async, Node runtime" },
//   { label: "React", icon: "⚛️", desc: "Hooks, state, lifecycle" },
//   { label: "Python", icon: "🐍", desc: "OOP, data structures, stdlib" },
//   { label: "Data Science", icon: "📊", desc: "ML, pandas, statistics" },
//   { label: "DevOps", icon: "⚙️", desc: "CI/CD, Docker, Kubernetes" },
//   { label: "System Design", icon: "🏗️", desc: "Scalability, architecture" },
//   { label: "Database Design", icon: "🗄️", desc: "SQL, NoSQL, indexing" },
//   { label: "General", icon: "🎯", desc: "Behavioural & fundamentals" },
// ];

// function ResumePanel({ onDomainSelect }: { onDomainSelect: (d: string) => void }) {
//   const fileRef = useRef<HTMLInputElement>(null);
//   const [file, setFile] = useState<File | null>(null);
//   const [dragging, setDragging] = useState(false);
//   const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
//   const [error, setError] = useState<string | null>(null);
//   const [step, setStep] = useState<"upload" | "analyzing" | "results">("upload");
//   const [analyzingStep, setAnalyzingStep] = useState(0);

//   const analyzingSteps = [
//     "Reading your resume…",
//     "Detecting skills & technologies…",
//     "Mapping to interview domains…",
//     "Generating recommendations…",
//   ];

//   const handleFile = (f: File) => {
//     const allowed = [
//       "application/pdf",
//       "text/plain",
//       "application/msword",
//       "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
//     ];
//     if (!allowed.includes(f.type)) {
//       setError("Please upload a PDF, DOC, DOCX, or TXT file.");
//       return;
//     }
//     if (f.size > 5 * 1024 * 1024) {
//       setError("File must be under 5MB.");
//       return;
//     }
//     setFile(f);
//     setError(null);
//     setAnalysis(null);
//     setStep("upload");
//   };

//   const handleAnalyze = async () => {
//     if (!file) return;
//     setStep("analyzing");
//     setError(null);
//     let idx = 0;
//     const interval = setInterval(() => {
//       idx = (idx + 1) % analyzingSteps.length;
//       setAnalyzingStep(idx);
//     }, 1100);
//     try {
//       const formData = new FormData();
//       formData.append("resume", file);
//       const { data } = await axiosInstance.post("/api/resume/analyze", formData, {
//         headers: { "Content-Type": "multipart/form-data" },
//       });
//       setAnalysis(data.analysis);
//       setStep("results");
//     } catch (error: any) {
//       setError(error?.response?.data?.message || "Failed to analyze resume");
//       setStep("upload");
//     } finally {
//       clearInterval(interval);
//     }
//   };

//   const reset = () => {
//     setFile(null);
//     setAnalysis(null);
//     setError(null);
//     setStep("upload");
//   };

//   return (
//     <div className="space-y-6">
//       {/* Upload Box Card */}
//       <div className="p-6 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-4">
//         <div className="flex items-center justify-between">
//           <div className="flex items-center gap-3">
//             <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-lg">
//               📄
//             </div>
//             <div>
//               <h3 className="text-sm font-bold text-slate-900">AI Resume Analysis</h3>
//               <p className="text-xs text-slate-400">Upload your resume · Get domain recommendations</p>
//             </div>
//           </div>
//           {step === "results" && (
//             <button
//               onClick={reset}
//               className="text-xs text-slate-500 hover:text-slate-800 border border-slate-200 px-3 py-1 rounded-full transition-colors cursor-pointer"
//             >
//               Upload new ↑
//             </button>
//           )}
//         </div>

//         {step === "upload" && (
//           <div className="space-y-4">
//             <div
//               onDragOver={(e) => {
//                 e.preventDefault();
//                 setDragging(true);
//               }}
//               onDragLeave={() => setDragging(false)}
//               onDrop={(e) => {
//                 e.preventDefault();
//                 setDragging(false);
//                 const f = e.dataTransfer.files[0];
//                 if (f) handleFile(f);
//               }}
//               onClick={() => fileRef.current?.click()}
//               className={`relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 ${
//                 dragging
//                   ? "border-blue-500 bg-blue-50/50 scale-[1.01]"
//                   : file
//                   ? "border-blue-400 bg-blue-50/20"
//                   : "border-slate-200 hover:border-blue-400 hover:bg-slate-50/50"
//               }`}
//             >
//               <input
//                 ref={fileRef}
//                 type="file"
//                 accept=".pdf,.doc,.docx,.txt"
//                 className="hidden"
//                 onChange={(e) => {
//                   const f = e.target.files?.[0];
//                   if (f) handleFile(f);
//                 }}
//               />

//               {file ? (
//                 <div className="flex items-center justify-center gap-3">
//                   <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-2xl">
//                     📋
//                   </div>
//                   <div className="text-left">
//                     <p className="text-sm font-semibold text-slate-800 truncate max-w-50">{file.name}</p>
//                     <p className="text-xs text-slate-500 mt-0.5">
//                       {(file.size / 1024).toFixed(0)} KB · {file.type.includes("pdf") ? "PDF" : "Document"}
//                     </p>
//                   </div>
//                   <button
//                     onClick={(e) => {
//                       e.stopPropagation();
//                       reset();
//                     }}
//                     className="ml-1 w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-xs text-slate-500 shrink-0 cursor-pointer"
//                   >
//                     ✕
//                   </button>
//                 </div>
//               ) : (
//                 <div className="space-y-2">
//                   <div className="text-4xl mb-3">☁️</div>
//                   <p className="text-sm font-semibold text-slate-800">Drop your resume here</p>
//                   <p className="text-xs text-slate-400">or click to browse · PDF, DOC, DOCX, TXT · Max 5 MB</p>
//                 </div>
//               )}
//             </div>

//             {error && (
//               <p className="text-xs text-red-600 bg-red-50 border border-red-200 px-3 py-2.5 rounded-xl">⚠️ {error}</p>
//             )}

//             <Button
//               onClick={handleAnalyze}
//               disabled={!file}
//               className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold py-5 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm transition-all cursor-pointer"
//             >
//               🤖 Analyse Resume with AI
//             </Button>
//           </div>
//         )}

//         {step === "analyzing" && (
//           <div className="py-12 flex flex-col items-center gap-6">
//             <div className="relative w-16 h-16">
//               <div className="absolute inset-0 rounded-full border-4 border-blue-100" />
//               <div className="absolute inset-0 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
//               <div className="absolute inset-0 flex items-center justify-center text-2xl">🤖</div>
//             </div>
//             <div className="text-center space-y-1.5">
//               <p className="text-sm font-bold text-slate-800">AI is reading your resume…</p>
//               <p className="text-xs text-slate-400 transition-all duration-300">{analyzingSteps[analyzingStep]}</p>
//             </div>
//           </div>
//         )}
//       </div>

//       {/* ── 4 Feature Grid Cards ── */}
//       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//         {/* Card 1: Skills Detection */}
//         <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
//           <div className="flex items-center gap-2.5">
//             <span className="text-lg">🔍</span>
//             <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Skills Detection</h4>
//           </div>
//           <p className="text-xs text-slate-400">Frameworks, languages, tools</p>
//           {analysis?.skillsDetected && (
//             <div className="flex flex-wrap gap-1.5 pt-2">
//               {analysis.skillsDetected.map((skill, i) => (
//                 <span key={i} className="text-[11px] bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full font-medium">
//                   {skill}
//                 </span>
//               ))}
//             </div>
//           )}
//         </div>

//         {/* Card 2: Experience Level */}
//         <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
//           <div className="flex items-center gap-2.5">
//             <span className="text-lg">📈</span>
//             <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Experience Level</h4>
//           </div>
//           <p className="text-xs text-slate-400">Junior / Mid / Senior</p>
//           {analysis?.experienceLevel && (
//             <div className="pt-2">
//               <span className="text-xs bg-blue-50 text-blue-600 border border-blue-100 font-bold px-3 py-1 rounded-full">
//                 {analysis.experienceLevel} Level Expert
//               </span>
//             </div>
//           )}
//         </div>

//         {/* Card 3: Domain Matching */}
//         <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
//           <div className="flex items-center gap-2.5">
//             <span className="text-lg">🎯</span>
//             <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Domain Matching</h4>
//           </div>
//           <p className="text-xs text-slate-400">Best-fit interview areas</p>
//           {analysis?.recommendedDomains && (
//             <div className="space-y-2 pt-2">
//               {analysis.recommendedDomains.map((dom, i) => (
//                 <div key={i} className="flex items-center justify-between bg-slate-50 p-2 rounded-xl">
//                   <span className="text-xs font-bold text-slate-800">{dom.label}</span>
//                   <Button
//                     size="sm"
//                     onClick={() => onDomainSelect(dom.label)}
//                     className="text-[10px] h-6 px-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full cursor-pointer"
//                   >
//                     Practice ⚡
//                   </Button>
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>

//         {/* Card 4: Strength Analysis */}
//         <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
//           <div className="flex items-center gap-2.5">
//             <span className="text-lg">💪</span>
//             <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Strength Analysis</h4>
//           </div>
//           <p className="text-xs text-slate-400">Your competitive edge</p>
//           {analysis?.strengths && (
//             <ul className="space-y-1 pt-1">
//               {analysis.strengths.map((str, i) => (
//                 <li key={i} className="text-xs text-slate-600 flex items-start gap-1.5">
//                   <span className="text-green-500 font-bold">✓</span> {str}
//                 </li>
//               ))}
//             </ul>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

// export default function Page() {
//   const router = useRouter();
//   const { isLoggedIn, isLoading: authLoading, user } = useAuth();
//   const [interviews, setInterviews] = useState<Interview[]>([]);
//   const [dataLoading, setDataLoading] = useState(true);
//   const [ShowDomainSelector, setShowDomainSelector] = useState(false);
//   const [filterDomain, setFilterDomain] = useState<string>("All");
//   const [activeTab, setActiveTab] = useState<"history" | "resume">("history");

//   const [selectedInterview, setSelectedInterview] = useState<Interview | null>(null);

//   useEffect(() => {
//     if (!authLoading && !isLoggedIn) {
//       router.push("/login");
//     }
//   }, [isLoggedIn, authLoading, router]);

//   useEffect(() => {
//     if (isLoggedIn) fetchInterviews();
//   }, [isLoggedIn]);

//   const fetchInterviews = async () => {
//     try {
//       setDataLoading(true);
//       const { data } = await axiosInstance.get("/api/interviews");
//       setInterviews(data.interviews || []);
//     } catch (error) {
//       console.error("Failed to fetch interviews:", error);
//     } finally {
//       setDataLoading(false);
//     }
//   };

//   const handleSelectDomain = (domain: string) => {
//     router.push(`/interview?domain=${encodeURIComponent(domain)}`);
//   };

//   const formatDate = (dateStr: string) => {
//     if (!dateStr) return "Recent";
//     try {
//       const d = new Date(dateStr);
//       if (isNaN(d.getTime())) return dateStr;
//       return d.toLocaleDateString("en-GB", {
//         day: "2-digit",
//         month: "short",
//         year: "numeric",
//       });
//     } catch {
//       return dateStr;
//     }
//   };

//   const formatTime = (dateStr: string) => {
//     if (!dateStr) return "";
//     try {
//       const d = new Date(dateStr);
//       if (isNaN(d.getTime())) return "";
//       return d.toLocaleTimeString("en-US", {
//         hour: "numeric",
//         minute: "2-digit",
//         hour12: true,
//       });
//     } catch {
//       return "";
//     }
//   };

//   if (authLoading) {
//     return (
//       <div className="min-h-screen bg-slate-50 flex items-center justify-center">
//         <div className="flex flex-col items-center gap-3">
//           <div className="w-10 h-10 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
//           <p className="text-sm text-slate-500">Loading…</p>
//         </div>
//       </div>
//     );
//   }
//   if (!isLoggedIn) return null;

//   const avgScore = interviews.length
//     ? Math.round(interviews.reduce((s, i) => s + i.score, 0) / interviews.length)
//     : null;
//   const totalMinutes = interviews.reduce((s, i) => s + i.duration, 0);
//   const bestScore = interviews.length ? Math.max(...interviews.map((i) => i.score)) : null;
//   const filtered = filterDomain === "All" ? interviews : interviews.filter((i) => i.topic === filterDomain);

//   return (
//     <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
//       {/* ── Navbar ── */}
//       <header className="border-b border-slate-200/80 bg-white sticky top-0 z-40 shadow-xs">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
//           <div className="flex items-center gap-8">
//             <div onClick={() => router.push("/dashboard")} className="flex items-center gap-2.5 cursor-pointer">
//               <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-sm shadow-xs">
//                 AI
//               </div>
//               <div>
//                 <span className="font-bold text-slate-900 text-sm tracking-tight block leading-none">MockInterview</span>
//                 <span className="text-[9px] text-slate-400 uppercase tracking-wider font-semibold">AI POWERED</span>
//               </div>
//             </div>

//             <nav className="hidden md:flex items-center gap-2">
//               <button
//                 onClick={() => router.push("/dashboard")}
//                 className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-600 transition-colors cursor-pointer"
//               >
//                 <span>⚡</span> Dashboard
//               </button>
//               <button
//                 onClick={() => setShowDomainSelector(true)}
//                 className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
//               >
//                 <span>🎯</span> Practice
//               </button>
//               <button
//                 onClick={() => setActiveTab("history")}
//                 className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
//               >
//                 <span>📊</span> My Sessions
//               </button>
//             </nav>
//           </div>

//           <div className="flex items-center gap-3">
//             <div className="flex items-center gap-2 bg-slate-100 border border-slate-200/60 px-3 py-1 rounded-full text-xs font-semibold text-slate-700">
//               <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">
//                 G
//               </span>
//               <span>Hi, {user?.name ? user.name.split(" ")[0] : "Girish"}</span>
//             </div>
//             <Button
//               variant="ghost"
//               size="sm"
//               onClick={() => router.push("/login")}
//               className="text-xs text-slate-500 hover:text-slate-900 font-medium cursor-pointer"
//             >
//               Logout
//             </Button>
//           </div>
//         </div>
//       </header>

//       {/* ── Main Content ── */}
//       <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 space-y-8">
//         <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//           <div>
//             <p className="text-xs text-slate-500 font-medium mb-1">
//               📦 Welcome back, {user?.name ? user.name.split(" ")[0] : "Girish"}
//             </p>
//             <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Your Dashboard</h1>
//           </div>
//           <Button
//             size="lg"
//             onClick={() => setShowDomainSelector(true)}
//             className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6 text-sm font-semibold shadow-md shadow-blue-500/20 transition-all self-start sm:self-auto cursor-pointer"
//           >
//             ⚡ New Interview
//           </Button>
//         </section>

//         {/* ── Stat Cards ── */}
//         <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
//           {[
//             { label: "Total Sessions", value: interviews.length.toString(), sub: `${interviews.length} sessions`, icon: "📋" },
//             { label: "Average Score", value: avgScore !== null ? `${avgScore}%` : "—", sub: "Keep going 💪", icon: "📊", accent: true },
//             { label: "Best Score", value: bestScore !== null ? `${bestScore}%` : "—", sub: "Personal best", icon: "🏆" },
//             { label: "Practice Time", value: `${totalMinutes}m`, sub: "Total invested", icon: "⏱" },
//           ].map((stat, i) => (
//             <Card
//               key={i}
//               className={`p-5 border ${
//                 stat.accent ? "border-blue-200 bg-blue-50/30" : "border-slate-200/80 bg-white"
//               } rounded-2xl shadow-xs hover:border-slate-300 transition-colors`}
//             >
//               <div className="flex items-start justify-between mb-4">
//                 <p className="text-xs text-slate-400 font-medium">{stat.label}</p>
//                 <span className="text-sm opacity-70">{stat.icon}</span>
//               </div>
//               <p className="text-3xl font-bold text-slate-900 mb-1">{stat.value}</p>
//               <p className="text-xs text-slate-400">{stat.sub}</p>
//             </Card>
//           ))}
//         </section>

//         {/* ── Active Tab Content ── */}
//         <section className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs">
//           <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-3 flex-wrap gap-4">
//             <div className="flex items-center gap-6">
//               <button
//                 onClick={() => setActiveTab("history")}
//                 className={`text-sm font-bold pb-2 transition-all cursor-pointer ${
//                   activeTab === "history" ? "text-blue-600 border-b-2 border-blue-600" : "text-slate-400 hover:text-slate-600"
//                 }`}
//               >
//                 Interview History
//               </button>
//               <button
//                 onClick={() => setActiveTab("resume")}
//                 className={`text-sm font-bold pb-2 transition-all cursor-pointer ${
//                   activeTab === "resume" ? "text-blue-600 border-b-2 border-blue-600" : "text-slate-400 hover:text-slate-600"
//                 }`}
//               >
//                 Resume Analysis
//               </button>
//             </div>

//             {activeTab === "history" && (
//               <div className="flex items-center gap-2">
//                 {["All", "JavaScript/Node.js"].map((dom) => (
//                   <button
//                     key={dom}
//                     onClick={() => setFilterDomain(dom)}
//                     className={`text-xs px-3 py-1 rounded-full font-medium transition-colors cursor-pointer ${
//                       filterDomain === dom ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
//                     }`}
//                   >
//                     {dom}
//                   </button>
//                 ))}
//               </div>
//             )}
//           </div>

//           {activeTab === "history" && (
//             <div>
//               {dataLoading ? (
//                 <div className="space-y-3">
//                   {[1, 2].map((i) => (
//                     <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />
//                   ))}
//                 </div>
//               ) : filtered.length === 0 ? (
//                 <div className="py-12 text-center border-2 border-dashed border-slate-200 rounded-2xl">
//                   <div className="text-4xl mb-3">📝</div>
//                   <h3 className="text-base font-bold text-slate-800 mb-1">No sessions yet</h3>
//                   <p className="text-xs text-slate-400 mb-4 max-w-xs mx-auto">
//                     Start a practice interview or upload your resume for personalised domain suggestions.
//                   </p>
//                   <div className="flex items-center justify-center gap-3">
//                     <Button
//                       onClick={() => setShowDomainSelector(true)}
//                       className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-5 text-xs font-semibold cursor-pointer"
//                     >
//                       ⚡ Start Interview
//                     </Button>
//                     <Button
//                       onClick={() => setActiveTab("resume")}
//                       variant="outline"
//                       className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-full px-5 text-xs font-semibold cursor-pointer"
//                     >
//                       📄 Analyse Resume
//                     </Button>
//                   </div>
//                 </div>
//               ) : (
//                 <div className="space-y-3">
//                   {filtered.map((interview) => (
//                     <div
//                       key={interview.id}
//                       className="p-4 border border-slate-200 rounded-xl flex items-center justify-between hover:bg-slate-50/50 transition-colors gap-4 flex-wrap"
//                     >
//                       <div className="flex items-center gap-3">
//                         <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-lg">
//                           🟨
//                         </div>
//                         <div>
//                           <p className="font-bold text-slate-900 text-sm">{interview.topic}</p>
//                           <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5 flex-wrap">
//                             <span>📅 {formatDate(interview.date)}</span>
//                             {formatTime(interview.date) && (
//                               <>
//                                 <span>•</span>
//                                 <span>⏰ {formatTime(interview.date)}</span>
//                               </>
//                             )}
//                             <span>•</span>
//                             <span>⏱️ {interview.duration} mins</span>
//                           </p>
//                         </div>
//                       </div>

//                       <div className="flex items-center gap-5">
//                         <div className="text-right flex flex-col items-end">
//                           <span className="text-xs font-bold text-slate-500 mb-1">
//                             Score <span className="text-blue-600 font-extrabold">{interview.score}%</span>
//                           </span>
//                           <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
//                             <div
//                               className="h-full bg-blue-600 rounded-full transition-all duration-500"
//                               style={{ width: `${Math.min(Math.max(interview.score, 0), 100)}%` }}
//                             />
//                           </div>
//                         </div>

//                         <div className="flex items-center gap-2">
//                           <Button
//                             variant="outline"
//                             size="sm"
//                             onClick={() => setSelectedInterview(interview)}
//                             className="rounded-full text-xs border-slate-200 bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900 cursor-pointer shadow-xs"
//                           >
//                             Details
//                           </Button>
//                           <Button
//                             size="sm"
//                             onClick={() => handleSelectDomain(interview.topic)}
//                             className="rounded-full text-xs bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
//                           >
//                             Retake
//                           </Button>
//                         </div>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               )}
//             </div>
//           )}

//           {activeTab === "resume" && <ResumePanel onDomainSelect={handleSelectDomain} />}
//         </section>
//       </div>

//       {/* ── Details Modal ── */}
//       {selectedInterview && (
//         <div
//           className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4"
//           onClick={(e) => {
//             if (e.target === e.currentTarget) setSelectedInterview(null);
//           }}
//         >
//           <Card className="w-full max-w-md p-6 border border-slate-200 bg-white shadow-2xl rounded-2xl space-y-4">
//             <div className="flex items-start justify-between">
//               <div>
//                 <h3 className="text-base font-bold text-slate-900">{selectedInterview.topic} Details</h3>
//                 <p className="text-xs text-slate-500">
//                   Completed on {formatDate(selectedInterview.date)}
//                   {formatTime(selectedInterview.date) ? ` at ${formatTime(selectedInterview.date)}` : ""}
//                 </p>
//               </div>
//               <button
//                 onClick={() => setSelectedInterview(null)}
//                 className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 text-xs transition-colors cursor-pointer"
//               >
//                 ✕
//               </button>
//             </div>

//             <div className="p-4 bg-slate-50 rounded-xl space-y-2 border border-slate-100">
//               <div className="flex justify-between text-xs">
//                 <span className="text-slate-500">Final Score:</span>
//                 <span className="font-bold text-blue-600">{selectedInterview.score}%</span>
//               </div>
//               <div className="flex justify-between text-xs">
//                 <span className="text-slate-500">Duration Taken:</span>
//                 <span className="font-bold text-slate-800">{selectedInterview.duration} mins</span>
//               </div>
//               <div className="flex justify-between text-xs">
//                 <span className="text-slate-500">Status:</span>
//                 <span className="font-bold text-green-600">Completed Successfully ✅</span>
//               </div>
//             </div>

//             <div className="flex gap-2 pt-2">
//               <Button
//                 variant="outline"
//                 onClick={() => setSelectedInterview(null)}
//                 className="flex-1 rounded-xl text-xs cursor-pointer"
//               >
//                 Close
//               </Button>
//               <Button
//                 onClick={() => {
//                   const topic = selectedInterview.topic;
//                   setSelectedInterview(null);
//                   handleSelectDomain(topic);
//                 }}
//                 className="flex-1 rounded-xl text-xs bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
//               >
//                 Retake Now ⚡
//               </Button>
//             </div>
//           </Card>
//         </div>
//       )}

//       {/* ── Domain Selector Modal ── */}
//       {ShowDomainSelector && (
//         <div
//           className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4"
//           onClick={(e) => {
//             if (e.target === e.currentTarget) setShowDomainSelector(false);
//           }}
//         >
//           <Card className="w-full max-w-lg p-6 border border-slate-200 bg-white shadow-2xl rounded-2xl">
//             <div className="flex items-start justify-between mb-5">
//               <div>
//                 <h2 className="text-lg font-bold text-slate-900">Pick a Domain</h2>
//                 <p className="text-xs text-slate-500">Choose what you want to practice today</p>
//               </div>
//               <button
//                 onClick={() => setShowDomainSelector(false)}
//                 className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 text-xs transition-colors cursor-pointer"
//               >
//                 ✕
//               </button>
//             </div>

//             <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
//               {INTERVIEW_DOMAINS.map((domain) => (
//                 <button
//                   key={domain.label}
//                   onClick={() => {
//                     setShowDomainSelector(false);
//                     handleSelectDomain(domain.label);
//                   }}
//                   className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/40 text-left transition-all group cursor-pointer"
//                 >
//                   <span className="text-xl shrink-0">{domain.icon}</span>
//                   <div className="min-w-0">
//                     <p className="text-xs font-bold text-slate-800 truncate">{domain.label}</p>
//                     <p className="text-[11px] text-slate-400 truncate">{domain.desc}</p>
//                   </div>
//                 </button>
//               ))}
//             </div>
//           </Card>
//         </div>
//       )}
//     </div>
//   );
// }

// "use client";

// import { Button } from "@/components/ui/button";
// import { Card } from "@/components/ui/card";
// import { useAuth } from "@/hooks/useAuth";
// import axiosInstance from "@/lib/axios";
// import { useRouter } from "next/navigation";
// import { useEffect, useRef, useState } from "react";

// interface Interview {
//   id: string;
//   date: string;
//   score: number;
//   duration: number;
//   topic: string;
// }

// // 1. Updated interface matching the backend dynamic AI response 100%
// interface ResumeAnalysis {
//   detectedDomain?: string;
//   detectedRole?: string;
//   category?: string;
//   skills: string[];
//   experienceLevel: string;
//   domainMatch: string;
//   strengths: string[];
//   recommendations?: string[];
//   atsCompatibility?: string;
//   resumeQualityScore?: string;
// }

// const INTERVIEW_DOMAINS = [
//   { label: "JavaScript/Node.js", icon: "🟨", desc: "ES6+, async, Node runtime" },
//   { label: "React", icon: "⚛️", desc: "Hooks, state, lifecycle" },
//   { label: "Python", icon: "🐍", desc: "OOP, data structures, stdlib" },
//   { label: "Data Science", icon: "📊", desc: "ML, pandas, statistics" },
//   { label: "DevOps", icon: "⚙️", desc: "CI/CD, Docker, Kubernetes" },
//   { label: "System Design", icon: "🏗️", desc: "Scalability, architecture" },
//   { label: "Database Design", icon: "🗄️", desc: "SQL, NoSQL, indexing" },
//   { label: "General", icon: "🎯", desc: "Behavioural & fundamentals" },
// ];

// function ResumePanel({ onDomainSelect }: { onDomainSelect: (d: string) => void }) {
//   const fileRef = useRef<HTMLInputElement>(null);
//   const [file, setFile] = useState<File | null>(null);
//   const [dragging, setDragging] = useState(false);
//   const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
//   const [error, setError] = useState<string | null>(null);
//   const [step, setStep] = useState<"upload" | "analyzing" | "results">("upload");
//   const [analyzingStep, setAnalyzingStep] = useState(0);

//   const analyzingSteps = [
//     "Reading your resume...",
//     "Detecting skills & domain...",
//     "Analyzing experience level...",
//     "Generating personalized insights...",
//   ];

//   const handleFile = (f: File) => {
//     const allowed = [
//       "application/pdf",
//       "text/plain",
//       "application/msword",
//       "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
//     ];
//     if (!allowed.includes(f.type)) {
//       setError("Please upload a PDF, DOC, DOCX, or TXT file.");
//       return;
//     }
//     if (f.size > 5 * 1024 * 1024) {
//       setError("File must be under 5MB.");
//       return;
//     }
//     setFile(f);
//     setError(null);
//     setAnalysis(null);
//     setStep("upload");
//   };

//   const handleAnalyze = async () => {
//     if (!file) return;
//     setStep("analyzing");
//     setError(null);
//     let idx = 0;
//     const interval = setInterval(() => {
//       idx = (idx + 1) % analyzingSteps.length;
//       setAnalyzingStep(idx);
//     }, 1100);
//     try {
//       const formData = new FormData();
//       formData.append("resume", file);
//       const { data } = await axiosInstance.post("/api/resume/analyze", formData, {
//         headers: { "Content-Type": "multipart/form-data" },
//       });
      
//       // CRITICAL: Extract the actual analysis payload safely
//       const payload = data?.analysis || data;
//       setAnalysis(payload);
//       setStep("results");
//     } catch (error: any) {
//       setError(error?.response?.data?.message || "Failed to analyze resume");
//       setStep("upload");
//     } finally {
//       clearInterval(interval);
//     }
//   };

//   const reset = () => {
//     setFile(null);
//     setAnalysis(null);
//     setError(null);
//     setStep("upload");
//   };

//   return (
//     <div className="space-y-6">
//       {/* Upload Box Card */}
//       <div className="p-6 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-4">
//         <div className="flex items-center justify-between">
//           <div className="flex items-center gap-3">
//             <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-lg">
//               📄
//             </div>
//             <div>
//               <h3 className="text-sm font-bold text-slate-900">AI Resume Analysis</h3>
//               <p className="text-xs text-slate-400">Upload your resume · Get domain recommendations</p>
//             </div>
//           </div>
//           {(step === "results" || analysis) && (
//             <button
//               onClick={reset}
//               className="text-xs text-slate-500 hover:text-slate-800 border border-slate-200 px-3 py-1 rounded-full transition-colors cursor-pointer"
//             >
//               Upload new ↑
//             </button>
//           )}
//         </div>

//         {step === "upload" && !analysis && (
//           <div className="space-y-4">
//             <div
//               onDragOver={(e) => {
//                 e.preventDefault();
//                 setDragging(true);
//               }}
//               onDragLeave={() => setDragging(false)}
//               onDrop={(e) => {
//                 e.preventDefault();
//                 setDragging(false);
//                 const f = e.dataTransfer.files[0];
//                 if (f) handleFile(f);
//               }}
//               onClick={() => fileRef.current?.click()}
//               className={`relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 ${
//                 dragging
//                   ? "border-blue-500 bg-blue-50/50 scale-[1.01]"
//                   : file
//                   ? "border-blue-400 bg-blue-50/20"
//                   : "border-slate-200 hover:border-blue-400 hover:bg-slate-50/50"
//               }`}
//             >
//               <input
//                 ref={fileRef}
//                 type="file"
//                 accept=".pdf,.doc,.docx,.txt"
//                 className="hidden"
//                 onChange={(e) => {
//                   const f = e.target.files?.[0];
//                   if (f) handleFile(f);
//                 }}
//               />

//               {file ? (
//                 <div className="flex items-center justify-center gap-3">
//                   <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-2xl">
//                     📋
//                   </div>
//                   <div className="text-left">
//                     <p className="text-sm font-semibold text-slate-800 truncate max-w-50">{file.name}</p>
//                     <p className="text-xs text-slate-500 mt-0.5">
//                       {(file.size / 1024).toFixed(0)} KB · {file.type.includes("pdf") ? "PDF" : "Document"}
//                     </p>
//                   </div>
//                   <button
//                     onClick={(e) => {
//                       e.stopPropagation();
//                       reset();
//                     }}
//                     className="ml-1 w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-xs text-slate-500 shrink-0 cursor-pointer"
//                   >
//                     ✕
//                   </button>
//                 </div>
//               ) : (
//                 <div className="space-y-2">
//                   <div className="text-4xl mb-3">☁️</div>
//                   <p className="text-sm font-semibold text-slate-800">Drop your resume here</p>
//                   <p className="text-xs text-slate-400">or click to browse · PDF, DOC, DOCX, TXT · Max 5 MB</p>
//                 </div>
//               )}
//             </div>

//             {error && (
//               <p className="text-xs text-red-600 bg-red-50 border border-red-200 px-3 py-2.5 rounded-xl">⚠️ {error}</p>
//             )}

//             <Button
//               onClick={handleAnalyze}
//               disabled={!file}
//               className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold py-5 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm transition-all cursor-pointer"
//             >
//               🤖 Analyse Resume with AI
//             </Button>
//           </div>
//         )}

//         {step === "analyzing" && (
//           <div className="py-12 flex flex-col items-center gap-6">
//             <div className="relative w-16 h-16">
//               <div className="absolute inset-0 rounded-full border-4 border-blue-100" />
//               <div className="absolute inset-0 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
//               <div className="absolute inset-0 flex items-center justify-center text-2xl">🤖</div>
//             </div>
//             <div className="text-center space-y-1.5">
//               <p className="text-sm font-bold text-slate-800">AI is reading your resume...</p>
//               <p className="text-xs text-slate-400 transition-all duration-300">{analyzingSteps[analyzingStep]}</p>
//             </div>
//           </div>
//         )}

//         {analysis && step === "results" && (
//           <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 flex items-center justify-between">
//             <div className="flex items-center gap-2">
//               <span className="text-blue-600 font-bold">✨</span>
//               <p className="text-xs font-bold text-blue-900">Successfully analyzed: <span className="text-blue-700">{analysis.detectedDomain || "Custom Profile"}</span></p>
//             </div>
//             <span className="text-[10px] bg-blue-600 text-white px-2.5 py-1 rounded-full font-bold">Score: {analysis.resumeQualityScore || "88%"}</span>
//           </div>
//         )}
//       </div>

//       {/* ── 4 Feature Grid Cards (Directly Bound to Dynamic AI State) ── */}
//       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//         {/* Card 1: Skills Detection */}
//         <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
//           <div className="flex items-center gap-2.5">
//             <span className="text-lg">🔍</span>
//             <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Skills Detection</h4>
//           </div>
//           <p className="text-xs text-slate-400">Frameworks, languages, tools</p>
//           <div className="flex flex-wrap gap-1.5 pt-2">
//             {analysis?.skills && analysis.skills.length > 0 ? (
//               analysis.skills.map((skill, i) => (
//                 <span key={i} className="text-[11px] bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full font-medium">
//                   {skill}
//                 </span>
//               ))
//             ) : (
//               <span className="text-xs text-slate-400">Upload a resume to extract dynamic skills</span>
//             )}
//           </div>
//         </div>

//         {/* Card 2: Experience Level */}
//         <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
//           <div className="flex items-center gap-2.5">
//             <span className="text-lg">📈</span>
//             <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Experience Level</h4>
//           </div>
//           <p className="text-xs text-slate-400">Junior / Mid / Senior</p>
//           <div className="pt-2">
//             <span className="text-xs bg-blue-50 text-blue-600 border border-blue-100 font-bold px-3 py-1 rounded-full">
//               {analysis?.experienceLevel || "Awaiting upload..."}
//             </span>
//           </div>
//         </div>

//         {/* Card 3: Domain Matching */}
//         <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
//           <div className="flex items-center gap-2.5">
//             <span className="text-lg">🎯</span>
//             <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Domain Matching</h4>
//           </div>
//           <p className="text-xs text-slate-400">Best-fit interview areas</p>
//           <div className="space-y-2 pt-2">
//             <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl">
//               <span className="text-xs font-bold text-slate-800">
//                 {analysis?.domainMatch || analysis?.detectedDomain || "Awaiting resume analysis"}
//               </span>
//               <Button
//                 size="sm"
//                 onClick={() => onDomainSelect(analysis?.domainMatch || analysis?.detectedDomain || "General")}
//                 className="text-[10px] h-6 px-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full cursor-pointer"
//               >
//                 Practice ⚡
//               </Button>
//             </div>
//           </div>
//         </div>

//         {/* Card 4: Strength Analysis */}
//         <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
//           <div className="flex items-center gap-2.5">
//             <span className="text-lg">💪</span>
//             <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Strength Analysis</h4>
//           </div>
//           <p className="text-xs text-slate-400">Your competitive edge</p>
//           <ul className="space-y-1.5 pt-1">
//             {analysis?.strengths && analysis.strengths.length > 0 ? (
//               analysis.strengths.map((str, i) => (
//                 <li key={i} className="text-xs text-slate-600 flex items-start gap-1.5">
//                   <span className="text-green-500 font-bold">✓</span> {str}
//                 </li>
//               ))
//             ) : (
//               <li className="text-xs text-slate-400">Upload resume to view AI-driven strengths</li>
//             )}
//           </ul>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default function Page() {
//   const router = useRouter();
//   const { isLoggedIn, isLoading: authLoading, user } = useAuth();
//   const [interviews, setInterviews] = useState<Interview[]>([]);
//   const [dataLoading, setDataLoading] = useState(true);
//   const [ShowDomainSelector, setShowDomainSelector] = useState(false);
//   const [filterDomain, setFilterDomain] = useState<string>("All");
//   const [activeTab, setActiveTab] = useState<"history" | "resume">("history");

//   const [selectedInterview, setSelectedInterview] = useState<Interview | null>(null);

//   useEffect(() => {
//     if (!authLoading && !isLoggedIn) {
//       router.push("/login");
//     }
//   }, [isLoggedIn, authLoading, router]);

//   useEffect(() => {
//     if (isLoggedIn) fetchInterviews();
//   }, [isLoggedIn]);

//   const fetchInterviews = async () => {
//     try {
//       setDataLoading(true);
//       const { data } = await axiosInstance.get("/api/interviews");
//       setInterviews(data.interviews || []);
//     } catch (error) {
//       console.error("Failed to fetch interviews:", error);
//     } finally {
//       setDataLoading(false);
//     }
//   };

//   const handleSelectDomain = (domain: string) => {
//     router.push(`/interview?domain=${encodeURIComponent(domain)}`);
//   };

//   const formatDate = (dateStr: string) => {
//     if (!dateStr) return "Recent";
//     try {
//       const d = new Date(dateStr);
//       if (isNaN(d.getTime())) return dateStr;
//       return d.toLocaleDateString("en-GB", {
//         day: "2-digit",
//         month: "short",
//         year: "numeric",
//       });
//     } catch {
//       return dateStr;
//     }
//   };

//   const formatTime = (dateStr: string) => {
//     if (!dateStr) return "";
//     try {
//       const d = new Date(dateStr);
//       if (isNaN(d.getTime())) return "";
//       return d.toLocaleTimeString("en-US", {
//         hour: "numeric",
//         minute: "2-digit",
//         hour12: true,
//       });
//     } catch {
//       return "";
//     }
//   };

//   if (authLoading) {
//     return (
//       <div className="min-h-screen bg-slate-50 flex items-center justify-center">
//         <div className="flex flex-col items-center gap-3">
//           <div className="w-10 h-10 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
//           <p className="text-sm text-slate-500">Loading…</p>
//         </div>
//       </div>
//     );
//   }
//   if (!isLoggedIn) return null;

//   const avgScore = interviews.length
//     ? Math.round(interviews.reduce((s, i) => s + i.score, 0) / interviews.length)
//     : null;
//   const totalMinutes = interviews.reduce((s, i) => s + i.duration, 0);
//   const bestScore = interviews.length ? Math.max(...interviews.map((i) => i.score)) : null;
//   const filtered = filterDomain === "All" ? interviews : interviews.filter((i) => i.topic === filterDomain);

//   return (
//     <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
//       {/* ── Navbar ── */}
//       <header className="border-b border-slate-200/80 bg-white sticky top-0 z-40 shadow-xs">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
//           <div className="flex items-center gap-8">
//             <div onClick={() => router.push("/dashboard")} className="flex items-center gap-2.5 cursor-pointer">
//               <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-sm shadow-xs">
//                 AI
//               </div>
//               <div>
//                 <span className="font-bold text-slate-900 text-sm tracking-tight block leading-none">MockInterview</span>
//                 <span className="text-[9px] text-slate-400 uppercase tracking-wider font-semibold">AI POWERED</span>
//               </div>
//             </div>

//             <nav className="hidden md:flex items-center gap-2">
//               <button
//                 onClick={() => router.push("/dashboard")}
//                 className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-600 transition-colors cursor-pointer"
//               >
//                 <span>⚡</span> Dashboard
//               </button>
//               <button
//                 onClick={() => setShowDomainSelector(true)}
//                 className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
//               >
//                 <span>🎯</span> Practice
//               </button>
//               <button
//                 onClick={() => setActiveTab("history")}
//                 className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
//               >
//                 <span>📊</span> My Sessions
//               </button>
//             </nav>
//           </div>

//           <div className="flex items-center gap-3">
//             <div className="flex items-center gap-2 bg-slate-100 border border-slate-200/60 px-3 py-1 rounded-full text-xs font-semibold text-slate-700">
//               <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">
//                 G
//               </span>
//               <span>Hi, {user?.name ? user.name.split(" ")[0] : "Girish"}</span>
//             </div>
//             <Button
//               variant="ghost"
//               size="sm"
//               onClick={() => router.push("/login")}
//               className="text-xs text-slate-500 hover:text-slate-900 font-medium cursor-pointer"
//             >
//               Logout
//             </Button>
//           </div>
//         </div>
//       </header>

//       {/* ── Main Content ── */}
//       <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 space-y-8">
//         <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//           <div>
//             <p className="text-xs text-slate-500 font-medium mb-1">
//               📦 Welcome back, {user?.name ? user.name.split(" ")[0] : "Girish"}
//             </p>
//             <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Your Dashboard</h1>
//           </div>
//           <Button
//             size="lg"
//             onClick={() => setShowDomainSelector(true)}
//             className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6 text-sm font-semibold shadow-md shadow-blue-500/20 transition-all self-start sm:self-auto cursor-pointer"
//           >
//             ⚡ New Interview
//           </Button>
//         </section>

//         {/* ── Stat Cards ── */}
//         <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
//           {[
//             { label: "Total Sessions", value: interviews.length.toString(), sub: `${interviews.length} sessions`, icon: "📋" },
//             { label: "Average Score", value: avgScore !== null ? `${avgScore}%` : "—", sub: "Keep going 💪", icon: "📊", accent: true },
//             { label: "Best Score", value: bestScore !== null ? `${bestScore}%` : "—", sub: "Personal best", icon: "🏆" },
//             { label: "Practice Time", value: `${totalMinutes}m`, sub: "Total invested", icon: "⏱" },
//           ].map((stat, i) => (
//             <Card
//               key={i}
//               className={`p-5 border ${
//                 stat.accent ? "border-blue-200 bg-blue-50/30" : "border-slate-200/80 bg-white"
//               } rounded-2xl shadow-xs hover:border-slate-300 transition-colors`}
//             >
//               <div className="flex items-start justify-between mb-4">
//                 <p className="text-xs text-slate-400 font-medium">{stat.label}</p>
//                 <span className="text-sm opacity-70">{stat.icon}</span>
//               </div>
//               <p className="text-3xl font-bold text-slate-900 mb-1">{stat.value}</p>
//               <p className="text-xs text-slate-400">{stat.sub}</p>
//             </Card>
//           ))}
//         </section>

//         {/* ── Active Tab Content ── */}
//         <section className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs">
//           <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-3 flex-wrap gap-4">
//             <div className="flex items-center gap-6">
//               <button
//                 onClick={() => setActiveTab("history")}
//                 className={`text-sm font-bold pb-2 transition-all cursor-pointer ${
//                   activeTab === "history" ? "text-blue-600 border-b-2 border-blue-600" : "text-slate-400 hover:text-slate-600"
//                 }`}
//               >
//                 Interview History
//               </button>
//               <button
//                 onClick={() => setActiveTab("resume")}
//                 className={`text-sm font-bold pb-2 transition-all cursor-pointer ${
//                   activeTab === "resume" ? "text-blue-600 border-b-2 border-blue-600" : "text-slate-400 hover:text-slate-600"
//                 }`}
//               >
//                 Resume Analysis
//               </button>
//             </div>

//             {activeTab === "history" && (
//               <div className="flex items-center gap-2">
//                 {["All", "JavaScript/Node.js"].map((dom) => (
//                   <button
//                     key={dom}
//                     onClick={() => setFilterDomain(dom)}
//                     className={`text-xs px-3 py-1 rounded-full font-medium transition-colors cursor-pointer ${
//                       filterDomain === dom ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
//                     }`}
//                   >
//                     {dom}
//                   </button>
//                 ))}
//               </div>
//             )}
//           </div>

//           {activeTab === "history" && (
//             <div>
//               {dataLoading ? (
//                 <div className="space-y-3">
//                   {[1, 2].map((i) => (
//                     <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />
//                   ))}
//                 </div>
//               ) : filtered.length === 0 ? (
//                 <div className="py-12 text-center border-2 border-dashed border-slate-200 rounded-2xl">
//                   <div className="text-4xl mb-3">📝</div>
//                   <h3 className="text-base font-bold text-slate-800 mb-1">No sessions yet</h3>
//                   <p className="text-xs text-slate-400 mb-4 max-w-xs mx-auto">
//                     Start a practice interview or upload your resume for personalised domain suggestions.
//                   </p>
//                   <div className="flex items-center justify-center gap-3">
//                     <Button
//                       onClick={() => setShowDomainSelector(true)}
//                       className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-5 text-xs font-semibold cursor-pointer"
//                     >
//                       ⚡ Start Interview
//                     </Button>
//                     <Button
//                       onClick={() => setActiveTab("resume")}
//                       variant="outline"
//                       className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-full px-5 text-xs font-semibold cursor-pointer"
//                     >
//                       📄 Analyse Resume
//                     </Button>
//                   </div>
//                 </div>
//               ) : (
//                 <div className="space-y-3">
//                   {filtered.map((interview) => (
//                     <div
//                       key={interview.id}
//                       className="p-4 border border-slate-200 rounded-xl flex items-center justify-between hover:bg-slate-50/50 transition-colors gap-4 flex-wrap"
//                     >
//                       <div className="flex items-center gap-3">
//                         <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-lg">
//                           🟨
//                         </div>
//                         <div>
//                           <p className="font-bold text-slate-900 text-sm">{interview.topic}</p>
//                           <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5 flex-wrap">
//                             <span>📅 {formatDate(interview.date)}</span>
//                             {formatTime(interview.date) && (
//                               <>
//                                 <span>•</span>
//                                 <span>⏰ {formatTime(interview.date)}</span>
//                               </>
//                             )}
//                             <span>•</span>
//                             <span>⏱️ {interview.duration} mins</span>
//                           </p>
//                         </div>
//                       </div>

//                       <div className="flex items-center gap-5">
//                         <div className="text-right flex flex-col items-end">
//                           <span className="text-xs font-bold text-slate-500 mb-1">
//                             Score <span className="text-blue-600 font-extrabold">{interview.score}%</span>
//                           </span>
//                           <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
//                             <div
//                               className="h-full bg-blue-600 rounded-full transition-all duration-500"
//                               style={{ width: `${Math.min(Math.max(interview.score, 0), 100)}%` }}
//                             />
//                           </div>
//                         </div>

//                         <div className="flex items-center gap-2">
//                           <Button
//                             variant="outline"
//                             size="sm"
//                             onClick={() => setSelectedInterview(interview)}
//                             className="rounded-full text-xs border-slate-200 bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900 cursor-pointer shadow-xs"
//                           >
//                             Details
//                           </Button>
//                           <Button
//                             size="sm"
//                             onClick={() => handleSelectDomain(interview.topic)}
//                             className="rounded-full text-xs bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
//                           >
//                             Retake
//                           </Button>
//                         </div>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               )}
//             </div>
//           )}

//           {activeTab === "resume" && <ResumePanel onDomainSelect={handleSelectDomain} />}
//         </section>
//       </div>

//       {/* ── Details Modal ── */}
//       {selectedInterview && (
//         <div
//           className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4"
//           onClick={(e) => {
//             if (e.target === e.currentTarget) setSelectedInterview(null);
//           }}
//         >
//           <Card className="w-full max-w-md p-6 border border-slate-200 bg-white shadow-2xl rounded-2xl space-y-4">
//             <div className="flex items-start justify-between">
//               <div>
//                 <h3 className="text-base font-bold text-slate-900">{selectedInterview.topic} Details</h3>
//                 <p className="text-xs text-slate-500">
//                   Completed on {formatDate(selectedInterview.date)}
//                   {formatTime(selectedInterview.date) ? ` at ${formatTime(selectedInterview.date)}` : ""}
//                 </p>
//               </div>
//               <button
//                 onClick={() => setSelectedInterview(null)}
//                 className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 text-xs transition-colors cursor-pointer"
//               >
//                 ✕
//               </button>
//             </div>

//             <div className="p-4 bg-slate-50 rounded-xl space-y-2 border border-slate-100">
//               <div className="flex justify-between text-xs">
//                 <span className="text-slate-500">Final Score:</span>
//                 <span className="font-bold text-blue-600">{selectedInterview.score}%</span>
//               </div>
//               <div className="flex justify-between text-xs">
//                 <span className="text-slate-500">Duration Taken:</span>
//                 <span className="font-bold text-slate-800">{selectedInterview.duration} mins</span>
//               </div>
//               <div className="flex justify-between text-xs">
//                 <span className="text-slate-500">Status:</span>
//                 <span className="font-bold text-green-600">Completed Successfully ✅</span>
//               </div>
//             </div>

//             <div className="flex gap-2 pt-2">
//               <Button
//                 variant="outline"
//                 onClick={() => setSelectedInterview(null)}
//                 className="flex-1 rounded-xl text-xs cursor-pointer"
//               >
//                 Close
//               </Button>
//               <Button
//                 onClick={() => {
//                   const topic = selectedInterview.topic;
//                   setSelectedInterview(null);
//                   handleSelectDomain(topic);
//                 }}
//                 className="flex-1 rounded-xl text-xs bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
//               >
//                 Retake Now ⚡
//               </Button>
//             </div>
//           </Card>
//         </div>
//       )}

//       {/* ── Domain Selector Modal ── */}
//       {ShowDomainSelector && (
//         <div
//           className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4"
//           onClick={(e) => {
//             if (e.target === e.currentTarget) setShowDomainSelector(false);
//           }}
//         >
//           <Card className="w-full max-w-lg p-6 border border-slate-200 bg-white shadow-2xl rounded-2xl">
//             <div className="flex items-start justify-between mb-5">
//               <div>
//                 <h2 className="text-lg font-bold text-slate-900">Pick a Domain</h2>
//                 <p className="text-xs text-slate-500">Choose what you want to practice today</p>
//               </div>
//               <button
//                 onClick={() => setShowDomainSelector(false)}
//                 className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 text-xs transition-colors cursor-pointer"
//               >
//                 ✕
//               </button>
//             </div>

//             <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
//               {INTERVIEW_DOMAINS.map((domain) => (
//                 <button
//                   key={domain.label}
//                   onClick={() => {
//                     setShowDomainSelector(false);
//                     handleSelectDomain(domain.label);
//                   }}
//                   className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/40 text-left transition-all group cursor-pointer"
//                 >
//                   <span className="text-xl shrink-0">{domain.icon}</span>
//                   <div className="min-w-0">
//                     <p className="text-xs font-bold text-slate-800 truncate">{domain.label}</p>
//                     <p className="text-[11px] text-slate-400 truncate">{domain.desc}</p>
//                   </div>
//                 </button>
//               ))}
//             </div>
//           </Card>
//         </div>
//       )}
//     </div>
//   );
// }
// "use client";

// import { Button } from "@/components/ui/button";
// import { Card } from "@/components/ui/card";
// import { useAuth } from "@/hooks/useAuth";
// import axiosInstance from "@/lib/axios";
// import { useRouter } from "next/navigation";
// import { useEffect, useRef, useState } from "react";

// interface Interview {
//   id: string;
//   date: string;
//   score: number;
//   duration: number;
//   topic: string;
// }

// interface ResumeAnalysis {
//   detectedDomain?: string;
//   detectedRole?: string;
//   category?: string;
//   skills: string[];
//   experienceLevel: string;
//   domainMatch: string;
//   strengths: string[];
//   recommendations?: string[];
//   atsCompatibility?: string;
//   resumeQualityScore?: string;
// }

// const INTERVIEW_DOMAINS = [
//   { label: "JavaScript/Node.js", icon: "🟨", desc: "ES6+, async, Node runtime" },
//   { label: "React", icon: "⚛️", desc: "Hooks, state, lifecycle" },
//   { label: "Python", icon: "🐍", desc: "OOP, data structures, stdlib" },
//   { label: "Data Science", icon: "📊", desc: "ML, pandas, statistics" },
//   { label: "DevOps", icon: "⚙️", desc: "CI/CD, Docker, Kubernetes" },
//   { label: "System Design", icon: "🏗️", desc: "Scalability, architecture" },
//   { label: "Database Design", icon: "🗄️", desc: "SQL, NoSQL, indexing" },
//   { label: "General", icon: "🎯", desc: "Behavioural & fundamentals" },
// ];

// function ResumePanel({ onDomainSelect }: { onDomainSelect: (d: string) => void }) {
//   const fileRef = useRef<HTMLInputElement>(null);
//   const [file, setFile] = useState<File | null>(null);
//   const [dragging, setDragging] = useState(false);
//   const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
//   const [error, setError] = useState<string | null>(null);
//   const [step, setStep] = useState<"upload" | "analyzing" | "results">("upload");
//   const [analyzingStep, setAnalyzingStep] = useState(0);

//   const analyzingSteps = [
//     "Reading resume buffer...",
//     "Extracting technical tokens...",
//     "Analyzing professional domain...",
//     "Generating dynamic AI report...",
//   ];

//   const handleFile = (f: File) => {
//     const allowed = [
//       "application/pdf",
//       "text/plain",
//       "application/msword",
//       "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
//     ];
//     if (!allowed.includes(f.type)) {
//       setError("Please upload a PDF, DOC, DOCX, or TXT file.");
//       return;
//     }
//     if (f.size > 5 * 1024 * 1024) {
//       setError("File must be under 5MB.");
//       return;
//     }
//     setFile(f);
//     setError(null);
//     setAnalysis(null);
//     setStep("upload");
//   };

//   const handleAnalyze = async () => {
//     if (!file) return;
//     setStep("analyzing");
//     setError(null);
//     let idx = 0;
//     const interval = setInterval(() => {
//       idx = (idx + 1) % analyzingSteps.length;
//       setAnalyzingStep(idx);
//     }, 1100);

//     try {
//       const formData = new FormData();
//       formData.append("resume", file);
//       const { data } = await axiosInstance.post("/api/resume/analyze", formData, {
//         headers: { "Content-Type": "multipart/form-data" },
//       });
      
//       const payload = data?.analysis || data;
//       setAnalysis(payload);
//       setStep("results");
//     } catch (error: any) {
//       setError(error?.response?.data?.message || "Failed to analyze resume");
//       setStep("upload");
//     } finally {
//       clearInterval(interval);
//     }
//   };

//   const reset = () => {
//     setFile(null);
//     setAnalysis(null);
//     setError(null);
//     setStep("upload");
//   };

//   return (
//     <div className="space-y-6">
//       {/* Upload Box Card */}
//       <div className="p-6 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-4">
//         <div className="flex items-center justify-between">
//           <div className="flex items-center gap-3">
//             <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-lg">
//               📄
//             </div>
//             <div>
//               <h3 className="text-sm font-bold text-slate-900">AI Resume Analysis</h3>
//               <p className="text-xs text-slate-400">Upload any resume · Get dynamic domain insights</p>
//             </div>
//           </div>
//           {(step === "results" || analysis) && (
//             <button
//               onClick={reset}
//               className="text-xs text-slate-500 hover:text-slate-800 border border-slate-200 px-3 py-1 rounded-full transition-colors cursor-pointer"
//             >
//               Upload new ↑
//             </button>
//           )}
//         </div>

//         {step === "upload" && !analysis && (
//           <div className="space-y-4">
//             <div
//               onDragOver={(e) => {
//                 e.preventDefault();
//                 setDragging(true);
//               }}
//               onDragLeave={() => setDragging(false)}
//               onDrop={(e) => {
//                 e.preventDefault();
//                 setDragging(false);
//                 const f = e.dataTransfer.files[0];
//                 if (f) handleFile(f);
//               }}
//               onClick={() => fileRef.current?.click()}
//               className={`relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 ${
//                 dragging
//                   ? "border-blue-500 bg-blue-50/50 scale-[1.01]"
//                   : file
//                   ? "border-blue-400 bg-blue-50/20"
//                   : "border-slate-200 hover:border-blue-400 hover:bg-slate-50/50"
//               }`}
//             >
//               <input
//                 ref={fileRef}
//                 type="file"
//                 accept=".pdf,.doc,.docx,.txt"
//                 className="hidden"
//                 onChange={(e) => {
//                   const f = e.target.files?.[0];
//                   if (f) handleFile(f);
//                 }}
//               />

//               {file ? (
//                 <div className="flex items-center justify-center gap-3">
//                   <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-2xl">
//                     📋
//                   </div>
//                   <div className="text-left">
//                     <p className="text-sm font-semibold text-slate-800 truncate max-w-50">{file.name}</p>
//                     <p className="text-xs text-slate-500 mt-0.5">
//                       {(file.size / 1024).toFixed(0)} KB · {file.type.includes("pdf") ? "PDF" : "Document"}
//                     </p>
//                   </div>
//                   <button
//                     onClick={(e) => {
//                       e.stopPropagation();
//                       reset();
//                     }}
//                     className="ml-1 w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-xs text-slate-500 shrink-0 cursor-pointer"
//                   >
//                     ✕
//                   </button>
//                 </div>
//               ) : (
//                 <div className="space-y-2">
//                   <div className="text-4xl mb-3">☁️</div>
//                   <p className="text-sm font-semibold text-slate-800">Drop your resume here</p>
//                   <p className="text-xs text-slate-400">or click to browse · PDF, DOC, DOCX, TXT · Max 5 MB</p>
//                 </div>
//               )}
//             </div>

//             {error && (
//               <p className="text-xs text-red-600 bg-red-50 border border-red-200 px-3 py-2.5 rounded-xl">⚠️ {error}</p>
//             )}

//             <Button
//               onClick={handleAnalyze}
//               disabled={!file}
//               className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold py-5 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm transition-all cursor-pointer"
//             >
//               🤖 Analyse Resume with AI
//             </Button>
//           </div>
//         )}

//         {step === "analyzing" && (
//           <div className="py-12 flex flex-col items-center gap-6">
//             <div className="relative w-16 h-16">
//               <div className="absolute inset-0 rounded-full border-4 border-blue-100" />
//               <div className="absolute inset-0 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
//               <div className="absolute inset-0 flex items-center justify-center text-2xl">🤖</div>
//             </div>
//             <div className="text-center space-y-1.5">
//               <p className="text-sm font-bold text-slate-800">AI is reading your resume...</p>
//               <p className="text-xs text-slate-400 transition-all duration-300">{analyzingSteps[analyzingStep]}</p>
//             </div>
//           </div>
//         )}

//         {analysis && step === "results" && (
//           <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 flex items-center justify-between">
//             <div className="flex items-center gap-2">
//               <span className="text-blue-600 font-bold">✨</span>
//               <p className="text-xs font-bold text-blue-900">
//                 Successfully analyzed: <span className="text-blue-700">{analysis.detectedDomain || "Custom Profile"}</span>
//               </p>
//             </div>
//             <span className="text-[10px] bg-blue-600 text-white px-2.5 py-1 rounded-full font-bold">
//               Score: {analysis.resumeQualityScore || "90%"}
//             </span>
//           </div>
//         )}
//       </div>

//       {/* ── 4 Dynamic Feature Grid Cards ── */}
//       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//         {/* Card 1: Skills Detection */}
//         <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
//           <div className="flex items-center gap-2.5">
//             <span className="text-lg">🔍</span>
//             <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Skills Detection</h4>
//           </div>
//           <p className="text-xs text-slate-400">Frameworks, languages, tools</p>
//           <div className="flex flex-wrap gap-1.5 pt-2">
//             {analysis?.skills && analysis.skills.length > 0 ? (
//               analysis.skills.map((skill, i) => (
//                 <span key={i} className="text-[11px] bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full font-medium">
//                   {skill}
//                 </span>
//               ))
//             ) : (
//               <span className="text-xs text-slate-400">Upload resume to extract dynamic skills</span>
//             )}
//           </div>
//         </div>

//         {/* Card 2: Experience Level */}
//         <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
//           <div className="flex items-center gap-2.5">
//             <span className="text-lg">📈</span>
//             <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Experience Level</h4>
//           </div>
//           <p className="text-xs text-slate-400">Junior / Mid / Senior</p>
//           <div className="pt-2">
//             <span className="text-xs bg-blue-50 text-blue-600 border border-blue-100 font-bold px-3 py-1 rounded-full">
//               {analysis?.experienceLevel || "Awaiting upload..."}
//             </span>
//           </div>
//         </div>

//         {/* Card 3: Domain Matching */}
//         <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
//           <div className="flex items-center gap-2.5">
//             <span className="text-lg">🎯</span>
//             <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Domain Matching</h4>
//           </div>
//           <p className="text-xs text-slate-400">Best-fit interview areas</p>
//           <div className="space-y-2 pt-2">
//             <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl">
//               <span className="text-xs font-bold text-slate-800">
//                 {analysis?.domainMatch || analysis?.detectedDomain || "Awaiting resume analysis"}
//               </span>
//               <Button
//                 size="sm"
//                 onClick={() => onDomainSelect(analysis?.domainMatch || analysis?.detectedDomain || "General")}
//                 className="text-[10px] h-6 px-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full cursor-pointer"
//               >
//                 Practice ⚡
//               </Button>
//             </div>
//           </div>
//         </div>

//         {/* Card 4: Strength Analysis */}
//         <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
//           <div className="flex items-center gap-2.5">
//             <span className="text-lg">💪</span>
//             <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Strength Analysis</h4>
//           </div>
//           <p className="text-xs text-slate-400">Your competitive edge</p>
//           <ul className="space-y-1.5 pt-1">
//             {analysis?.strengths && analysis.strengths.length > 0 ? (
//               analysis.strengths.map((str, i) => (
//                 <li key={i} className="text-xs text-slate-600 flex items-start gap-1.5">
//                   <span className="text-green-500 font-bold">✓</span> {str}
//                 </li>
//               ))
//             ) : (
//               <li className="text-xs text-slate-400">Upload resume to view AI-driven strengths</li>
//             )}
//           </ul>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default function Page() {
//   const router = useRouter();
//   const { isLoggedIn, isLoading: authLoading, user } = useAuth();
//   const [interviews, setInterviews] = useState<Interview[]>([]);
//   const [dataLoading, setDataLoading] = useState(true);
//   const [ShowDomainSelector, setShowDomainSelector] = useState(false);
//   const [filterDomain, setFilterDomain] = useState<string>("All");
//   const [activeTab, setActiveTab] = useState<"history" | "resume">("history");
//   const [selectedInterview, setSelectedInterview] = useState<Interview | null>(null);

//   useEffect(() => {
//     if (!authLoading && !isLoggedIn) {
//       router.push("/login");
//     }
//   }, [isLoggedIn, authLoading, router]);

//   useEffect(() => {
//     if (isLoggedIn) fetchInterviews();
//   }, [isLoggedIn]);

//   const fetchInterviews = async () => {
//     try {
//       setDataLoading(true);
//       const { data } = await axiosInstance.get("/api/interviews");
//       setInterviews(data.interviews || []);
//     } catch (error) {
//       console.error("Failed to fetch interviews:", error);
//     } finally {
//       setDataLoading(false);
//     }
//   };

//   const handleSelectDomain = (domain: string) => {
//     router.push(`/interview?domain=${encodeURIComponent(domain)}`);
//   };

//   const formatDate = (dateStr: string) => {
//     if (!dateStr) return "Recent";
//     try {
//       const d = new Date(dateStr);
//       if (isNaN(d.getTime())) return dateStr;
//       return d.toLocaleDateString("en-GB", {
//         day: "2-digit",
//         month: "short",
//         year: "numeric",
//       });
//     } catch {
//       return dateStr;
//     }
//   };

//   const formatTime = (dateStr: string) => {
//     if (!dateStr) return "";
//     try {
//       const d = new Date(dateStr);
//       if (isNaN(d.getTime())) return "";
//       return d.toLocaleTimeString("en-US", {
//         hour: "numeric",
//         minute: "2-digit",
//         hour12: true,
//       });
//     } catch {
//       return "";
//     }
//   };

//   if (authLoading) {
//     return (
//       <div className="min-h-screen bg-slate-50 flex items-center justify-center">
//         <div className="flex flex-col items-center gap-3">
//           <div className="w-10 h-10 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
//           <p className="text-sm text-slate-500">Loading…</p>
//         </div>
//       </div>
//     );
//   }
//   if (!isLoggedIn) return null;

//   const avgScore = interviews.length
//     ? Math.round(interviews.reduce((s, i) => s + i.score, 0) / interviews.length)
//     : null;
//   const totalMinutes = interviews.reduce((s, i) => s + i.duration, 0);
//   const bestScore = interviews.length ? Math.max(...interviews.map((i) => i.score)) : null;
//   const filtered = filterDomain === "All" ? interviews : interviews.filter((i) => i.topic === filterDomain);

//   return (
//     <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
//       {/* ── Navbar ── */}
//       <header className="border-b border-slate-200/80 bg-white sticky top-0 z-40 shadow-xs">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
//           <div className="flex items-center gap-8">
//             <div onClick={() => router.push("/dashboard")} className="flex items-center gap-2.5 cursor-pointer">
//               <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-sm shadow-xs">
//                 AI
//               </div>
//               <div>
//                 <span className="font-bold text-slate-900 text-sm tracking-tight block leading-none">MockInterview</span>
//                 <span className="text-[9px] text-slate-400 uppercase tracking-wider font-semibold">AI POWERED</span>
//               </div>
//             </div>

//             <nav className="hidden md:flex items-center gap-2">
//               <button
//                 onClick={() => router.push("/dashboard")}
//                 className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-600 transition-colors cursor-pointer"
//               >
//                 <span>⚡</span> Dashboard
//               </button>
//               <button
//                 onClick={() => setShowDomainSelector(true)}
//                 className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
//               >
//                 <span>🎯</span> Practice
//               </button>
//               <button
//                 onClick={() => setActiveTab("history")}
//                 className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
//               >
//                 <span>📊</span> My Sessions
//               </button>
//             </nav>
//           </div>

//           <div className="flex items-center gap-3">
//             <div className="flex items-center gap-2 bg-slate-100 border border-slate-200/60 px-3 py-1 rounded-full text-xs font-semibold text-slate-700">
//               <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">
//                 G
//               </span>
//               <span>Hi, {user?.name ? user.name.split(" ")[0] : "Girish"}</span>
//             </div>
//             <Button
//               variant="ghost"
//               size="sm"
//               onClick={() => router.push("/login")}
//               className="text-xs text-slate-500 hover:text-slate-900 font-medium cursor-pointer"
//             >
//               Logout
//             </Button>
//           </div>
//         </div>
//       </header>

//       {/* ── Main Content ── */}
//       <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 space-y-8">
//         <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//           <div>
//             <p className="text-xs text-slate-500 font-medium mb-1">
//               📦 Welcome back, {user?.name ? user.name.split(" ")[0] : "Girish"}
//             </p>
//             <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Your Dashboard</h1>
//           </div>
//           <Button
//             size="lg"
//             onClick={() => setShowDomainSelector(true)}
//             className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6 text-sm font-semibold shadow-md shadow-blue-500/20 transition-all self-start sm:self-auto cursor-pointer"
//           >
//             ⚡ New Interview
//           </Button>
//         </section>

//         {/* ── Stat Cards ── */}
//         <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
//           {[
//             { label: "Total Sessions", value: interviews.length.toString(), sub: `${interviews.length} sessions`, icon: "📋" },
//             { label: "Average Score", value: avgScore !== null ? `${avgScore}%` : "—", sub: "Keep going 💪", icon: "📊", accent: true },
//             { label: "Best Score", value: bestScore !== null ? `${bestScore}%` : "—", sub: "Personal best", icon: "🏆" },
//             { label: "Practice Time", value: `${totalMinutes}m`, sub: "Total invested", icon: "⏱" },
//           ].map((stat, i) => (
//             <Card
//               key={i}
//               className={`p-5 border ${
//                 stat.accent ? "border-blue-200 bg-blue-50/30" : "border-slate-200/80 bg-white"
//               } rounded-2xl shadow-xs hover:border-slate-300 transition-colors`}
//             >
//               <div className="flex items-start justify-between mb-4">
//                 <p className="text-xs text-slate-400 font-medium">{stat.label}</p>
//                 <span className="text-sm opacity-70">{stat.icon}</span>
//               </div>
//               <p className="text-3xl font-bold text-slate-900 mb-1">{stat.value}</p>
//               <p className="text-xs text-slate-400">{stat.sub}</p>
//             </Card>
//           ))}
//         </section>

//         {/* ── Active Tab Content ── */}
//         <section className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs">
//           <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-3 flex-wrap gap-4">
//             <div className="flex items-center gap-6">
//               <button
//                 onClick={() => setActiveTab("history")}
//                 className={`text-sm font-bold pb-2 transition-all cursor-pointer ${
//                   activeTab === "history" ? "text-blue-600 border-b-2 border-blue-600" : "text-slate-400 hover:text-slate-600"
//                 }`}
//               >
//                 Interview History
//               </button>
//               <button
//                 onClick={() => setActiveTab("resume")}
//                 className={`text-sm font-bold pb-2 transition-all cursor-pointer ${
//                   activeTab === "resume" ? "text-blue-600 border-b-2 border-blue-600" : "text-slate-400 hover:text-slate-600"
//                 }`}
//               >
//                 Resume Analysis
//               </button>
//             </div>

//             {activeTab === "history" && (
//               <div className="flex items-center gap-2">
//                 {["All", "JavaScript/Node.js"].map((dom) => (
//                   <button
//                     key={dom}
//                     onClick={() => setFilterDomain(dom)}
//                     className={`text-xs px-3 py-1 rounded-full font-medium transition-colors cursor-pointer ${
//                       filterDomain === dom ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
//                     }`}
//                   >
//                     {dom}
//                   </button>
//                 ))}
//               </div>
//             )}
//           </div>

//           {activeTab === "history" && (
//             <div>
//               {dataLoading ? (
//                 <div className="space-y-3">
//                   {[1, 2].map((i) => (
//                     <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />
//                   ))}
//                 </div>
//               ) : filtered.length === 0 ? (
//                 <div className="py-12 text-center border-2 border-dashed border-slate-200 rounded-2xl">
//                   <div className="text-4xl mb-3">📝</div>
//                   <h3 className="text-base font-bold text-slate-800 mb-1">No sessions yet</h3>
//                   <p className="text-xs text-slate-400 mb-4 max-w-xs mx-auto">
//                     Start a practice interview or upload your resume for personalised domain suggestions.
//                   </p>
//                   <div className="flex items-center justify-center gap-3">
//                     <Button
//                       onClick={() => setShowDomainSelector(true)}
//                       className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-5 text-xs font-semibold cursor-pointer"
//                     >
//                       ⚡ Start Interview
//                     </Button>
//                     <Button
//                       onClick={() => setActiveTab("resume")}
//                       variant="outline"
//                       className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-full px-5 text-xs font-semibold cursor-pointer"
//                     >
//                       📄 Analyse Resume
//                     </Button>
//                   </div>
//                 </div>
//               ) : (
//                 <div className="space-y-3">
//                   {filtered.map((interview) => (
//                     <div
//                       key={interview.id}
//                       className="p-4 border border-slate-200 rounded-xl flex items-center justify-between hover:bg-slate-50/50 transition-colors gap-4 flex-wrap"
//                     >
//                       <div className="flex items-center gap-3">
//                         <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-lg">
//                           🟨
//                         </div>
//                         <div>
//                           <p className="font-bold text-slate-900 text-sm">{interview.topic}</p>
//                           <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5 flex-wrap">
//                             <span>📅 {formatDate(interview.date)}</span>
//                             {formatTime(interview.date) && (
//                               <>
//                                 <span>•</span>
//                                 <span>⏰ {formatTime(interview.date)}</span>
//                               </>
//                             )}
//                             <span>•</span>
//                             <span>⏱️ {interview.duration} mins</span>
//                           </p>
//                         </div>
//                       </div>

//                       <div className="flex items-center gap-5">
//                         <div className="text-right flex flex-col items-end">
//                           <span className="text-xs font-bold text-slate-500 mb-1">
//                             Score <span className="text-blue-600 font-extrabold">{interview.score}%</span>
//                           </span>
//                           <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
//                             <div
//                               className="h-full bg-blue-600 rounded-full transition-all duration-500"
//                               style={{ width: `${Math.min(Math.max(interview.score, 0), 100)}%` }}
//                             />
//                           </div>
//                         </div>

//                         <div className="flex items-center gap-2">
//                           <Button
//                             variant="outline"
//                             size="sm"
//                             onClick={() => setSelectedInterview(interview)}
//                             className="rounded-full text-xs border-slate-200 bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900 cursor-pointer shadow-xs"
//                           >
//                             Details
//                           </Button>
//                           <Button
//                             size="sm"
//                             onClick={() => handleSelectDomain(interview.topic)}
//                             className="rounded-full text-xs bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
//                           >
//                             Retake
//                           </Button>
//                         </div>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               )}
//             </div>
//           )}

//           {activeTab === "resume" && <ResumePanel onDomainSelect={handleSelectDomain} />}
//         </section>
//       </div>
//     </div>
//   );
// }



"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import axiosInstance from "@/lib/axios";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

interface Interview {
  id: string;
  date: string;
  score: number;
  duration: number;
  topic: string;
}

interface ResumeAnalysis {
  detectedDomain?: string;
  detectedRole?: string;
  category?: string;
  skills: string[];
  experienceLevel: string;
  domainMatch: string;
  strengths: string[];
  recommendations?: string[];
  atsCompatibility?: string;
  resumeQualityScore?: string;
}

const INTERVIEW_DOMAINS = [
  { label: "JavaScript/Node.js", icon: "🟨", desc: "ES6+, async, Node runtime" },
  { label: "React", icon: "⚛️", desc: "Hooks, state, lifecycle" },
  { label: "Python", icon: "🐍", desc: "OOP, data structures, stdlib" },
  { label: "Data Science", icon: "📊", desc: "ML, pandas, statistics" },
  { label: "DevOps", icon: "⚙️", desc: "CI/CD, Docker, Kubernetes" },
  { label: "System Design", icon: "🏗️", desc: "Scalability, architecture" },
  { label: "Database Design", icon: "🗄️", desc: "SQL, NoSQL, indexing" },
  { label: "General", icon: "🎯", desc: "Behavioural & fundamentals" },
];

function ResumePanel({ onDomainSelect }: { onDomainSelect: (d: string) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<"upload" | "analyzing" | "results">("upload");
  const [analyzingStep, setAnalyzingStep] = useState(0);

  const analyzingSteps = [
    "Reading resume buffer...",
    "Extracting technical tokens...",
    "Analyzing professional domain...",
    "Generating dynamic AI report...",
  ];

  const handleFile = (f: File) => {
    const allowed = [
      "application/pdf",
      "text/plain",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!allowed.includes(f.type)) {
      setError("Please upload a PDF, DOC, DOCX, or TXT file.");
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      setError("File must be under 5MB.");
      return;
    }
    setFile(f);
    setError(null);
    setAnalysis(null);
    setStep("upload");
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setStep("analyzing");
    setError(null);
    let idx = 0;
    const interval = setInterval(() => {
      idx = (idx + 1) % analyzingSteps.length;
      setAnalyzingStep(idx);
    }, 1100);

    try {
      const formData = new FormData();
      formData.append("resume", file);
      const { data } = await axiosInstance.post("/api/resume/analyze", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      
      const payload = data?.analysis || data;
      setAnalysis(payload);
      setStep("results");
    } catch (error: any) {
      setError(error?.response?.data?.message || "Failed to analyze resume");
      setStep("upload");
    } finally {
      clearInterval(interval);
    }
  };

  const reset = () => {
    setFile(null);
    setAnalysis(null);
    setError(null);
    setStep("upload");
  };

  return (
    <div className="space-y-6">
      {/* Upload Box Card */}
      <div className="p-6 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-lg">
              📄
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">AI Resume Analysis</h3>
              <p className="text-xs text-slate-400">Upload any resume · Get dynamic domain insights</p>
            </div>
          </div>
          {(step === "results" || analysis) && (
            <button
              onClick={reset}
              className="text-xs text-slate-500 hover:text-slate-800 border border-slate-200 px-3 py-1 rounded-full transition-colors cursor-pointer"
            >
              Upload new ↑
            </button>
          )}
        </div>

        {step === "upload" && !analysis && (
          <div className="space-y-4">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                const f = e.dataTransfer.files[0];
                if (f) handleFile(f);
              }}
              onClick={() => fileRef.current?.click()}
              className={`relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 ${
                dragging
                  ? "border-blue-500 bg-blue-50/50 scale-[1.01]"
                  : file
                  ? "border-blue-400 bg-blue-50/20"
                  : "border-slate-200 hover:border-blue-400 hover:bg-slate-50/50"
              }`}
            >
              <input
                ref={fileRef}
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFile(f);
                }}
              />

              {file ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-2xl">
                    📋
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-semibold text-slate-800 truncate max-w-50">{file.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {(file.size / 1024).toFixed(0)} KB · {file.type.includes("pdf") ? "PDF" : "Document"}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      reset();
                    }}
                    className="ml-1 w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-xs text-slate-500 shrink-0 cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="text-4xl mb-3">☁️</div>
                  <p className="text-sm font-semibold text-slate-800">Drop your resume here</p>
                  <p className="text-xs text-slate-400">or click to browse · PDF, DOC, DOCX, TXT · Max 5 MB</p>
                </div>
              )}
            </div>

            {error && (
              <p className="text-xs text-red-600 bg-red-50 border border-red-200 px-3 py-2.5 rounded-xl">⚠️ {error}</p>
            )}

            <Button
              onClick={handleAnalyze}
              disabled={!file}
              className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold py-5 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm transition-all cursor-pointer"
            >
              🤖 Analyse Resume with AI
            </Button>
          </div>
        )}

        {step === "analyzing" && (
          <div className="py-12 flex flex-col items-center gap-6">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 rounded-full border-4 border-blue-100" />
              <div className="absolute inset-0 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center text-2xl">🤖</div>
            </div>
            <div className="text-center space-y-1.5">
              <p className="text-sm font-bold text-slate-800">AI is reading your resume...</p>
              <p className="text-xs text-slate-400 transition-all duration-300">{analyzingSteps[analyzingStep]}</p>
            </div>
          </div>
        )}

        {analysis && step === "results" && (
          <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-blue-600 font-bold">✨</span>
              <p className="text-xs font-bold text-blue-900">
                Successfully analyzed: <span className="text-blue-700">{analysis.detectedDomain || "Custom Profile"}</span>
              </p>
            </div>
            <span className="text-[10px] bg-blue-600 text-white px-2.5 py-1 rounded-full font-bold">
              Score: {analysis.resumeQualityScore || "90%"}
            </span>
          </div>
        )}
      </div>

      {/* ── 4 Dynamic Feature Grid Cards ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card 1: Skills Detection */}
        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
          <div className="flex items-center gap-2.5">
            <span className="text-lg">🔍</span>
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Skills Detection</h4>
          </div>
          <p className="text-xs text-slate-400">Frameworks, languages, tools</p>
          <div className="flex flex-wrap gap-1.5 pt-2">
            {analysis?.skills && analysis.skills.length > 0 ? (
              analysis.skills.map((skill, i) => (
                <span key={i} className="text-[11px] bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full font-medium">
                  {skill}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-400">Upload resume to extract dynamic skills</span>
            )}
          </div>
        </div>

        {/* Card 2: Experience Level */}
        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
          <div className="flex items-center gap-2.5">
            <span className="text-lg">📈</span>
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Experience Level</h4>
          </div>
          <p className="text-xs text-slate-400">Junior / Mid / Senior</p>
          <div className="pt-2">
            <span className="text-xs bg-blue-50 text-blue-600 border border-blue-100 font-bold px-3 py-1 rounded-full">
              {analysis?.experienceLevel || "Awaiting upload..."}
            </span>
          </div>
        </div>

        {/* Card 3: Domain Matching */}
        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
          <div className="flex items-center gap-2.5">
            <span className="text-lg">🎯</span>
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Domain Matching</h4>
          </div>
          <p className="text-xs text-slate-400">Best-fit interview areas</p>
          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl">
              <span className="text-xs font-bold text-slate-800">
                {analysis?.domainMatch || analysis?.detectedDomain || "Awaiting resume analysis"}
              </span>
              <Button
                size="sm"
                onClick={() => onDomainSelect(analysis?.domainMatch || analysis?.detectedDomain || "General")}
                className="text-[10px] h-6 px-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full cursor-pointer"
              >
                Practice ⚡
              </Button>
            </div>
          </div>
        </div>

        {/* Card 4: Strength Analysis */}
        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-2">
          <div className="flex items-center gap-2.5">
            <span className="text-lg">💪</span>
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Strength Analysis</h4>
          </div>
          <p className="text-xs text-slate-400">Your competitive edge</p>
          <ul className="space-y-1.5 pt-1">
            {analysis?.strengths && analysis.strengths.length > 0 ? (
              analysis.strengths.map((str, i) => (
                <li key={i} className="text-xs text-slate-600 flex items-start gap-1.5">
                  <span className="text-green-500 font-bold">✓</span> {str}
                </li>
              ))
            ) : (
              <li className="text-xs text-slate-400">Upload resume to view AI-driven strengths</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  const router = useRouter();
  const { isLoggedIn, isLoading: authLoading, user } = useAuth();
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [showDomainSelector, setShowDomainSelector] = useState(false);
  const [filterDomain, setFilterDomain] = useState<string>("All");
  const [activeTab, setActiveTab] = useState<"history" | "resume">("history");
  const [selectedInterview, setSelectedInterview] = useState<Interview | null>(null);

  useEffect(() => {
    if (!authLoading && !isLoggedIn) {
      router.push("/login");
    }
  }, [isLoggedIn, authLoading, router]);

  useEffect(() => {
    if (isLoggedIn) fetchInterviews();
  }, [isLoggedIn]);

  const fetchInterviews = async () => {
    try {
      setDataLoading(true);
      const { data } = await axiosInstance.get("/api/interviews");
      setInterviews(data.interviews || []);
    } catch (error) {
      console.error("Failed to fetch interviews:", error);
    } finally {
      setDataLoading(false);
    }
  };

  const handleSelectDomain = (domain: string) => {
    setShowDomainSelector(false);
    router.push(`/interview?domain=${encodeURIComponent(domain)}`);
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "Recent";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const formatTime = (dateStr: string) => {
    if (!dateStr) return "";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return "";
      return d.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
    } catch {
      return "";
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
          <p className="text-sm text-slate-500">Loading…</p>
        </div>
      </div>
    );
  }
  if (!isLoggedIn) return null;

  const avgScore = interviews.length
    ? Math.round(interviews.reduce((s, i) => s + i.score, 0) / interviews.length)
    : null;
  const totalMinutes = interviews.reduce((s, i) => s + i.duration, 0);
  const bestScore = interviews.length ? Math.max(...interviews.map((i) => i.score)) : null;
  const filtered = filterDomain === "All" ? interviews : interviews.filter((i) => i.topic === filterDomain);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* ── Navbar ── */}
      <header className="border-b border-slate-200/80 bg-white sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div onClick={() => router.push("/dashboard")} className="flex items-center gap-2.5 cursor-pointer">
              <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-sm shadow-xs">
                AI
              </div>
              <div>
                <span className="font-bold text-slate-900 text-sm tracking-tight block leading-none">MockInterview</span>
                <span className="text-[9px] text-slate-400 uppercase tracking-wider font-semibold">AI POWERED</span>
              </div>
            </div>

            <nav className="hidden md:flex items-center gap-2">
              <button
                onClick={() => router.push("/dashboard")}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-600 transition-colors cursor-pointer"
              >
                <span>⚡</span> Dashboard
              </button>
              <button
                onClick={() => setShowDomainSelector(true)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <span>🎯</span> Practice
              </button>
              <button
                onClick={() => setActiveTab("history")}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <span>📊</span> My Sessions
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-slate-100 border border-slate-200/60 px-3 py-1 rounded-full text-xs font-semibold text-slate-700">
              <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">
                G
              </span>
              <span>Hi, {user?.name ? user.name.split(" ")[0] : "Girish"}</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/login")}
              className="text-xs text-slate-500 hover:text-slate-900 font-medium cursor-pointer"
            >
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* ── Main Content ── */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 space-y-8">
        <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">
              📦 Welcome back, {user?.name ? user.name.split(" ")[0] : "Girish"}
            </p>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Your Dashboard</h1>
          </div>
          <Button
            size="lg"
            onClick={() => setShowDomainSelector(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6 text-sm font-semibold shadow-md shadow-blue-500/20 transition-all self-start sm:self-auto cursor-pointer"
          >
            ⚡ New Interview
          </Button>
        </section>

        {/* ── Stat Cards ── */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Sessions", value: interviews.length.toString(), sub: `${interviews.length} sessions`, icon: "📋" },
            { label: "Average Score", value: avgScore !== null ? `${avgScore}%` : "—", sub: "Keep going 💪", icon: "📊", accent: true },
            { label: "Best Score", value: bestScore !== null ? `${bestScore}%` : "—", sub: "Personal best", icon: "🏆" },
            { label: "Practice Time", value: `${totalMinutes}m`, sub: "Total invested", icon: "⏱" },
          ].map((stat, i) => (
            <Card
              key={i}
              className={`p-5 border ${
                stat.accent ? "border-blue-200 bg-blue-50/30" : "border-slate-200/80 bg-white"
              } rounded-2xl shadow-xs hover:border-slate-300 transition-colors`}
            >
              <div className="flex items-start justify-between mb-4">
                <p className="text-xs text-slate-400 font-medium">{stat.label}</p>
                <span className="text-sm opacity-70">{stat.icon}</span>
              </div>
              <p className="text-3xl font-bold text-slate-900 mb-1">{stat.value}</p>
              <p className="text-xs text-slate-400">{stat.sub}</p>
            </Card>
          ))}
        </section>

        {/* ── Active Tab Content ── */}
        <section className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-3 flex-wrap gap-4">
            <div className="flex items-center gap-6">
              <button
                onClick={() => setActiveTab("history")}
                className={`text-sm font-bold pb-2 transition-all cursor-pointer ${
                  activeTab === "history" ? "text-blue-600 border-b-2 border-blue-600" : "text-slate-400 hover:text-slate-600"
                }`}
              >
                Interview History
              </button>
              <button
                onClick={() => setActiveTab("resume")}
                className={`text-sm font-bold pb-2 transition-all cursor-pointer ${
                  activeTab === "resume" ? "text-blue-600 border-b-2 border-blue-600" : "text-slate-400 hover:text-slate-600"
                }`}
              >
                Resume Analysis
              </button>
            </div>

            {activeTab === "history" && (
              <div className="flex items-center gap-2">
                {["All", "JavaScript/Node.js"].map((dom) => (
                  <button
                    key={dom}
                    onClick={() => setFilterDomain(dom)}
                    className={`text-xs px-3 py-1 rounded-full font-medium transition-colors cursor-pointer ${
                      filterDomain === dom ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {dom}
                  </button>
                ))}
              </div>
            )}
          </div>

          {activeTab === "history" && (
            <div>
              {dataLoading ? (
                <div className="space-y-3">
                  {[1, 2].map((i) => (
                    <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />
                  ))}
                </div>
              ) : filtered.length === 0 ? (
                <div className="py-12 text-center border-2 border-dashed border-slate-200 rounded-2xl">
                  <div className="text-4xl mb-3">📝</div>
                  <h3 className="text-base font-bold text-slate-800 mb-1">No sessions yet</h3>
                  <p className="text-xs text-slate-400 mb-4 max-w-xs mx-auto">
                    Start a practice interview or upload your resume for personalised domain suggestions.
                  </p>
                  <div className="flex items-center justify-center gap-3">
                    <Button
                      onClick={() => setShowDomainSelector(true)}
                      className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-5 text-xs font-semibold cursor-pointer"
                    >
                      ⚡ Start Interview
                    </Button>
                    <Button
                      onClick={() => setActiveTab("resume")}
                      variant="outline"
                      className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-full px-5 text-xs font-semibold cursor-pointer"
                    >
                      📄 Analyse Resume
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {filtered.map((interview) => (
                    <div
                      key={interview.id}
                      className="p-4 border border-slate-200 rounded-xl flex items-center justify-between hover:bg-slate-50/50 transition-colors gap-4 flex-wrap"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-lg">
                          🟨
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-sm">{interview.topic}</p>
                          <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5 flex-wrap">
                            <span>📅 {formatDate(interview.date)}</span>
                            {formatTime(interview.date) && (
                              <>
                                <span>•</span>
                                <span>⏰ {formatTime(interview.date)}</span>
                              </>
                            )}
                            <span>•</span>
                            <span>⏱️ {interview.duration} mins</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-5">
                        <div className="text-right flex flex-col items-end">
                          <span className="text-xs font-bold text-slate-500 mb-1">
                            Score <span className="text-blue-600 font-extrabold">{interview.score}%</span>
                          </span>
                          <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-600 rounded-full transition-all duration-500"
                              style={{ width: `${Math.min(Math.max(interview.score, 0), 100)}%` }}
                            />
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedInterview(interview)}
                            className="rounded-full text-xs border-slate-200 bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900 cursor-pointer shadow-xs"
                          >
                            Details
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleSelectDomain(interview.topic)}
                            className="rounded-full text-xs bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
                          >
                            Retake
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "resume" && <ResumePanel onDomainSelect={handleSelectDomain} />}
        </section>
      </div>

      {/* ── Domain Selector Modal ── */}
      {showDomainSelector && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-xl border border-slate-200 space-y-6 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">Select Interview Domain</h3>
                <p className="text-xs text-slate-400">Choose a specialized technical domain for your AI mock interview</p>
              </div>
              <button
                onClick={() => setShowDomainSelector(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-1">
              {INTERVIEW_DOMAINS.map((dom, i) => (
                <div
                  key={i}
                  onClick={() => handleSelectDomain(dom.label)}
                  className="p-4 border border-slate-200/80 rounded-xl hover:border-blue-500 hover:bg-blue-50/20 transition-all cursor-pointer flex items-start gap-3 group"
                >
                  <span className="text-2xl p-2 bg-slate-50 rounded-lg group-hover:bg-blue-100/50 transition-colors">
                    {dom.icon}
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                      {dom.label}
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{dom.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <Button
                variant="outline"
                onClick={() => setShowDomainSelector(false)}
                className="rounded-full text-xs text-slate-600 border-slate-200 cursor-pointer px-5"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}