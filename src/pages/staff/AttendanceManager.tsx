import React, { useState, useEffect } from 'react';
import { db } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { Subject, Student, AttendanceRecord } from '../../types';
import {
  CheckSquare,
  Users,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  History,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

export const AttendanceManager: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'register' | 'history'>('register');

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [history, setHistory] = useState<AttendanceRecord[]>([]);

  // Selection state
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedPeriod, setSelectedPeriod] = useState(1);
  const [selectedSection, setSelectedSection] = useState('A');

  // Attendance Status Map: studentId -> 'PRESENT' | 'ABSENT' | 'LATE'
  const [attendanceMap, setAttendanceMap] = useState<Record<string, 'PRESENT' | 'ABSENT' | 'LATE'>>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadData = () => {
    const subs = db.getSubjects();
    const stus = db.getStudents({ section: selectedSection });
    const records = db.getAttendanceRecords();

    setSubjects(subs);
    setStudents(stus);
    setHistory(records);

    if (!selectedSubjectId && subs.length > 0) {
      setSelectedSubjectId(subs[0].id);
    }

    // Default all students to PRESENT
    const initialMap: Record<string, 'PRESENT' | 'ABSENT' | 'LATE'> = {};
    stus.forEach((s) => {
      initialMap[s.id] = 'PRESENT';
    });
    setAttendanceMap(initialMap);
  };

  useEffect(() => {
    loadData();
    const unsub = db.subscribe(loadData);
    return () => unsub();
  }, [selectedSection]);

  const handleToggle = (studentId: string, status: 'PRESENT' | 'ABSENT' | 'LATE') => {
    setAttendanceMap((prev) => ({
      ...prev,
      [studentId]: status,
    }));
  };

  const handleMarkAll = (status: 'PRESENT' | 'ABSENT') => {
    const nextMap: Record<string, 'PRESENT' | 'ABSENT' | 'LATE'> = {};
    students.forEach((s) => {
      nextMap[s.id] = status;
    });
    setAttendanceMap(nextMap);
  };

  const handleSubmitSession = (e: React.FormEvent) => {
    e.preventDefault();
    const sub = subjects.find((s) => s.id === selectedSubjectId);
    const actor = {
      id: user?.id || 'staff-001',
      name: user?.fullName || 'Faculty Member',
      role: user?.role || 'STAFF',
    };

    const sessionStudents = students.map((s) => ({
      studentId: s.id,
      studentName: s.fullName,
      studentRegisterNumber: s.registerNumber,
      status: attendanceMap[s.id] || 'PRESENT',
    }));

    db.recordAttendanceSession(
      {
        date: selectedDate,
        subjectId: selectedSubjectId,
        subjectCode: sub?.code || 'CS501',
        subjectName: sub?.name || 'Subject',
        staffId: user?.id || 'staff-001',
        staffName: user?.fullName || 'Dr. Rajesh Kumar',
        semester: 5,
        section: selectedSection,
        periodNumber: selectedPeriod,
        students: sessionStudents,
      },
      actor
    );

    setSuccessMessage(
      `Attendance session successfully submitted for ${sub?.code} (${sessionStudents.filter((x) => x.status === 'PRESENT').length} Present / ${sessionStudents.length} Total).`
    );
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  const presentCount = Object.values(attendanceMap).filter((s) => s === 'PRESENT').length;
  const absentCount = Object.values(attendanceMap).filter((s) => s === 'ABSENT').length;
  const lateCount = Object.values(attendanceMap).filter((s) => s === 'LATE').length;
  const sessionPercentage =
    students.length > 0 ? Math.round((presentCount / students.length) * 100) : 100;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            Daily Attendance Register & Verification
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Record lecture sessions, flag absentees, and update statutory attendance compliance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('register')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              activeTab === 'register'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            Live Register
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === 'history'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            Session History
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {activeTab === 'register' ? (
        <form onSubmit={handleSubmitSession} className="space-y-6">
          {/* Session Parameters Toolbar */}
          <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Subject Course *
              </label>
              <select
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              >
                {subjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.code} - {sub.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Lecture Date *
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Period Slot
              </label>
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(Number(e.target.value))}
                className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              >
                <option value={1}>Period 1 (09:00 AM - 10:00 AM)</option>
                <option value={2}>Period 2 (10:00 AM - 11:00 AM)</option>
                <option value={3}>Period 3 (11:15 AM - 12:15 PM)</option>
                <option value={4}>Period 4 (01:15 PM - 02:15 PM)</option>
                <option value={5}>Period 5 (02:15 PM - 03:15 PM)</option>
                <option value={6}>Period 6 (03:30 PM - 04:30 PM)</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Class Section
              </label>
              <select
                value={selectedSection}
                onChange={(e) => setSelectedSection(e.target.value)}
                className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              >
                <option value="A">Section A</option>
                <option value="B">Section B</option>
              </select>
            </div>
          </div>

          {/* Quick Counter & Bulk Buttons */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-blue-50 dark:bg-blue-950/40 rounded-2xl border border-blue-200 dark:border-blue-800">
            <div className="flex items-center gap-4 text-xs font-bold">
              <span className="text-slate-900 dark:text-white">
                Total Enrolled: <strong>{students.length}</strong>
              </span>
              <span className="text-emerald-700 dark:text-emerald-300">
                Present: {presentCount}
              </span>
              <span className="text-rose-700 dark:text-rose-300">
                Absent: {absentCount}
              </span>
              <span className="px-2 py-0.5 rounded bg-blue-600 text-white text-[11px]">
                {sessionPercentage}% Attendance
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleMarkAll('PRESENT')}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition"
              >
                Mark All Present
              </button>
              <button
                type="button"
                onClick={() => handleMarkAll('ABSENT')}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-bold transition"
              >
                Mark All Absent
              </button>
            </div>
          </div>

          {/* Student Roster Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase tracking-wider text-[10px]">
                  <th className="p-3 text-left">#</th>
                  <th className="p-3 text-left">Student Profile</th>
                  <th className="p-3 text-left">Register Number</th>
                  <th className="p-3 text-left">Historical Attendance</th>
                  <th className="p-3 text-center">Attendance Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {students.map((stu, idx) => {
                  const status = attendanceMap[stu.id] || 'PRESENT';
                  const histAtt = stu.attendancePercentage || 85;
                  const isShortage = histAtt < 75;

                  return (
                    <tr
                      key={stu.id}
                      className={`hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition ${
                        status === 'ABSENT' ? 'bg-rose-50/40 dark:bg-rose-950/20' : ''
                      }`}
                    >
                      <td className="p-3 text-slate-400 font-mono">{idx + 1}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={stu.avatarUrl}
                            alt={stu.fullName}
                            className="w-8 h-8 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
                          />
                          <span className="font-bold text-slate-900 dark:text-white">
                            {stu.fullName}
                          </span>
                        </div>
                      </td>
                      <td className="p-3 font-mono text-slate-600 dark:text-slate-400">
                        {stu.registerNumber}
                      </td>
                      <td className="p-3">
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded ${
                            isShortage
                              ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                              : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                          }`}
                        >
                          {histAtt}% {isShortage && '(Below 75%)'}
                        </span>
                      </td>
                      <td className="p-3 text-center">
                        <div className="inline-flex rounded-xl p-1 bg-slate-100 dark:bg-slate-800 gap-1">
                          <button
                            type="button"
                            onClick={() => handleToggle(stu.id, 'PRESENT')}
                            className={`px-3 py-1 text-xs font-bold rounded-lg transition ${
                              status === 'PRESENT'
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                            }`}
                          >
                            Present
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggle(stu.id, 'ABSENT')}
                            className={`px-3 py-1 text-xs font-bold rounded-lg transition ${
                              status === 'ABSENT'
                                ? 'bg-rose-600 text-white shadow-xs'
                                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                            }`}
                          >
                            Absent
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggle(stu.id, 'LATE')}
                            className={`px-3 py-1 text-xs font-bold rounded-lg transition ${
                              status === 'LATE'
                                ? 'bg-amber-600 text-white shadow-xs'
                                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                            }`}
                          >
                            Late
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/30 transition flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              Submit & Finalize Attendance Session
            </button>
          </div>
        </form>
      ) : (
        /* History View */
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Past Attendance Sessions Log
            </h3>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {history.map((h) => (
              <div key={h.id} className="p-4 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                      {h.subjectCode}
                    </span>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {h.subjectName}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Date: {h.date} • Period {h.periodNumber} • Sem {h.semester} Sec {h.section}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold px-2.5 py-1 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                    {h.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
