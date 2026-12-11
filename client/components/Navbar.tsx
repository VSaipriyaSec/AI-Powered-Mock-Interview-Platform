import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Navbar() {
  return (
    <header className="w-full bg-white border-b border-slate-200 py-3.5 px-6 md:px-12 flex items-center justify-between shadow-xs z-50 relative">
      {/* Brand Logo & Name */}
      <Link href="/" className="flex items-center gap-3">
        <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-md">
          <span className="text-white font-bold text-xs">AI</span>
        </div>
        <div className="flex flex-col">
          <span className="font-bold text-blue-600 text-base leading-tight tracking-tight">
            MockInterview
          </span>
          <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider leading-none">
            AI POWERED
          </span>
        </div>
      </Link>

      {/* Navigation Links */}
      <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
        <Link href="#features" className="flex items-center gap-1.5 text-slate-600 hover:text-blue-600 transition-colors">
          <span className="text-amber-500">✨</span> Features
        </Link>
        <Link href="#how-it-works" className="flex items-center gap-1.5 text-slate-600 hover:text-blue-600 transition-colors">
          <span className="text-blue-500">🔍</span> How It Works
        </Link>
        <Link href="#domains" className="flex items-center gap-1.5 text-slate-600 hover:text-blue-600 transition-colors">
          <span className="text-emerald-500">🧩</span> Domains
        </Link>
      </nav>

      {/* Action Buttons */}
      <div className="flex items-center gap-5">
        <Link
          href="/login"
          className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
        >
          Login
        </Link>
        <Link href="/register">
          <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-5 py-2 text-xs font-semibold shadow-md transition-all">
            Get Started →
          </Button>
        </Link>
      </div>
    </header>
  );
}