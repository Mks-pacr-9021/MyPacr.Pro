import React, { useState, useEffect } from 'react';
import { db } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { Certificate, Student } from '../../types';
import { DataTable, Column } from '../../components/common/DataTable';
import { CertificateViewer } from '../../components/common/CertificateViewer';
import {
  Award,
  Plus,
  ShieldCheck,
  Eye,
  FileCheck,
  X,
  Printer,
} from 'lucide-react';

export const CertificateManager: React.FC = () => {
  const { user } = useAuth();
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [students, setStudents] = useState<Student[]>([]);

  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);

  const [genForm, setGenForm] = useState({
    studentId: '',
    type: 'BONAFIDE' as Certificate['type'],
    purpose: 'National Academic Scholarship Application & Passport Verification',
  });

  const loadData = () => {
    const certs = db.getCertificates();
    const stus = db.getStudents();
    setCertificates(certs);
    setStudents(stus);
    if (!genForm.studentId && stus.length > 0) {
      setGenForm((prev) => ({ ...prev, studentId: stus[0].id }));
    }
  };

  useEffect(() => {
    loadData();
    const unsub = db.subscribe(loadData);
    return () => unsub();
  }, []);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const stu = students.find((s) => s.id === genForm.studentId);
    if (!stu) return;

    const actor = {
      id: user?.id || 'admin-001',
      name: user?.fullName || 'Administrator',
      role: user?.role || 'ADMIN',
    };

    const certTypeLabels: Record<string, string> = {
      BONAFIDE: 'Bonafide Student Certificate',
      MERIT: 'Academic Merit Distinction Certificate',
      ATTENDANCE: 'Statutory Attendance Compliance Certificate',
      COURSE_COMPLETION: 'Provisional Course Completion Certificate',
    };

    const newCert = db.generateCertificate(
      {
        studentId: stu.id,
        studentName: stu.fullName,
        studentRegisterNumber: stu.registerNumber,
        departmentName: stu.departmentName,
        courseName: stu.courseName,
        academicYear: stu.academicYear,
        type: genForm.type,
        title: certTypeLabels[genForm.type] || 'Bonafide Certificate',
        purpose: genForm.purpose,
      },
      actor
    );

    setIsGenerateModalOpen(false);
    setSelectedCert(newCert);
    loadData();
  };

  const columns: Column<Certificate>[] = [
    {
      header: 'Certificate Ref & Title',
      render: (c) => (
        <div>
          <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">
            {c.certificateId}
          </span>
          <p className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">
            {c.title}
          </p>
        </div>
      ),
    },
    {
      header: 'Issued Student',
      render: (c) => (
        <div>
          <p className="text-xs font-bold text-slate-900 dark:text-white">{c.studentName}</p>
          <p className="text-[11px] text-slate-500 font-mono">Reg: {c.studentRegisterNumber}</p>
        </div>
      ),
    },
    {
      header: 'Department / Year',
      render: (c) => (
        <span className="text-xs text-slate-600 dark:text-slate-400">
          {c.departmentName.split(' ')[0]} • {c.academicYear}
        </span>
      ),
    },
    {
      header: 'Type',
      render: (c) => (
        <span
          className={`text-[10px] font-bold px-2 py-0.5 rounded ${
            c.type === 'MERIT'
              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
              : c.type === 'ATTENDANCE'
              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
          }`}
        >
          {c.type}
        </span>
      ),
    },
    {
      header: 'Issue Date',
      accessor: 'issuedDate',
      render: (c) => <span className="text-xs font-mono">{c.issuedDate}</span>,
    },
    {
      header: 'Actions',
      render: (c) => (
        <button
          onClick={() => setSelectedCert(c)}
          className="inline-flex items-center gap-1 px-3 py-1 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-bold transition"
        >
          <Eye className="w-3.5 h-3.5" />
          Preview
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
            Digital Certificate Authority & Bonafide Generator
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Issue cryptographically verifiable Bonafide, Merit, and Attendance compliance certificates.
          </p>
        </div>

        <button
          onClick={() => setIsGenerateModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-md transition"
        >
          <Plus className="w-4 h-4" />
          Generate New Certificate
        </button>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={certificates}
        title="Issued Certificate Registry"
        searchPlaceholder="Search certificate ID, student name..."
      />

      {/* Generate Modal */}
      {isGenerateModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Issue Digital Certificate
                </h3>
              </div>
              <button onClick={() => setIsGenerateModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleGenerate} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Select Student *</label>
                <select
                  value={genForm.studentId}
                  onChange={(e) => setGenForm({ ...genForm, studentId: e.target.value })}
                  className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.fullName} ({s.registerNumber} - {s.departmentName.split(' ')[0]})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Certificate Type *</label>
                <select
                  value={genForm.type}
                  onChange={(e) => setGenForm({ ...genForm, type: e.target.value as any })}
                  className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                >
                  <option value="BONAFIDE">Bonafide Student Certificate</option>
                  <option value="MERIT">Academic Merit Distinction Certificate</option>
                  <option value="ATTENDANCE">Statutory Attendance Compliance</option>
                  <option value="COURSE_COMPLETION">Provisional Course Completion</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Purpose / Reason for Issuance</label>
                <textarea
                  rows={2}
                  value={genForm.purpose}
                  onChange={(e) => setGenForm({ ...genForm, purpose: e.target.value })}
                  placeholder="e.g. Higher Education Scholarship, Visa Application, Internship"
                  className="w-full text-xs p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsGenerateModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-bold text-white bg-blue-600 rounded-lg"
                >
                  Generate & Sign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Certificate Viewer Modal */}
      {selectedCert && (
        <CertificateViewer
          certificate={selectedCert}
          onClose={() => setSelectedCert(null)}
        />
      )}
    </div>
  );
};
