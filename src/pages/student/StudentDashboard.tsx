import React, { useState, useEffect } from 'react';
import { db } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { StatCard } from '../../components/common/StatCard';
import {
  GraduationCap,
  Calendar,
  CheckCircle2,
  AlertCircle,
  FileText,
  CreditCard,
  Briefcase,
  Sparkles,
  BookOpen,
  ArrowRight,
  Clock,
  Award,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    attendancePercentage: 88,
    cgpa: 8.92,
    pendingAssignments: 1,
    pendingFee: 0,
    placementDrives: 2,
  });

  const [todayClasses, setTodayClasses] = useState<any[]>([]);
  const [recentMarks, setRecentMarks] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);

  const loadData = () => {
    const student = user?.studentDetails || db.getStudents()[0];
    const assignments = db.getAssignments();
    const mySubmissions = db.getAssignmentSubmissions().filter((s) => s.studentId === student?.id);
    const pendingAsg = assignments.length - mySubmissions.length;

    const fees = db.getStudentFees().filter((f) => f.studentId === student?.id);
    const pendingAmount = fees.reduce((acc, f) => acc + f.pendingAmount, 0);

    const timetable = db.getTimetableSlots();
    const marks = db.getStudentMarksByStudent(student?.id || 'stu-001');
    const anns = db.getAnnouncements();

    setStats({
      attendancePercentage: student?.attendancePercentage || 88,
      cgpa: student?.cgpa || 8.92,
      pendingAssignments: Math.max(0, pendingAsg),
      pendingFee: pendingAmount,
      placementDrives: db.getPlacementDrives().filter((d) => d.status === 'OPEN').length,
    });

    setTodayClasses(timetable.slice(0, 4));
    setRecentMarks(marks.slice(0, 4));
    setAnnouncements(anns.slice(0, 3));
  };

  useEffect(() => {
    loadData();
    const unsub = db.subscribe(loadData);
    return () => unsub();
  }, [user]);

  const isAttendanceShortage = stats.attendancePercentage < 75;

  return (
    <div className="space-y-6">
      {/* Student Welcome Banner */}
      <div className="bg-[#18181b] border border-[#27272a] text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-xs font-semibold text-emerald-400 mb-3 backdrop-blur-xs">
            <GraduationCap className="w-3.5 h-3.5" />
            B.Tech {user?.studentDetails?.departmentName || 'Computer Science & Engineering'} • Semester {user?.studentDetails?.semester || 5}
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold font-serif italic tracking-tight text-white">
            Hi, {user?.fullName?.split(' ')[0] || 'Student'}!
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-xl">
            Track your semester attendance, view internal exam grades, submit assignments, and prepare with the AI Tutor.
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap gap-2.5">
          <Link
            to="/student/tutor"
            className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold rounded-xl shadow-md shadow-emerald-500/20 transition flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" />
            Ask AI Tutor
          </Link>
          <Link
            to="/student/attendance"
            className="px-4 py-2.5 bg-[#27272a] hover:bg-[#3f3f46] text-white text-xs font-bold rounded-xl border border-[#3f3f46] transition flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            Check Attendance
          </Link>
        </div>
      </div>

      {/* Attendance Shortage Alert if applicable */}
      {isAttendanceShortage && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs font-semibold flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <div>
              <p className="font-bold">Statutory Attendance Warning (&lt; 75%)</p>
              <p className="text-[11px] font-normal text-rose-600 dark:text-rose-400">
                Your cumulative attendance is currently {stats.attendancePercentage}%. University regulations require at least 75% to appear for end-semester exams.
              </p>
            </div>
          </div>
          <Link
            to="/student/attendance"
            className="px-3 py-1.5 bg-rose-600 text-white rounded-lg text-xs font-bold hover:bg-rose-500 transition whitespace-nowrap"
          >
            View Shortage Matrix &rarr;
          </Link>
        </div>
      )}

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          id="stat-stu-attendance"
          title="Overall Attendance"
          value={`${stats.attendancePercentage}%`}
          icon={CheckCircle2}
          change={isAttendanceShortage ? 'Critical Alert' : 'Good Standing'}
          changeType={isAttendanceShortage ? 'negative' : 'positive'}
          subtext="Minimum requirement: 75%"
          colorScheme={isAttendanceShortage ? 'rose' : 'emerald'}
        />
        <StatCard
          id="stat-stu-cgpa"
          title="Cumulative CGPA"
          value={`${stats.cgpa} / 10`}
          icon={Award}
          change="Top 5% Rank"
          changeType="positive"
          subtext="Updated after Semester 4"
          colorScheme="blue"
        />
        <StatCard
          id="stat-stu-asg"
          title="Pending Assignments"
          value={stats.pendingAssignments}
          icon={FileText}
          subtext="Due within the next 7 days"
          colorScheme="amber"
        />
        <StatCard
          id="stat-stu-drives"
          title="Active Campus Drives"
          value={stats.placementDrives}
          icon={Briefcase}
          subtext="Open for your branch"
          colorScheme="indigo"
        />
      </div>

      {/* Main Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Classes */}
        <div className="lg:col-span-2 bg-[#18181b] p-5 rounded-3xl border border-[#27272a] shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-medium text-white font-serif italic">
                Today's Class Schedule
              </h3>
              <p className="text-xs text-zinc-400">Scheduled classroom lectures</p>
            </div>
            <Link to="/student/timetable" className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1">
              Full Timetable <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {todayClasses.map((slot) => (
              <div
                key={slot.id}
                className="p-3.5 rounded-2xl bg-[#09090b] border border-[#27272a] hover:border-emerald-500/30 transition flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono font-bold text-xs">
                    P{slot.periodNumber}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">
                      {slot.subjectCode} - {slot.subjectName}
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      {slot.roomNumber} • Faculty: {slot.staffName}
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-mono text-zinc-400 font-semibold">
                  {slot.startTime}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Assessment Scores */}
        <div className="bg-[#18181b] p-5 rounded-3xl border border-[#27272a] shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-medium text-white font-serif italic">
              Internal Exam Scores
            </h3>
            <Link to="/student/marks" className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold">
              All Grades &rarr;
            </Link>
          </div>

          <div className="space-y-3">
            {recentMarks.length > 0 ? (
              recentMarks.map((m) => (
                <div
                  key={m.id}
                  className="p-3.5 rounded-2xl bg-[#09090b] border border-[#27272a] hover:border-emerald-500/30 transition flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs font-semibold text-white">
                      {m.subjectName}
                    </p>
                    <p className="text-[11px] text-zinc-400">{m.testTitle}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-emerald-400">
                      {m.marksObtained} / {m.maxMarks}
                    </span>
                    <p className="text-[10px] font-bold text-emerald-400/80">
                      Grade: {m.grade}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-xs text-zinc-500">
                No internal marks published yet.
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-[#27272a]">
            <Link
              to="/student/certificates"
              className="w-full py-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded-xl text-xs font-bold text-center transition block"
            >
              View Issued Certificates & Bonafide &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
