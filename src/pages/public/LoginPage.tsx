import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Role } from '../../types';
import {
  GraduationCap,
  ShieldCheck,
  UserCheck,
  Lock,
  Mail,
  ArrowRight,
  Sparkles,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, quickDemoLogin } = useAuth();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState<Role>('ADMIN');
  const [email, setEmail] = useState('admin@campus360.edu');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleRoleTabChange = (role: Role) => {
    setSelectedRole(role);
    setError(null);
    if (role === 'ADMIN') {
      setEmail('admin@campus360.edu');
    } else if (role === 'STAFF') {
      setEmail('rajesh.kumar@campus360.edu');
    } else if (role === 'STUDENT') {
      setEmail('rahul.sharma@student.campus360.edu');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      const success = await login(email, selectedRole);
      if (success) {
        if (selectedRole === 'ADMIN') navigate('/admin');
        else if (selectedRole === 'STAFF') navigate('/staff');
        else if (selectedRole === 'STUDENT') navigate('/student');
      } else {
        setError('Invalid credentials for selected role.');
      }
    } catch (e: any) {
      setError(e?.message || 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handle1ClickLogin = (role: Role, specificId?: string) => {
    quickDemoLogin(role, specificId);
    if (role === 'ADMIN') navigate('/admin');
    else if (role === 'STAFF') navigate('/staff');
    else if (role === 'STUDENT') navigate('/student');
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-[#fafafa] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 selection:bg-emerald-500 selection:text-black">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-flex items-center gap-2 mb-4 group">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">
            <GraduationCap className="w-7 h-7 text-zinc-950" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-white font-serif italic">Campus360</span>
        </Link>
        <h2 className="text-2xl font-semibold tracking-tight text-white font-serif italic">
          Sign In to Campus ERP Portal
        </h2>
        <p className="mt-1 text-xs text-zinc-400">
          Enter credentials or select an instant demo account below.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-[#18181b] border border-[#27272a] py-8 px-6 sm:px-8 rounded-3xl shadow-2xl backdrop-blur-md">
          {/* Role selector tabs */}
          <div className="grid grid-cols-3 gap-2 p-1 bg-[#09090b] rounded-2xl mb-6 border border-[#27272a]">
            <button
              type="button"
              onClick={() => handleRoleTabChange('ADMIN')}
              className={`py-2 text-xs font-semibold rounded-xl transition flex items-center justify-center gap-1.5 ${
                selectedRole === 'ADMIN'
                  ? 'bg-emerald-500 text-zinc-950 font-bold shadow-xs'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin
            </button>
            <button
              type="button"
              onClick={() => handleRoleTabChange('STAFF')}
              className={`py-2 text-xs font-semibold rounded-xl transition flex items-center justify-center gap-1.5 ${
                selectedRole === 'STAFF'
                  ? 'bg-emerald-500 text-zinc-950 font-bold shadow-xs'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              Faculty
            </button>
            <button
              type="button"
              onClick={() => handleRoleTabChange('STUDENT')}
              className={`py-2 text-xs font-semibold rounded-xl transition flex items-center justify-center gap-1.5 ${
                selectedRole === 'STUDENT'
                  ? 'bg-emerald-500 text-zinc-950 font-bold shadow-xs'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              Student
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">
                {selectedRole === 'STUDENT' ? 'Institutional Email or Register No.' : 'Official Email Address'}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-[#09090b] border border-[#27272a] rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-hidden focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-zinc-300">
                  Password
                </label>
                <span className="text-[11px] text-emerald-400 hover:underline cursor-pointer">
                  Forgot?
                </span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-[#09090b] border border-[#27272a] rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-hidden focus:border-emerald-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold rounded-xl text-xs shadow-md shadow-emerald-500/20 transition flex items-center justify-center gap-2 mt-2"
            >
              {isLoading ? 'Authenticating...' : `Enter ${selectedRole} Portal`}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick 1-Click Evaluation Shortcuts */}
          <div className="mt-6 pt-6 border-t border-[#27272a]">
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-3 text-center">
              ⚡ Instant 1-Click Demo Profiles
            </p>
            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => handle1ClickLogin('ADMIN')}
                className="w-full p-2.5 bg-[#09090b] hover:bg-white/5 border border-[#27272a] rounded-xl text-left text-xs transition flex items-center justify-between"
              >
                <div>
                  <p className="font-semibold text-white">Dr. S. V. Rangarajan (Principal / Super Admin)</p>
                  <p className="text-[10px] text-zinc-400">Full platform privileges</p>
                </div>
                <span className="text-[10px] font-bold text-emerald-400">Auto-Login &rarr;</span>
              </button>

              <button
                type="button"
                onClick={() => handle1ClickLogin('STAFF', 'staff-001')}
                className="w-full p-2.5 bg-[#09090b] hover:bg-white/5 border border-[#27272a] rounded-xl text-left text-xs transition flex items-center justify-between"
              >
                <div>
                  <p className="font-semibold text-white">Dr. Rajesh Kumar (HOD, CSE)</p>
                  <p className="text-[10px] text-zinc-400">Teaches DAA & DBMS</p>
                </div>
                <span className="text-[10px] font-bold text-emerald-400">Auto-Login &rarr;</span>
              </button>

              <button
                type="button"
                onClick={() => handle1ClickLogin('STUDENT', 'stu-001')}
                className="w-full p-2.5 bg-[#09090b] hover:bg-white/5 border border-[#27272a] rounded-xl text-left text-xs transition flex items-center justify-between"
              >
                <div>
                  <p className="font-semibold text-white">Rahul Sharma (Student, Sem 5)</p>
                  <p className="text-[10px] text-zinc-400">Reg: 711722104001 • CGPA: 8.85</p>
                </div>
                <span className="text-[10px] font-bold text-emerald-400">Auto-Login &rarr;</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
