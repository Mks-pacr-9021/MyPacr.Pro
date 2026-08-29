import React, { useState, useEffect } from 'react';
import { db } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { Assignment, AssignmentSubmission, Subject } from '../../types';
import { DataTable, Column } from '../../components/common/DataTable';
import {
  FileText,
  Plus,
  CheckCircle2,
  Clock,
  ExternalLink,
  X,
  MessageSquare,
  Award,
} from 'lucide-react';

export const AssignmentManager: React.FC = () => {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);

  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [gradingSubmission, setGradingSubmission] = useState<AssignmentSubmission | null>(null);

  // Grade Form
  const [gradeForm, setGradeForm] = useState({
    marksObtained: 20,
    feedback: 'Excellent implementation and clean documentation.',
  });

  // Create Assignment Form
  const [form, setForm] = useState({
    title: '',
    description: '',
    subjectId: '',
    dueDate: '2025-04-15',
    maxPoints: 20,
  });

  const loadData = () => {
    const asg = db.getAssignments();
    const subs = db.getSubjects();
    const subms = db.getAssignmentSubmissions();

    setAssignments(asg);
    setSubjects(subs);
    setSubmissions(subms);

    if (!form.subjectId && subs.length > 0) {
      setForm((prev) => ({ ...prev, subjectId: subs[0].id }));
    }

    if (!selectedAssignment && asg.length > 0) {
      setSelectedAssignment(asg[0]);
    }
  };

  useEffect(() => {
    loadData();
    const unsub = db.subscribe(loadData);
    return () => unsub();
  }, []);

  const handleCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    const sub = subjects.find((s) => s.id === form.subjectId);
    const actor = {
      id: user?.id || 'staff-001',
      name: user?.fullName || 'Faculty Member',
      role: user?.role || 'STAFF',
    };

    db.addAssignment(
      {
        ...form,
        subjectName: sub?.name || 'Algorithms',
        departmentName: sub?.departmentName || 'CSE',
        semester: 5,
        section: 'A',
        totalSubmissions: 0,
      },
      actor
    );

    setIsCreateModalOpen(false);
    loadData();
  };

  const handleGradeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradingSubmission) return;

    const actor = {
      id: user?.id || 'staff-001',
      name: user?.fullName || 'Faculty Member',
      role: user?.role || 'STAFF',
    };

    db.gradeAssignmentSubmission(
      gradingSubmission.id,
      gradeForm.marksObtained,
      gradeForm.feedback,
      actor
    );

    setGradingSubmission(null);
    loadData();
  };

  const currentSubmissions = selectedAssignment
    ? submissions.filter((s) => s.assignmentId === selectedAssignment.id)
    : [];

  const columns: Column<Assignment>[] = [
    {
      header: 'Assignment Title & Subject',
      render: (a) => (
        <div>
          <p className="text-xs font-bold text-slate-900 dark:text-white">{a.title}</p>
          <p className="text-[11px] text-slate-500">{a.subjectName}</p>
        </div>
      ),
    },
    {
      header: 'Due Date',
      accessor: 'dueDate',
      render: (a) => (
        <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
          {a.dueDate}
        </span>
      ),
    },
    {
      header: 'Points',
      accessor: 'maxPoints',
      render: (a) => <span className="text-xs font-semibold">{a.maxPoints} Pts</span>,
    },
    {
      header: 'Submissions',
      render: (a) => {
        const count = submissions.filter((s) => s.assignmentId === a.id).length;
        return (
          <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300">
            {count} Submissions
          </span>
        );
      },
    },
    {
      header: 'Review Desk',
      render: (a) => (
        <button
          onClick={() => setSelectedAssignment(a)}
          className={`px-3 py-1 text-xs font-bold rounded-lg transition ${
            selectedAssignment?.id === a.id
              ? 'bg-blue-600 text-white'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-blue-50'
          }`}
        >
          Review Desk &rarr;
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            Assignment Portal & Evaluation Desk
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Assign problem sets, review submitted student code/reports, and issue feedback scores.
          </p>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-md transition"
        >
          <Plus className="w-4 h-4" />
          Create New Assignment
        </button>
      </div>

      {/* Assignment List */}
      <DataTable
        columns={columns}
        data={assignments}
        title="Active Assignments"
        searchPlaceholder="Search assignment title, subject..."
      />

      {/* Submissions Panel */}
      {selectedAssignment && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  Student Submission Desk
                </span>
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  {selectedAssignment.title}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {selectedAssignment.subjectName} • Max Points: {selectedAssignment.maxPoints} • Due on {selectedAssignment.dueDate}
              </p>
            </div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {currentSubmissions.length > 0 ? (
              currentSubmissions.map((subm) => (
                <div
                  key={subm.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                      {subm.studentName}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Reg: {subm.studentRegisterNumber} • Submitted on {subm.submittedAt}
                    </p>
                    {subm.submissionNotes && (
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 italic mt-1 bg-slate-50 dark:bg-slate-800/60 p-2 rounded">
                        "{subm.submissionNotes}"
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    {subm.status === 'GRADED' ? (
                      <div className="text-right">
                        <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                          Score: {subm.marksObtained} / {selectedAssignment.maxPoints}
                        </span>
                        <p className="text-[10px] text-slate-400 mt-0.5">{subm.feedback}</p>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setGradingSubmission(subm);
                          setGradeForm({
                            marksObtained: selectedAssignment.maxPoints,
                            feedback: 'Good effort and structured solution.',
                          });
                        }}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition shadow-xs"
                      >
                        Grade Submission
                      </button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-xs text-slate-400">
                No student submissions uploaded for this assignment yet.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Grade Modal */}
      {gradingSubmission && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Grade Student Assignment
              </h3>
              <button onClick={() => setGradingSubmission(null)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl mb-3 text-xs">
              <p>
                <strong>Student:</strong> {gradingSubmission.studentName} ({gradingSubmission.studentRegisterNumber})
              </p>
              <p className="mt-1">
                <strong>Submission Notes:</strong> {gradingSubmission.submissionNotes || 'None'}
              </p>
            </div>

            <form onSubmit={handleGradeSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Marks Awarded (Max {selectedAssignment?.maxPoints || 20}) *
                </label>
                <input
                  type="number"
                  min="0"
                  max={selectedAssignment?.maxPoints || 20}
                  required
                  value={gradeForm.marksObtained}
                  onChange={(e) => setGradeForm({ ...gradeForm, marksObtained: Number(e.target.value) })}
                  className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Faculty Feedback *</label>
                <textarea
                  rows={3}
                  required
                  value={gradeForm.feedback}
                  onChange={(e) => setGradeForm({ ...gradeForm, feedback: e.target.value })}
                  className="w-full text-xs p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setGradingSubmission(null)}
                  className="px-3 py-1.5 text-xs text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-bold text-white bg-emerald-600 rounded-lg"
                >
                  Save Grade & Feedback
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Assignment Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Create New Assignment
              </h3>
              <button onClick={() => setIsCreateModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleCreateAssignment} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Assignment Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Unit 3: Dynamic Programming Problem Set"
                  className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Subject *</label>
                <select
                  value={form.subjectId}
                  onChange={(e) => setForm({ ...form, subjectId: e.target.value })}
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
                  <label className="block text-xs font-semibold mb-1">Due Date</label>
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Total Points</label>
                  <input
                    type="number"
                    min="5"
                    max="100"
                    value={form.maxPoints}
                    onChange={(e) => setForm({ ...form, maxPoints: Number(e.target.value) })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Instructions & Problem Statement</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Specify problem constraints, file format, and submission guidelines..."
                  className="w-full text-xs p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-bold text-white bg-blue-600 rounded-lg"
                >
                  Publish Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
