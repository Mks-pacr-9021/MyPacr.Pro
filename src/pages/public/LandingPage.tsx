import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  GraduationCap,
  Users,
  UserCheck,
  ShieldCheck,
  Award,
  Sparkles,
  BookOpen,
  Calendar,
  CheckSquare,
  FileSpreadsheet,
  Briefcase,
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  Cpu,
  Layers,
  Search,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { quickDemoLogin } = useAuth();
  const navigate = useNavigate();
  const [certSearchId, setCertSearchId] = React.useState('');

  const handleQuickDemo = (role: 'ADMIN' | 'STAFF' | 'STUDENT') => {
    quickDemoLogin(role);
    if (role === 'ADMIN') navigate('/admin');
    else if (role === 'STAFF') navigate('/staff');
    else if (role === 'STUDENT') navigate('/student');
  };

  const handleVerifySearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (certSearchId.trim()) {
      navigate(`/verify/certificate/${encodeURIComponent(certSearchId.trim())}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-[#fafafa] flex flex-col font-sans selection:bg-emerald-500 selection:text-black">
      {/* Top Banner */}
      <div className="bg-emerald-500/10 border-b border-emerald-500/20 px-4 py-2 text-center text-xs font-semibold text-emerald-400">
        ✨ Campus360 Enterprise ERP • Autonomous College Edition with Supabase & Server-Side Gemini AI
      </div>

      {/* Navigation */}
      <header className="border-b border-[#27272a] bg-[#09090b]/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <GraduationCap className="w-6 h-6 text-zinc-950" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-white flex items-center gap-2 font-serif italic">
                Campus360
                <span className="text-[10px] uppercase font-sans font-bold not-italic tracking-widest px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  ERP Platform
                </span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/verify/certificate/C360-BON-2024-88421"
              className="hidden md:inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Verify Certificate
            </Link>
            <Link
              to="/login"
              className="px-4 py-2 rounded-xl text-xs font-bold text-zinc-950 bg-emerald-500 hover:bg-emerald-400 shadow-md shadow-emerald-500/20 transition flex items-center gap-1.5"
            >
              Sign In to Portal
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-20 border-b border-[#27272a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            Full-Stack College Management Architecture
          </div>

          <h1 className="text-4xl sm:text-6xl font-normal font-serif italic tracking-tight text-white max-w-4xl mx-auto leading-tight sm:leading-none">
            Unified Campus Intelligence, Administration & Academics.
          </h1>

          <p className="mt-6 text-base sm:text-lg text-zinc-400 max-w-2xl mx-auto leading-relaxed">
            Campus360 automates attendance tracking with 75% shortage calculation, continuous assessment grading, timetable orchestration, placement drives, tamper-proof QR certificates, and an integrated AI study tutor.
          </p>

          {/* Quick 1-Click Role Login Cards */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto text-left">
            <button
              onClick={() => handleQuickDemo('ADMIN')}
              className="p-5 rounded-2xl bg-[#18181b] border border-[#27272a] hover:border-emerald-500/50 hover:bg-[#27272a]/50 transition group relative overflow-hidden text-left"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 group-hover:scale-110 transition-transform">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                  Launch <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
              <h2 className="text-base font-semibold text-white font-serif italic">Administrator Portal</h2>
              <p className="text-xs text-zinc-400 mt-1">
                Full institutional control, faculty allocation, student registries, fee records, and audit logs.
              </p>
              <div className="mt-3 pt-3 border-t border-[#27272a] text-[11px] text-zinc-500 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block"></span>
                Demo: Dr. S. V. Rangarajan (Principal)
              </div>
            </button>

            <button
              onClick={() => handleQuickDemo('STAFF')}
              className="p-5 rounded-2xl bg-[#18181b] border border-[#27272a] hover:border-emerald-500/50 hover:bg-[#27272a]/50 transition group relative overflow-hidden text-left"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 group-hover:scale-110 transition-transform">
                  <UserCheck className="w-6 h-6" />
                </div>
                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                  Launch <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
              <h2 className="text-base font-semibold text-white font-serif italic">Faculty Portal</h2>
              <p className="text-xs text-zinc-400 mt-1">
                Mark live attendance sessions, grade internal assessments, assign homework, and share course notes.
              </p>
              <div className="mt-3 pt-3 border-t border-[#27272a] text-[11px] text-zinc-500 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block"></span>
                Demo: Dr. Rajesh Kumar (HOD, CSE)
              </div>
            </button>

            <button
              onClick={() => handleQuickDemo('STUDENT')}
              className="p-5 rounded-2xl bg-[#18181b] border border-[#27272a] hover:border-emerald-500/50 hover:bg-[#27272a]/50 transition group relative overflow-hidden text-left"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 group-hover:scale-110 transition-transform">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                  Launch <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
              <h2 className="text-base font-semibold text-white font-serif italic">Student Portal</h2>
              <p className="text-xs text-zinc-400 mt-1">
                Check 75% attendance alerts, view test marks & SGPA, submit assignments, and prepare with AI Tutor.
              </p>
              <div className="mt-3 pt-3 border-t border-[#27272a] text-[11px] text-zinc-500 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block"></span>
                Demo: Rahul Sharma (Sem 5, CSE)
              </div>
            </button>
          </div>

          {/* Certificate Quick Search Verification */}
          <div className="mt-12 max-w-xl mx-auto p-4 rounded-2xl bg-[#18181b] border border-[#27272a] text-left">
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                Instant Certificate Authenticity Verification
              </span>
            </div>
            <form onSubmit={handleVerifySearch} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={certSearchId}
                  onChange={(e) => setCertSearchId(e.target.value)}
                  placeholder="Enter Certificate ID (e.g. C360-BON-2024-88421)"
                  className="w-full pl-9 pr-3 py-2 text-xs bg-[#09090b] border border-[#27272a] rounded-xl text-white placeholder-zinc-500 focus:outline-hidden focus:border-emerald-500"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 rounded-xl text-xs font-bold transition whitespace-nowrap"
              >
                Verify Now
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Feature Architecture Grid */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-semibold font-serif italic text-white">Comprehensive ERP Architecture Modules</h2>
          <p className="text-xs sm:text-sm text-zinc-400 mt-2">Built to scale for multi-department collegiate operations</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-[#18181b] border border-[#27272a] hover:border-emerald-500/30 transition">
            <div className="p-3 w-fit rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-4">
              <CheckSquare className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-white font-serif italic mb-2">Smart Attendance Engine</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Subject-wise attendance registers, statutory 75% minimum threshold warning, and predictive calculator for consecutive sessions needed.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#18181b] border border-[#27272a] hover:border-emerald-500/30 transition">
            <div className="p-3 w-fit rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-4">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-white font-serif italic mb-2">Continuous Assessment</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Internal Assessment Tests (IAT-1, IAT-2, Model Exams), automatic grading (O, A+, A, B+, B, C, RA), and GPA transcript computation.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#18181b] border border-[#27272a] hover:border-emerald-500/30 transition">
            <div className="p-3 w-fit rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-4">
              <Briefcase className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-white font-serif italic mb-2">Campus Placements</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Drive management for tier-1 recruiters (Google, Microsoft, AWS, Zoho), package tracking, CGPA eligibility verification, and online resumes.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#18181b] border border-[#27272a] hover:border-emerald-500/30 transition">
            <div className="p-3 w-fit rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-4">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-white font-serif italic mb-2">Tamper-Proof Certificates</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              One-click generation of Bonafide, Merit, and Attendance certificates with embedded QR codes and public instant verification URLs.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-[#27272a] bg-[#09090b] py-8 px-4 text-center text-xs text-zinc-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} Campus360 College Management ERP. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/verify/certificate/C360-BON-2024-88421" className="hover:text-zinc-300">
              Certificate Verification
            </Link>
            <Link to="/login" className="hover:text-zinc-300">
              Portal Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
