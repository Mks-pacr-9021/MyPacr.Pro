import React, { useState, useEffect } from 'react';
import { db } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { ContinuousTest, StudentMark, Subject, Student } from '../../types';
import {
  FileSpreadsheet,
  Plus,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  X,
  Award,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

export const TestMarksManager: React.FC = () => {
  const { user } = useAuth();
  const [tests, setTests] = useState<ContinuousTest[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [students, setStudents] = useState<Student[]>([]);

  const [selectedTest, setSelectedTest] = useState<ContinuousTest | null>(null);
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);

  // Marks map: studentId -> marksObtained
  const [marksMap, setMarksMap] = useState<Record<string, number>>({});
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // New Test Form
  const [testForm, setTestForm] = useState({
    title: 'Internal Assessment Test 2 (IAT-2)',
    subjectId: '',
    type: 'IAT_2' as ContinuousTest['type'],
    maxMarks: 50,
    testDate: new Date().toISOString().split('T')[0],
  });

  const loadData = () => {
    const t = db.getContinuousTests();
    const subs = db.getSubjects();
    const stus = db.getStudents();

    setTests(t);
    setSubjects(subs);
    setStudents(stus);

    if (!testForm.subjectId && subs.length > 0) {
      setTestForm((prev) => ({ ...prev, subjectId: subs[0].id }));
    }

    if (!selectedTest && t.length > 0) {
      handleSelectTest(t[0]);
    }
  };

  const handleSelectTest = (test: ContinuousTest) => {
    setSelectedTest(test);
    const existingMarks = db.getStudentMarksByTest(test.id);
    const map: Record<string, number> = {};

    students.forEach((s) => {
      const found = existingMarks.find((m) => m.studentId === s.id);
      map[s.id] = found ? found.marksObtained : Math.round(test.maxMarks * 0.82);
    });
    setMarksMap(map);
  };

  useEffect(() => {
    loadData();
    const unsub = db.subscribe(loadData);
    return () => unsub();
  }, []);

  const handleSaveNewTest = (e: React.FormEvent) => {
    e.preventDefault();
    const sub = subjects.find((s) => s.id === testForm.subjectId);
    const actor = {
      id: user?.id || 'staff-001',
      name: user?.fullName || 'Faculty Member',
      role: user?.role || 'STAFF',
    };

    const newTest = db.addContinuousTest(
      {
        ...testForm,
        subjectName: sub?.name || 'Algorithms',
        departmentName: sub?.departmentName || 'CSE',
        semester: 5,
        academicYear: '2024-2025',
        isPublished: true,
      },
      actor
    );

    setIsTestModalOpen(false);
    setSelectedTest(newTest);
    loadData();
  };

  const handleMarksChange = (studentId: string, val: string) => {
    const num = Number(val);
    const max = selectedTest?.maxMarks || 100;
    if (num < 0 || num > max) return;
    setMarksMap((prev) => ({ ...prev, [studentId]: num }));
  };

  const handlePublishMarks = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTest) return;

    const actor = {
      id: user?.id || 'staff-001',
      name: user?.fullName || 'Faculty Member',
      role: user?.role || 'STAFF',
    };

    const entries = students.map((s) => ({
      studentId: s.id,
      studentName: s.fullName,
      studentRegisterNumber: s.registerNumber,
      marksObtained: marksMap[s.id] || 0,
      remarks: 'Satisfactory Performance',
    }));

    db.enterTestMarks(selectedTest.id, entries, actor);
    setSuccessMsg(`Evaluation and grading grades for ${selectedTest.title} published successfully!`);
    setTimeout(() => setSuccessMsg(null), 3500);
    loadData();
  };

  // Compute metrics
  const scores = Object.values(marksMap);
  const avgScore =
    scores.length > 0 ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : '0';
  const highestScore = scores.length > 0 ? Math.max(...scores) : 0;
  const lowestScore = scores.length > 0 ? Math.min(...scores) : 0;

  const calculateGrade = (obtained: number, max: number) => {
    const pct = (obtained / max) * 100;
    if (pct >= 90) return { grade: 'O', label: 'Outstanding', color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60' };
    if (pct >= 80) return { grade: 'A+', label: 'Excellent', color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/60' };
    if (pct >= 70) return { grade: 'A', label: 'Very Good', color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60' };
    if (pct >= 60) return { grade: 'B+', label: 'Good', color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/60' };
    if (pct >= 50) return { grade: 'B', label: 'Above Average', color: 'text-slate-600 bg-slate-100 dark:bg-slate-800' };
    if (pct >= 45) return { grade: 'C', label: 'Pass', color: 'text-yellow-700 bg-yellow-50 dark:bg-yellow-950/60' };
    return { grade: 'RA', label: 'Re-Appear', color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/60' };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            Continuous Internal Assessment & Marks Entry
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Conduct internal assessment tests, grade student answer scripts, and publish verified scores.
          </p>
        </div>

        <button
          onClick={() => setIsTestModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-md transition"
        >
          <Plus className="w-4 h-4" />
          Create Assessment Test
        </button>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Main Grid: Test List + Active Grading Roster */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Test Selector */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
            Assessment Tests ({tests.length})
          </h3>
          <div className="space-y-2">
            {tests.map((t) => (
              <div
                key={t.id}
                onClick={() => handleSelectTest(t)}
                className={`p-3.5 rounded-xl border cursor-pointer transition ${
                  selectedTest?.id === t.id
                    ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-slate-900 dark:text-white">{t.title}</p>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200">
                    {t.type}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">{t.subjectName}</p>
                <div className="flex items-center justify-between text-[10px] text-slate-400 mt-2">
                  <span>Max: {t.maxMarks} Marks</span>
                  <span>{t.testDate}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Active Test Grading Table */}
        <div className="lg:col-span-2 space-y-4">
          {selectedTest && (
            <>
              {/* Analytics Header for selected test */}
              <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {selectedTest.title}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {selectedTest.subjectName} • Max Marks: {selectedTest.maxMarks}
                  </p>
                </div>

                <div className="flex items-center gap-4 text-xs font-bold">
                  <div className="text-center">
                    <p className="text-[10px] text-slate-400">Class Average</p>
                    <p className="text-sm text-blue-600 dark:text-blue-400">{avgScore} / {selectedTest.maxMarks}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] text-slate-400">Highest Score</p>
                    <p className="text-sm text-emerald-600 dark:text-emerald-400">{highestScore}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] text-slate-400">Lowest Score</p>
                    <p className="text-sm text-rose-600 dark:text-rose-400">{lowestScore}</p>
                  </div>
                </div>
              </div>

              {/* Roster & Marks Entry */}
              <form onSubmit={handlePublishMarks} className="space-y-4">
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase tracking-wider text-[10px]">
                        <th className="p-3 text-left">Student Profile</th>
                        <th className="p-3 text-left">Register Number</th>
                        <th className="p-3 text-center">Marks Obtained (Max {selectedTest.maxMarks})</th>
                        <th className="p-3 text-center">Percentage</th>
                        <th className="p-3 text-center">Auto Grade</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {students.map((stu) => {
                        const marks = marksMap[stu.id] || 0;
                        const pct = Math.round((marks / selectedTest.maxMarks) * 100);
                        const gradeInfo = calculateGrade(marks, selectedTest.maxMarks);

                        return (
                          <tr key={stu.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                            <td className="p-3">
                              <div className="flex items-center gap-2.5">
                                <img
                                  src={stu.avatarUrl}
                                  alt={stu.fullName}
                                  className="w-7 h-7 rounded-lg object-cover"
                                />
                                <span className="font-bold text-slate-900 dark:text-white">
                                  {stu.fullName}
                                </span>
                              </div>
                            </td>
                            <td className="p-3 font-mono text-slate-500">{stu.registerNumber}</td>
                            <td className="p-3 text-center">
                              <input
                                type="number"
                                min="0"
                                max={selectedTest.maxMarks}
                                value={marks}
                                onChange={(e) => handleMarksChange(stu.id, e.target.value)}
                                className="w-20 text-center font-bold text-xs py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                              />
                            </td>
                            <td className="p-3 text-center font-bold">{pct}%</td>
                            <td className="p-3 text-center">
                              <span
                                className={`text-xs font-bold px-2 py-0.5 rounded ${gradeInfo.color}`}
                                title={gradeInfo.label}
                              >
                                {gradeInfo.grade}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-md transition flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Save & Publish Official Grades
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>

      {/* Create Assessment Test Modal */}
      {isTestModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Create Assessment Examination
              </h3>
              <button onClick={() => setIsTestModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSaveNewTest} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Assessment Title *</label>
                <input
                  type="text"
                  required
                  value={testForm.title}
                  onChange={(e) => setTestForm({ ...testForm, title: e.target.value })}
                  placeholder="e.g. Model Examination 2025"
                  className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Subject *</label>
                <select
                  value={testForm.subjectId}
                  onChange={(e) => setTestForm({ ...testForm, subjectId: e.target.value })}
                  className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} - {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Test Type</label>
                  <select
                    value={testForm.type}
                    onChange={(e) => setTestForm({ ...testForm, type: e.target.value as any })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                  >
                    <option value="IAT_1">IAT-1 (Unit 1 & 2)</option>
                    <option value="IAT_2">IAT-2 (Unit 3 & 4)</option>
                    <option value="MODEL_EXAM">Model Exam (Full Syllabus)</option>
                    <option value="ASSIGNMENT">Graded Assignment</option>
                    <option value="LAB_INTERNAL">Lab Practical Internal</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Max Marks</label>
                  <input
                    type="number"
                    min="10"
                    max="100"
                    value={testForm.maxMarks}
                    onChange={(e) => setTestForm({ ...testForm, maxMarks: Number(e.target.value) })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Test Date</label>
                <input
                  type="date"
                  value={testForm.testDate}
                  onChange={(e) => setTestForm({ ...testForm, testDate: e.target.value })}
                  className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsTestModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-bold text-white bg-indigo-600 rounded-lg"
                >
                  Create & Open Roster
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
