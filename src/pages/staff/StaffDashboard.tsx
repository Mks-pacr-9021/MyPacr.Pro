import React, { useState, useEffect } from 'react';
import { db } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { StatCard } from '../../components/common/StatCard';
import {
  CheckSquare,
  FileSpreadsheet,
  FileText,
  Calendar,
  Users,
  BookOpen,
  ArrowRight,
  Clock,
  CheckCircle2,
  Sparkles,
  FolderPlus,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const StaffDashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalClassesToday: 3,
    pendingSubmissions: 0,
    totalAssignedStudents: 0,
    activeAssignments: 0,
  });

  const [todaySchedule, setTodaySchedule] = useState<any[]>([]);
  const [recentTests, setRecentTests] = useState<any[]>([]);

  const loadData = () => {
    const staffId = user?.staffDetails?.id || 'staff-001';
    const students = db.getStudents();
    const assignments = db.getAssignments();
    const timetable = db.getTimetableSlots();
    const tests = db.getContinuousTests();

    // Faculty specific timetable
    const staffSlots = timetable.filter(
      (s) => s.staffName.toLowerCase().includes(user?.fullName.split(' ')[1]?.toLowerCase() || 'rajesh')
    );

    const pendingSubs = db.getAssignmentSubmissions().filter((s) => s.status === 'SUBMITTED').length;

    setStats({
      totalClassesToday: staffSlots.length || 3,
      pendingSubmissions: pendingSubs,
      totalAssignedStudents: students.length,
      activeAssignments: assignments.length,
    });

    setTodaySchedule(staffSlots.slice(0, 4));
    setRecentTests(tests.slice(0, 3));
  };

  useEffect(() => {
    loadData();
    const unsub = db.subscribe(loadData);
    return () => unsub();
  }, [user]);

  return (
    <div className="space-y-6">
      {/* Faculty Welcome Banner */}
      <div className="bg-[#18181b] border border-[#27272a] text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-xs font-semibold text-emerald-400 mb-3 backdrop-blur-xs">
            <BookOpen className="w-3.5 h-3.5" />
            Faculty Academic Workspace • {user?.departmentName || 'Computer Science & Engineering'}
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold font-serif italic tracking-tight text-white">
            Welcome, {user?.fullName || 'Faculty Member'}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-xl">
            Manage your daily lectures, mark class attendance registers, evaluate internal tests, and upload course study materials.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/staff/attendance"
            className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold rounded-xl shadow-md shadow-emerald-500/20 transition flex items-center gap-1.5"
          >
            <CheckSquare className="w-4 h-4" />
            Mark Attendance Now
          </Link>
          <Link
            to="/staff/tests"
            className="px-4 py-2.5 bg-[#27272a] hover:bg-[#3f3f46] text-white text-xs font-bold rounded-xl border border-[#3f3f46] transition flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            Enter Test Marks
          </Link>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          id="stat-classes"
          title="Scheduled Lectures"
          value={stats.totalClassesToday}
          icon={Calendar}
          subtext="Assigned slots in weekly timetable"
          colorScheme="indigo"
        />
        <StatCard
          id="stat-pending-subs"
          title="Pending Submissions"
          value={stats.pendingSubmissions}
          icon={FileText}
          change={stats.pendingSubmissions > 0 ? 'Needs Grading' : 'Up to Date'}
          changeType={stats.pendingSubmissions > 0 ? 'negative' : 'positive'}
          subtext="Awaiting faculty score & feedback"
          colorScheme="amber"
        />
        <StatCard
          id="stat-students"
          title="Department Students"
          value={stats.totalAssignedStudents}
          icon={Users}
          subtext="Across enrolled sections"
          colorScheme="blue"
        />
        <StatCard
          id="stat-materials"
          title="Active Assignments"
          value={stats.activeAssignments}
          icon={FolderPlus}
          subtext="Distributed course projects"
          colorScheme="emerald"
        />
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Teaching Schedule */}
        <div className="lg:col-span-2 bg-[#18181b] p-5 rounded-3xl border border-[#27272a] shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-medium text-white font-serif italic">
                Today's Teaching Schedule & Classes
              </h3>
              <p className="text-xs text-zinc-400">Live lecture timetable for today</p>
            </div>
            <Link to="/staff/timetable" className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1">
              Full Schedule <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {todaySchedule.length > 0 ? (
              todaySchedule.map((slot) => (
                <div
                  key={slot.id}
                  className="p-4 rounded-2xl bg-[#09090b] border border-[#27272a] hover:border-emerald-500/30 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono font-bold text-xs">
                      {slot.startTime.split(' ')[0]}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-white">
                        {slot.subjectCode} - {slot.subjectName}
                      </p>
                      <p className="text-[11px] text-zinc-400">
                        {slot.roomNumber} • Sem {slot.semester} Sec {slot.section} • {slot.dayOfWeek}
                      </p>
                    </div>
                  </div>

                  <Link
                    to="/staff/attendance"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 rounded-xl text-xs font-bold transition shadow-xs whitespace-nowrap"
                  >
                    <CheckSquare className="w-3.5 h-3.5" />
                    Take Attendance
                  </Link>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-xs text-zinc-500">
                No lectures scheduled for the current selection.
              </div>
            )}
          </div>
        </div>

        {/* Quick Tests Overview */}
        <div className="bg-[#18181b] p-5 rounded-3xl border border-[#27272a] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-medium text-white font-serif italic">
                Continuous Assessments
              </h3>
              <Link to="/staff/tests" className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold">
                Manage All
              </Link>
            </div>

            <div className="space-y-3">
              {recentTests.map((t) => (
                <div
                  key={t.id}
                  className="p-3.5 rounded-2xl bg-[#09090b] border border-[#27272a] hover:border-emerald-500/30 transition"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-white">
                      {t.title}
                    </p>
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full">
                      {t.type}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-0.5">{t.subjectName}</p>
                  <div className="flex items-center justify-between text-[10px] text-zinc-400 mt-2 pt-2 border-t border-[#27272a]">
                    <span>Max Marks: {t.maxMarks}</span>
                    <span>Date: {t.testDate}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Link
            to="/staff/tests"
            className="mt-4 w-full py-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded-xl text-xs font-bold text-center transition block"
          >
            Create New Assessment Test &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
};
