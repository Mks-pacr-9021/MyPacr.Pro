import React, { useState, useEffect } from 'react';
import { db } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { StudentMark } from '../../types';
import {
  Award,
  TrendingUp,
  FileCheck,
  CheckCircle2,
  BookOpen,
  Download,
} from 'lucide-react';

export const StudentGrades: React.FC = () => {
  const { user } = useAuth();
  const [marks, setMarks] = useState<StudentMark[]>([]);

  const loadData = () => {
    const student = user?.studentDetails || db.getStudents()[0];
    const m = db.getStudentMarksByStudent(student?.id || 'stu-001');
    setMarks(m);
  };

  useEffect(() => {
    loadData();
    const unsub = db.subscribe(loadData);
    return () => unsub();
  }, [user]);

  // Semester GPA history mock
  const semesterGPAs = [
    { sem: 'Semester 1', gpa: 8.85, credits: 24, status: 'PASSED' },
    { sem: 'Semester 2', gpa: 9.1, credits: 24, status: 'PASSED' },
    { sem: 'Semester 3', gpa: 8.78, credits: 25, status: 'PASSED' },
    { sem: 'Semester 4', gpa: 8.95, credits: 25, status: 'PASSED' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            Academic Performance & Grade Ledger
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Continuous internal assessment scores, semester grade cards, and cumulative grade point average (CGPA).
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-bold transition"
        >
          <Download className="w-4 h-4" />
          Print Transcript
        </button>
      </div>

      {/* CGPA Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 bg-linear-to-br from-blue-600 to-indigo-700 text-white rounded-2xl shadow-lg">
          <p className="text-xs text-blue-100 font-semibold uppercase tracking-wider">
            Cumulative CGPA
          </p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black">8.92</span>
            <span className="text-xs text-blue-200">/ 10.0 Scale</span>
          </div>
          <p className="text-[11px] text-blue-100 mt-1">First Class with Distinction</p>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
            Total Earned Credits
          </p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-slate-900 dark:text-white">98</span>
            <span className="text-xs text-slate-400">/ 160 Total</span>
          </div>
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 font-semibold">
            All registered courses cleared
          </p>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
            Class Standing
          </p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-indigo-600 dark:text-indigo-400">Top 5%</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Eligible for Tier-1 Dream Placements</p>
        </div>
      </div>

      {/* Continuous Assessments Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Continuous Internal Assessment (CIA) Marks
          </h3>
          <span className="text-xs text-slate-500">Semester 5 (Active)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase tracking-wider text-[10px]">
                <th className="p-3 text-left">Course / Subject</th>
                <th className="p-3 text-left">Assessment Title</th>
                <th className="p-3 text-center">Score Obtained</th>
                <th className="p-3 text-center">Percentage</th>
                <th className="p-3 text-center">Grade</th>
                <th className="p-3 text-left">Faculty Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {marks.map((m) => {
                const pct = Math.round((m.marksObtained / m.maxMarks) * 100);
                return (
                  <tr key={m.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="p-3 font-bold text-slate-900 dark:text-white">
                      {m.subjectName}
                    </td>
                    <td className="p-3 text-slate-600 dark:text-slate-400 font-semibold">
                      {m.testTitle}
                    </td>
                    <td className="p-3 text-center font-bold text-blue-600 dark:text-blue-400">
                      {m.marksObtained} / {m.maxMarks}
                    </td>
                    <td className="p-3 text-center font-semibold">{pct}%</td>
                    <td className="p-3 text-center">
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                        {m.grade}
                      </span>
                    </td>
                    <td className="p-3 text-slate-500 text-[11px] italic">
                      {m.remarks || 'Satisfactory'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Historical Semester Grade Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Semester-wise Historical GPA Progression
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {semesterGPAs.map((sem) => (
            <div
              key={sem.sem}
              className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700"
            >
              <p className="text-xs font-bold text-slate-900 dark:text-white">{sem.sem}</p>
              <div className="flex items-baseline justify-between mt-2">
                <span className="text-xl font-black text-blue-600 dark:text-blue-400">
                  {sem.gpa} GPA
                </span>
                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded">
                  {sem.status}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">{sem.credits} Credits Cleared</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
