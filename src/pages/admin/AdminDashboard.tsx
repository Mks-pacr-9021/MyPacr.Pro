import React, { useState, useEffect } from 'react';
import { db } from '../../services/db';
import { StatCard } from '../../components/common/StatCard';
import {
  Users,
  UserCheck,
  GraduationCap,
  Building,
  CheckSquare,
  TrendingUp,
  CreditCard,
  Briefcase,
  Award,
  BellRing,
  ArrowRight,
  ShieldCheck,
  Plus,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const COLORS = ['#2563eb', '#6366f1', '#10b981', '#f59e0b', '#ec4899'];

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalFaculty: 0,
    totalDepts: 0,
    totalCourses: 0,
    avgAttendance: 0,
    openDrives: 0,
    totalFeeCollected: 0,
    totalCertificates: 0,
  });

  const [departmentData, setDepartmentData] = useState<any[]>([]);
  const [recentAudits, setRecentAudits] = useState<any[]>([]);
  const [recentDrives, setRecentDrives] = useState<any[]>([]);

  const loadData = () => {
    const students = db.getStudents();
    const staff = db.getStaff();
    const depts = db.getDepartments();
    const courses = db.getCourses();
    const drives = db.getPlacementDrives();
    const certs = db.getCertificates();
    const fees = db.getStudentFees();
    const audits = db.getAuditLogs();

    const totalAttendance = students.reduce((acc, s) => acc + (s.attendancePercentage || 85), 0);
    const avgAttendance = students.length > 0 ? Math.round(totalAttendance / students.length) : 85;

    const totalFee = fees.reduce((acc, f) => acc + f.paidAmount, 0);

    setStats({
      totalStudents: students.length,
      totalFaculty: staff.length,
      totalDepts: depts.length,
      totalCourses: courses.length,
      avgAttendance,
      openDrives: drives.filter((d) => d.status === 'OPEN').length,
      totalFeeCollected: totalFee,
      totalCertificates: certs.length,
    });

    const deptCounts = depts.map((d) => ({
      name: d.code,
      students: students.filter((s) => s.departmentId === d.id).length,
      faculty: staff.filter((st) => st.departmentId === d.id).length,
    }));
    setDepartmentData(deptCounts);

    setRecentAudits(audits.slice(0, 5));
    setRecentDrives(drives.slice(0, 3));
  };

  useEffect(() => {
    loadData();
    const unsub = db.subscribe(loadData);
    return () => unsub();
  }, []);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-[#18181b] border border-[#27272a] text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-xs font-semibold text-emerald-400 mb-3 backdrop-blur-xs">
            <ShieldCheck className="w-3.5 h-3.5" />
            Executive Administration Console
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold font-serif italic tracking-tight text-white">
            Institutional Command Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-2xl">
            Real-time oversight across departments, continuous assessments, faculty workloads, placement pipeline, and university compliance.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/admin/students"
            className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold rounded-xl shadow-md shadow-emerald-500/20 transition flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Add Student
          </Link>
          <Link
            to="/admin/certificates"
            className="px-4 py-2.5 bg-[#27272a] hover:bg-[#3f3f46] text-white text-xs font-bold rounded-xl border border-[#3f3f46] transition flex items-center gap-1.5"
          >
            <Award className="w-4 h-4 text-emerald-400" />
            Issue Certificate
          </Link>
        </div>
      </div>

      {/* Metric Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          id="stat-students"
          title="Active Students"
          value={stats.totalStudents}
          icon={Users}
          change="+12 this batch"
          changeType="positive"
          subtext="Enrolled across 3 engineering branches"
          colorScheme="blue"
        />
        <StatCard
          id="stat-faculty"
          title="Faculty Members"
          value={stats.totalFaculty}
          icon={UserCheck}
          subtext="Professors, Assoc. Professors, HODs"
          colorScheme="indigo"
        />
        <StatCard
          id="stat-attendance"
          title="Campus Avg Attendance"
          value={`${stats.avgAttendance}%`}
          icon={CheckSquare}
          change={stats.avgAttendance >= 75 ? 'Above Statutory Limit' : 'Shortage Alert'}
          changeType={stats.avgAttendance >= 75 ? 'positive' : 'negative'}
          subtext="Statutory university minimum: 75%"
          colorScheme="emerald"
        />
        <StatCard
          id="stat-placements"
          title="Active Placement Drives"
          value={stats.openDrives}
          icon={Briefcase}
          change="Tier-1 Companies"
          changeType="neutral"
          subtext="Google, Microsoft, AWS, Zoho"
          colorScheme="amber"
        />
      </div>

      {/* Middle Grid: Charts & Department Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Department Enrollment Chart */}
        <div className="lg:col-span-2 bg-[#18181b] p-5 rounded-3xl border border-[#27272a] shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-medium text-white font-serif italic">
                Departmental Cohort Distribution
              </h3>
              <p className="text-xs text-zinc-400">Student & Faculty headcount per department</p>
            </div>
            <Link to="/admin/academics" className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1">
              Manage Branches <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#71717a" fontSize={11} />
                <YAxis stroke="#71717a" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#18181b',
                    borderColor: '#27272a',
                    borderRadius: '12px',
                    color: '#fafafa',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="students" name="Students" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="faculty" name="Faculty" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Placement Summary Card */}
        <div className="bg-[#18181b] p-5 rounded-3xl border border-[#27272a] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-medium text-white font-serif italic">
                Upcoming Placement Drives
              </h3>
              <Link to="/admin/placements" className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold">
                View All
              </Link>
            </div>

            <div className="space-y-3">
              {recentDrives.map((d) => (
                <div
                  key={d.id}
                  className="p-3.5 rounded-2xl bg-[#09090b] border border-[#27272a] hover:border-emerald-500/30 transition"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-white">
                      {d.companyName}
                    </p>
                    <span className="text-xs font-bold text-emerald-400">
                      {d.packageLPA}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-0.5 truncate">
                    {d.jobRole}
                  </p>
                  <div className="flex items-center justify-between text-[10px] text-zinc-400 mt-2 pt-2 border-t border-[#27272a]">
                    <span>Min CGPA: {d.minCgpa}</span>
                    <span>{d.totalApplications} Applicants</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Link
            to="/admin/placements"
            className="mt-4 w-full py-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded-xl text-xs font-bold text-center transition block"
          >
            Create New Campus Drive &rarr;
          </Link>
        </div>
      </div>

      {/* Bottom Grid: Real-Time Audit Log Feed */}
      <div className="bg-[#18181b] p-5 rounded-3xl border border-[#27272a] shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-medium text-white font-serif italic">
              Institutional Audit Trail
            </h3>
            <p className="text-xs text-zinc-400">Live operational ledger of admissions, marks publications, and certificates</p>
          </div>
          <Link to="/admin/audit-logs" className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1">
            View Complete Trail <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-[#27272a]">
          {recentAudits.map((a) => (
            <div key={a.id} className="py-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#09090b] border border-[#27272a] flex items-center justify-center text-xs font-bold text-emerald-400 uppercase">
                  {a.action.split('_')[0].slice(0, 3)}
                </div>
                <div>
                  <p className="text-xs font-medium text-white">
                    <strong className="text-emerald-400 font-semibold">{a.userName}</strong> performed{' '}
                    <span className="font-mono text-zinc-300 font-bold">{a.action}</span> on {a.entity}
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-0.5">
                    {a.metadata ? JSON.stringify(a.metadata) : 'System standard operation'}
                  </p>
                </div>
              </div>
              <span className="text-[10px] text-zinc-400 shrink-0 font-mono">
                {new Date(a.timestamp).toLocaleTimeString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
