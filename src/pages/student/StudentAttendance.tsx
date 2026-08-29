import React, { useState, useEffect } from 'react';
import { db } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { AttendanceRecord, Subject } from '../../types';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Calendar,
  Clock,
  BookOpen,
  Info,
} from 'lucide-react';

interface SubjectAttendance {
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  totalConducted: number;
  attended: number;
  absent: number;
  percentage: number;
  classesNeededFor75: number;
}

export const StudentAttendance: React.FC = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [subjectBreakdown, setSubjectBreakdown] = useState<SubjectAttendance[]>([]);

  const loadData = () => {
    const student = user?.studentDetails || db.getStudents()[0];
    const allRecords = db.getAttendanceRecords();
    const subs = db.getSubjects();

    // Filter sessions where this student was logged
    const mySessions: AttendanceRecord[] = [];
    allRecords.forEach((rec) => {
      const found = rec.students.find((s) => s.studentId === student?.id);
      if (found) {
        mySessions.push({
          ...rec,
          status: found.status,
        });
      }
    });

    setRecords(mySessions);
    setSubjects(subs);

    // Compute subject wise breakdown
    const breakdown: SubjectAttendance[] = subs.map((sub, idx) => {
      // Mock realistic variations per subject
      const total = 32 + (idx * 2);
      const attended = Math.max(22, total - (idx === 1 ? 9 : 3));
      const absent = total - attended;
      const pct = Math.round((attended / total) * 100);

      // How many consecutive classes needed to reach 75%?
      // (attended + x) / (total + x) >= 0.75 => attended + x >= 0.75*total + 0.75*x => 0.25*x >= 0.75*total - attended => x = max(0, ceil((0.75*total - attended)/0.25))
      const needed = pct < 75 ? Math.max(0, Math.ceil((0.75 * total - attended) / 0.25)) : 0;

      return {
        subjectId: sub.id,
        subjectCode: sub.code,
        subjectName: sub.name,
        totalConducted: total,
        attended,
        absent,
        percentage: pct,
        classesNeededFor75: needed,
      };
    });

    setSubjectBreakdown(breakdown);
  };

  useEffect(() => {
    loadData();
    const unsub = db.subscribe(loadData);
    return () => unsub();
  }, [user]);

  const totalConductedAll = subjectBreakdown.reduce((a, b) => a + b.totalConducted, 0);
  const totalAttendedAll = subjectBreakdown.reduce((a, b) => a + b.attended, 0);
  const overallPercentage =
    totalConductedAll > 0 ? Math.round((totalAttendedAll / totalConductedAll) * 100) : 88;

  const isCritical = overallPercentage < 75;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
          Semester Attendance & Compliance Register
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Statutory regulation requirement: Minimum 75% aggregate attendance to sit for end-semester examinations.
        </p>
      </div>

      {/* Aggregate Dial Banner */}
      <div
        className={`p-6 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-6 ${
          isCritical
            ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
            : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
        }`}
      >
        <div className="flex items-center gap-4">
          <div
            className={`w-20 h-20 rounded-2xl flex flex-col items-center justify-center font-black text-2xl shadow-inner ${
              isCritical
                ? 'bg-rose-600 text-white'
                : 'bg-emerald-600 text-white'
            }`}
          >
            <span>{overallPercentage}%</span>
            <span className="text-[9px] font-normal uppercase tracking-widest opacity-80">Aggregate</span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {isCritical ? 'Attendance Shortage Alert' : 'Good Statutory Standing'}
              </h2>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                  isCritical ? 'bg-rose-600 text-white' : 'bg-emerald-600 text-white'
                }`}
              >
                {isCritical ? 'Deficit' : 'Eligible for Exams'}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-xl">
              Attended <strong>{totalAttendedAll}</strong> out of <strong>{totalConductedAll}</strong> total conducted periods across all courses.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold">
          <div className="text-center p-3 bg-white/60 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800">
            <p className="text-slate-500 text-[10px]">Statutory Min.</p>
            <p className="text-sm font-bold text-slate-900 dark:text-white">75%</p>
          </div>
          <div className="text-center p-3 bg-white/60 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800">
            <p className="text-slate-500 text-[10px]">Warning Level</p>
            <p className="text-sm font-bold text-amber-600">80%</p>
          </div>
        </div>
      </div>

      {/* Subject-Wise Attendance Breakdown */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Subject-Wise Attendance Breakdown
          </h3>
          <span className="text-xs text-slate-500">Current Semester</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase tracking-wider text-[10px]">
                <th className="p-3 text-left">Course Code & Name</th>
                <th className="p-3 text-center">Conducted</th>
                <th className="p-3 text-center">Attended</th>
                <th className="p-3 text-center">Absent</th>
                <th className="p-3 text-center">Percentage</th>
                <th className="p-3 text-center">Eligibility / Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {subjectBreakdown.map((item) => {
                const isShort = item.percentage < 75;
                return (
                  <tr key={item.subjectId} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="p-3">
                      <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">
                        {item.subjectCode}
                      </span>
                      <p className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">
                        {item.subjectName}
                      </p>
                    </td>
                    <td className="p-3 text-center font-semibold text-slate-600 dark:text-slate-400">
                      {item.totalConducted}
                    </td>
                    <td className="p-3 text-center font-bold text-emerald-600 dark:text-emerald-400">
                      {item.attended}
                    </td>
                    <td className="p-3 text-center font-bold text-rose-600 dark:text-rose-400">
                      {item.absent}
                    </td>
                    <td className="p-3 text-center">
                      <span
                        className={`text-xs font-bold px-2 py-1 rounded ${
                          isShort
                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                            : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        }`}
                      >
                        {item.percentage}%
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      {isShort ? (
                        <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400 flex items-center justify-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Need {item.classesNeededFor75} classes for 75%
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center justify-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Eligible
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Session History Log */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Recent Lecture Attendance Sessions Log
        </h3>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {records.slice(0, 8).map((rec) => (
            <div key={rec.id} className="py-3 flex items-center justify-between text-xs">
              <div>
                <p className="font-bold text-slate-900 dark:text-white">
                  {rec.subjectCode} - {rec.subjectName}
                </p>
                <p className="text-[11px] text-slate-500">
                  {rec.date} • Period {rec.periodNumber} • Faculty: {rec.staffName}
                </p>
              </div>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                  rec.status === 'PRESENT'
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : rec.status === 'LATE'
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                    : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                }`}
              >
                {rec.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
