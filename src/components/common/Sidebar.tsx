import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  Calendar,
  CheckSquare,
  FileSpreadsheet,
  FileText,
  Briefcase,
  Award,
  BookMarked,
  CreditCard,
  BellRing,
  History,
  Settings,
  Sparkles,
  UserCheck,
  FolderPlus,
  Compass,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAITutor: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, onOpenAITutor }) => {
  const { role, user } = useAuth();

  const adminLinks = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Student Management', path: '/admin/students', icon: Users },
    { name: 'Faculty & Staff', path: '/admin/staff', icon: UserCheck },
    { name: 'Academic Hierarchy', path: '/admin/academics', icon: GraduationCap },
    { name: 'Master Timetable', path: '/admin/timetable', icon: Calendar },
    { name: 'Placement Drives', path: '/admin/placements', icon: Briefcase },
    { name: 'Digital Certificates', path: '/admin/certificates', icon: Award },
    { name: 'Central Library', path: '/admin/library', icon: BookMarked },
    { name: 'Fee Collections', path: '/admin/fees', icon: CreditCard },
    { name: 'Announcements', path: '/admin/announcements', icon: BellRing },
    { name: 'Audit Trail', path: '/admin/audit-logs', icon: History },
    { name: 'System Settings', path: '/admin/settings', icon: Settings },
  ];

  const staffLinks = [
    { name: 'Faculty Dashboard', path: '/staff', icon: LayoutDashboard },
    { name: 'Attendance Register', path: '/staff/attendance', icon: CheckSquare },
    { name: 'Tests & Marks Grading', path: '/staff/tests', icon: FileSpreadsheet },
    { name: 'Assignment Desk', path: '/staff/assignments', icon: FileText },
    { name: 'Study Materials', path: '/staff/study-materials', icon: FolderPlus },
    { name: 'My Teaching Schedule', path: '/staff/timetable', icon: Calendar },
    { name: 'Department Students', path: '/staff/students', icon: Users },
  ];

  const studentLinks = [
    { name: 'Student Portal', path: '/student', icon: LayoutDashboard },
    { name: 'Attendance & 75% Alert', path: '/student/attendance', icon: CheckSquare },
    { name: 'Marks & Report Card', path: '/student/marks', icon: FileSpreadsheet },
    { name: 'Assignments & Submissions', path: '/student/assignments', icon: FileText },
    { name: 'Study Materials', path: '/student/study-materials', icon: BookOpen },
    { name: 'Class Timetable', path: '/student/timetable', icon: Calendar },
    { name: 'Campus Placements', path: '/student/placements', icon: Briefcase },
    { name: 'Verified Certificates', path: '/student/certificates', icon: Award },
    { name: 'Digital Portfolio', path: '/student/portfolio', icon: Compass },
    { name: 'Library Borrowings', path: '/student/library', icon: BookMarked },
    { name: 'Fees & Receipts', path: '/student/fees', icon: CreditCard },
    { name: 'AI Study Assistant', path: '/student/ai-tutor', icon: Sparkles },
  ];

  let links = adminLinks;
  if (role === 'STAFF') links = staffLinks;
  if (role === 'STUDENT') links = studentLinks;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/80 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed top-16 bottom-0 left-0 z-40 w-64 bg-[#09090b] border-r border-[#27272a] flex flex-col transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* User context badge */}
        <div className="p-4 border-b border-[#27272a] bg-[#18181b]/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl overflow-hidden bg-emerald-500/10 border border-emerald-500/20 shrink-0">
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.fullName} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center font-bold text-emerald-400">
                  {user?.fullName?.charAt(0) || 'U'}
                </div>
              )}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-white truncate">
                {user?.fullName || 'Campus User'}
              </p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.2 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {role}
                </span>
                {user?.departmentName && (
                  <span className="text-[10px] text-zinc-400 truncate">
                    {user.departmentName.split(' ')[0]}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation items list */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">
            Navigation Menu
          </p>

          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === '/admin' || link.path === '/staff' || link.path === '/student'}
                onClick={() => onClose()}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/20 shadow-xs'
                      : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{link.name}</span>
              </NavLink>
            );
          })}
        </div>

        {/* Bottom AI Assistant promo banner */}
        <div className="p-3 border-t border-[#27272a]">
          <button
            onClick={() => {
              onClose();
              onOpenAITutor();
            }}
            className="w-full p-3 rounded-2xl bg-gradient-to-br from-[#18181b] to-[#121215] border border-emerald-500/20 text-white text-left shadow-md transition hover:border-emerald-500/40"
          >
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="w-4 h-4 text-emerald-400 animate-spin" />
              <span className="text-xs font-bold text-white font-serif italic">Campus AI Assistant</span>
            </div>
            <p className="text-[10px] text-zinc-400 leading-tight">
              Instant syllabus explanations, exam quizzes & performance plans.
            </p>
          </button>
        </div>
      </aside>
    </>
  );
};
