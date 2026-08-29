import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useNotifications } from '../../context/NotificationContext';
import {
  GraduationCap,
  Bell,
  Sun,
  Moon,
  LogOut,
  User,
  Sparkles,
  ChevronDown,
  Menu,
  Shield,
  Check,
  CheckCheck,
  ExternalLink,
  BookOpen,
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

interface NavbarProps {
  onToggleSidebar: () => void;
  onOpenAITutor: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar, onOpenAITutor }) => {
  const { user, role, quickDemoLogin, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const navigate = useNavigate();

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isRoleMenuOpen, setIsRoleMenuOpen] = useState(false);

  const handleRoleSwitch = (newRole: 'ADMIN' | 'STAFF' | 'STUDENT', specificId?: string) => {
    quickDemoLogin(newRole, specificId);
    setIsRoleMenuOpen(false);
    if (newRole === 'ADMIN') navigate('/admin');
    else if (newRole === 'STAFF') navigate('/staff');
    else if (newRole === 'STUDENT') navigate('/student');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 bg-[#09090b]/90 backdrop-blur-md border-b border-[#27272a] text-[#fafafa] transition-colors">
      <div className="px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Left Side: Brand & Sidebar Toggle */}
        <div className="flex items-center gap-3 sm:gap-4">
          <button
            onClick={onToggleSidebar}
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition lg:hidden"
            aria-label="Toggle Sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-emerald-500 text-zinc-950 flex items-center justify-center font-bold shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              <GraduationCap className="w-5 h-5 text-zinc-950" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-white flex items-center gap-2 font-serif italic">
                Campus360
                <span className="text-[10px] uppercase font-sans font-bold not-italic tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  ERP
                </span>
              </span>
            </div>
          </Link>
        </div>

        {/* Center/Right: Actions & Role Switcher */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Quick AI Study Tutor Button */}
          <button
            onClick={onOpenAITutor}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 rounded-xl border border-emerald-500/20 transition shadow-xs"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span>Campus AI Tutor</span>
          </button>

          {/* Quick Role Switcher Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsRoleMenuOpen(!isRoleMenuOpen)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-xl bg-[#18181b] hover:bg-[#27272a] text-zinc-200 border border-[#27272a] transition"
            >
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden md:inline text-zinc-400 text-xs">Role:</span>
              <span className="font-bold text-emerald-400">{role || 'GUEST'}</span>
              <ChevronDown className="w-3 h-3 text-zinc-400" />
            </button>

            {isRoleMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-[#18181b] border border-[#27272a] rounded-2xl shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400 border-b border-[#27272a] mb-1">
                  Switch Demo Account
                </div>

                <button
                  onClick={() => handleRoleSwitch('ADMIN')}
                  className={`w-full text-left px-2.5 py-2 rounded-xl text-xs flex items-center justify-between transition ${
                    role === 'ADMIN' ? 'bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20' : 'hover:bg-white/5 text-zinc-200'
                  }`}
                >
                  <div>
                    <p className="font-semibold">Administrator</p>
                    <p className="text-[10px] text-zinc-400">Dr. S. V. Rangarajan (Principal)</p>
                  </div>
                  {role === 'ADMIN' && <Check className="w-4 h-4 text-emerald-400" />}
                </button>

                <button
                  onClick={() => handleRoleSwitch('STAFF', 'staff-001')}
                  className={`w-full text-left px-2.5 py-2 rounded-xl text-xs flex items-center justify-between transition ${
                    role === 'STAFF' && user?.fullName?.includes('Rajesh') ? 'bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20' : 'hover:bg-white/5 text-zinc-200'
                  }`}
                >
                  <div>
                    <p className="font-semibold">Faculty / HOD</p>
                    <p className="text-[10px] text-zinc-400">Dr. Rajesh Kumar (CSE HOD)</p>
                  </div>
                  {role === 'STAFF' && user?.fullName?.includes('Rajesh') && <Check className="w-4 h-4 text-emerald-400" />}
                </button>

                <button
                  onClick={() => handleRoleSwitch('STAFF', 'staff-002')}
                  className={`w-full text-left px-2.5 py-2 rounded-xl text-xs flex items-center justify-between transition ${
                    role === 'STAFF' && user?.fullName?.includes('Priya') ? 'bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20' : 'hover:bg-white/5 text-zinc-200'
                  }`}
                >
                  <div>
                    <p className="font-semibold">Faculty (Associate Prof)</p>
                    <p className="text-[10px] text-zinc-400">Prof. Priya Sundaram (AI/ML)</p>
                  </div>
                  {role === 'STAFF' && user?.fullName?.includes('Priya') && <Check className="w-4 h-4 text-emerald-400" />}
                </button>

                <button
                  onClick={() => handleRoleSwitch('STUDENT', 'stu-001')}
                  className={`w-full text-left px-2.5 py-2 rounded-xl text-xs flex items-center justify-between transition ${
                    role === 'STUDENT' && user?.fullName?.includes('Rahul') ? 'bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20' : 'hover:bg-white/5 text-zinc-200'
                  }`}
                >
                  <div>
                    <p className="font-semibold">Student (Regular)</p>
                    <p className="text-[10px] text-zinc-400">Rahul Sharma (86% Attendance)</p>
                  </div>
                  {role === 'STUDENT' && user?.fullName?.includes('Rahul') && <Check className="w-4 h-4 text-emerald-400" />}
                </button>

                <button
                  onClick={() => handleRoleSwitch('STUDENT', 'stu-003')}
                  className={`w-full text-left px-2.5 py-2 rounded-xl text-xs flex items-center justify-between transition ${
                    role === 'STUDENT' && user?.fullName?.includes('Kavya') ? 'bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20' : 'hover:bg-white/5 text-zinc-200'
                  }`}
                >
                  <div>
                    <p className="font-semibold text-rose-400">Student (Shortage Alert)</p>
                    <p className="text-[10px] text-zinc-400">Kavya Venkatesh (72.8% Attendance)</p>
                  </div>
                  {role === 'STUDENT' && user?.fullName?.includes('Kavya') && <Check className="w-4 h-4 text-emerald-400" />}
                </button>
              </div>
            )}
          </div>

          {/* Dark / Light Mode Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition"
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-zinc-300" />}
          </button>

          {/* Notifications Drawer */}
          <div className="relative">
            <button
              onClick={() => setIsNotifOpen(!isNotifOpen)}
              className="p-2 relative rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              )}
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500" />
              )}
            </button>

            {isNotifOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#18181b] border border-[#27272a] rounded-2xl shadow-2xl p-3 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="flex items-center justify-between pb-2 border-b border-[#27272a]">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-white">
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-[11px] font-semibold text-emerald-400 hover:underline flex items-center gap-1"
                    >
                      <CheckCheck className="w-3 h-3" />
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-[#27272a] mt-2">
                  {notifications.length > 0 ? (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => {
                          markAsRead(n.id);
                          if (n.link) navigate(n.link);
                          setIsNotifOpen(false);
                        }}
                        className={`p-2.5 rounded-xl cursor-pointer transition ${
                          !n.isRead ? 'bg-emerald-500/5 hover:bg-emerald-500/10' : 'hover:bg-white/5'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-semibold text-white">
                            {n.title}
                          </p>
                          <span className="text-[10px] text-zinc-500 shrink-0">
                            {new Date(n.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-400 mt-1 line-clamp-2">
                          {n.message}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 text-center text-xs text-zinc-500">
                      No notifications yet.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Avatar & Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center gap-2 p-1 rounded-xl hover:bg-white/5 transition"
            >
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.fullName}
                  className="w-8 h-8 rounded-xl object-cover border border-[#27272a]"
                />
              ) : (
                <div className="w-8 h-8 rounded-xl bg-emerald-500 text-zinc-950 flex items-center justify-center font-bold text-xs">
                  {user?.fullName?.charAt(0) || 'U'}
                </div>
              )}
              <div className="hidden xl:block text-left">
                <p className="text-xs font-semibold text-white leading-tight truncate max-w-[130px]">
                  {user?.fullName || 'User'}
                </p>
                <p className="text-[10px] text-zinc-400 capitalize">{role?.toLowerCase()}</p>
              </div>
              <ChevronDown className="w-3 h-3 text-zinc-400 hidden xl:block" />
            </button>

            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-[#18181b] border border-[#27272a] rounded-2xl shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="px-3 py-2 border-b border-[#27272a]">
                  <p className="text-xs font-semibold text-white truncate">
                    {user?.fullName}
                  </p>
                  <p className="text-[11px] text-zinc-400 truncate">{user?.email}</p>
                </div>

                <div className="py-1">
                  {role === 'STUDENT' && (
                    <button
                      onClick={() => {
                        navigate('/student');
                        setIsProfileOpen(false);
                      }}
                      className="w-full text-left px-3 py-1.5 text-xs text-zinc-300 hover:bg-white/5 rounded-xl flex items-center gap-2 transition"
                    >
                      <User className="w-3.5 h-3.5 text-emerald-400" />
                      My Student Profile
                    </button>
                  )}
                  {role === 'ADMIN' && (
                    <button
                      onClick={() => {
                        navigate('/admin/settings');
                        setIsProfileOpen(false);
                      }}
                      className="w-full text-left px-3 py-1.5 text-xs text-zinc-300 hover:bg-white/5 rounded-xl flex items-center gap-2 transition"
                    >
                      <Shield className="w-3.5 h-3.5 text-emerald-400" />
                      ERP Settings
                    </button>
                  )}
                </div>

                <div className="border-t border-[#27272a] pt-1">
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-3 py-1.5 text-xs text-rose-400 hover:bg-rose-500/10 rounded-xl flex items-center gap-2 transition font-medium"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
