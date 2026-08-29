import React, { useState, useEffect } from 'react';
import { db } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { Assignment, AssignmentSubmission } from '../../types';
import {
  FileText,
  Upload,
  CheckCircle2,
  Clock,
  ExternalLink,
  X,
  MessageSquare,
  AlertCircle,
} from 'lucide-react';

export const StudentAssignments: React.FC = () => {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);

  const [selectedAsg, setSelectedAsg] = useState<Assignment | null>(null);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);

  const [submissionForm, setSubmissionForm] = useState({
    fileUrl: 'https://github.com/scholar/algorithms-lab-report.pdf',
    notes: 'Implemented AVL Tree rebalancing and Bellman-Ford algorithms with time complexity analysis.',
  });

  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadData = () => {
    const student = user?.studentDetails || db.getStudents()[0];
    const asgs = db.getAssignments();
    const subms = db.getAssignmentSubmissions().filter((s) => s.studentId === student?.id);

    setAssignments(asgs);
    setSubmissions(subms);
  };

  useEffect(() => {
    loadData();
    const unsub = db.subscribe(loadData);
    return () => unsub();
  }, [user]);

  const handleOpenSubmit = (asg: Assignment) => {
    setSelectedAsg(asg);
    setIsSubmitModalOpen(true);
  };

  const handleConfirmSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAsg) return;

    const student = user?.studentDetails || db.getStudents()[0];
    const actor = {
      id: user?.id || 'stu-001',
      name: user?.fullName || 'Student',
      role: user?.role || 'STUDENT',
    };

    db.submitAssignment(
      {
        assignmentId: selectedAsg.id,
        studentId: student.id,
        studentName: student.fullName,
        studentRegisterNumber: student.registerNumber,
        fileUrl: submissionForm.fileUrl,
        submissionNotes: submissionForm.notes,
      },
      actor
    );

    setIsSubmitModalOpen(false);
    setSuccessMsg(`Assignment "${selectedAsg.title}" submitted successfully!`);
    setTimeout(() => setSuccessMsg(null), 3500);
    loadData();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
          Assignments & Project Submissions
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Submit coursework, review faculty feedback, and track assignment evaluation scores.
        </p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Grid of Assignments */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {assignments.map((asg) => {
          const subm = submissions.find((s) => s.assignmentId === asg.id);
          const isSubmitted = !!subm;
          const isGraded = subm?.status === 'GRADED';

          return (
            <div
              key={asg.id}
              className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300">
                    {asg.subjectName}
                  </span>
                  <span className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    Due: {asg.dueDate}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-2">
                  {asg.title}
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {asg.description}
                </p>
              </div>

              {/* Status Section */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                {isSubmitted ? (
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Submitted on {subm?.submittedAt}
                      </span>
                      {isGraded ? (
                        <span className="font-black text-blue-600 dark:text-blue-400">
                          {subm.marksObtained} / {asg.maxPoints} Pts
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold text-amber-600 bg-amber-100 dark:bg-amber-950/60 px-2 py-0.5 rounded">
                          Under Evaluation
                        </span>
                      )}
                    </div>
                    {subm.feedback && (
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 italic">
                        <strong>Feedback:</strong> "{subm.feedback}"
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">
                      Max Points: {asg.maxPoints}
                    </span>
                    <button
                      onClick={() => handleOpenSubmit(asg)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-md transition"
                    >
                      <Upload className="w-4 h-4" />
                      Submit Solution
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Submit Solution Modal */}
      {isSubmitModalOpen && selectedAsg && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Submit Assignment Solution
              </h3>
              <button onClick={() => setIsSubmitModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="p-3 bg-blue-50 dark:bg-blue-950/40 rounded-xl mb-4 text-xs">
              <p className="font-bold text-blue-900 dark:text-blue-200">{selectedAsg.title}</p>
              <p className="text-slate-500 mt-0.5">{selectedAsg.subjectName} • Due: {selectedAsg.dueDate}</p>
            </div>

            <form onSubmit={handleConfirmSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Submission File / Repository URL *
                </label>
                <input
                  type="url"
                  required
                  value={submissionForm.fileUrl}
                  onChange={(e) => setSubmissionForm({ ...submissionForm, fileUrl: e.target.value })}
                  placeholder="https://drive.google.com/... or https://github.com/..."
                  className="w-full text-xs font-mono px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Submission Notes / Synopsis
                </label>
                <textarea
                  rows={3}
                  value={submissionForm.notes}
                  onChange={(e) => setSubmissionForm({ ...submissionForm, notes: e.target.value })}
                  placeholder="Briefly describe your solution approach and methodology..."
                  className="w-full text-xs p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsSubmitModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-bold text-white bg-blue-600 rounded-lg"
                >
                  Confirm & Turn In
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
