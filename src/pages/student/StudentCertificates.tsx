import React, { useState, useEffect } from 'react';
import { db } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { Certificate } from '../../types';
import { CertificateViewer } from '../../components/common/CertificateViewer';
import {
  Award,
  Eye,
  Plus,
  ShieldCheck,
  Download,
  CheckCircle2,
  X,
} from 'lucide-react';

export const StudentCertificates: React.FC = () => {
  const { user } = useAuth();
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [requestForm, setRequestForm] = useState({
    type: 'BONAFIDE' as Certificate['type'],
    purpose: 'Passport Application & National Educational Scholarship',
  });

  const loadData = () => {
    const student = user?.studentDetails || db.getStudents()[0];
    const certs = db.getCertificatesByStudent(student?.id || 'stu-001');
    setCertificates(certs);
  };

  useEffect(() => {
    loadData();
    const unsub = db.subscribe(loadData);
    return () => unsub();
  }, [user]);

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const student = user?.studentDetails || db.getStudents()[0];
    const actor = {
      id: user?.id || 'stu-001',
      name: user?.fullName || 'Student',
      role: user?.role || 'STUDENT',
    };

    const certTypeLabels: Record<string, string> = {
      BONAFIDE: 'Bonafide Student Certificate',
      MERIT: 'Academic Merit Distinction Certificate',
      ATTENDANCE: 'Statutory Attendance Compliance Certificate',
      COURSE_COMPLETION: 'Provisional Course Completion Certificate',
    };

    const newCert = db.generateCertificate(
      {
        studentId: student.id,
        studentName: student.fullName,
        studentRegisterNumber: student.registerNumber,
        departmentName: student.departmentName,
        courseName: student.courseName,
        academicYear: student.academicYear,
        type: requestForm.type,
        title: certTypeLabels[requestForm.type] || 'Bonafide Certificate',
        purpose: requestForm.purpose,
      },
      actor
    );

    setIsRequestModalOpen(false);
    setSelectedCert(newCert);
    setSuccessMsg('Digital Bonafide Certificate generated and digitally signed!');
    setTimeout(() => setSuccessMsg(null), 4000);
    loadData();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            Digital Certificates & Verifiable Bonafides
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Instantly request, view, and download digitally signed credentials with tamper-proof QR verification.
          </p>
        </div>

        <button
          onClick={() => setIsRequestModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-md transition"
        >
          <Plus className="w-4 h-4" />
          Request Bonafide Certificate
        </button>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Grid of Certificates */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {certificates.map((cert) => (
          <div
            key={cert.id}
            className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between space-y-4 hover:border-blue-300 dark:hover:border-blue-700 transition"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">
                  {cert.certificateId}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  Digitally Signed
                </span>
              </div>

              <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-2">
                {cert.title}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Issued for: <span className="italic">{cert.purpose}</span>
              </p>
              <p className="text-[11px] text-slate-400 mt-2 font-mono">
                Date of Issue: {cert.issuedDate}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button
                onClick={() => setSelectedCert(cert)}
                className="inline-flex items-center gap-1 px-4 py-2 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 text-blue-600 dark:text-blue-400 rounded-xl text-xs font-bold transition"
              >
                <Eye className="w-4 h-4" />
                View & Print Certificate
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Request Modal */}
      {isRequestModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Request Official Certificate
              </h3>
              <button onClick={() => setIsRequestModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleRequestSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Certificate Type *</label>
                <select
                  value={requestForm.type}
                  onChange={(e) => setRequestForm({ ...requestForm, type: e.target.value as any })}
                  className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                >
                  <option value="BONAFIDE">Bonafide Student Certificate</option>
                  <option value="ATTENDANCE">Statutory Attendance Compliance</option>
                  <option value="MERIT">Academic Merit Distinction</option>
                  <option value="COURSE_COMPLETION">Provisional Course Completion</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Specific Purpose *</label>
                <textarea
                  rows={2}
                  required
                  value={requestForm.purpose}
                  onChange={(e) => setRequestForm({ ...requestForm, purpose: e.target.value })}
                  placeholder="e.g. State Scholarship Application, Passport, Educational Loan"
                  className="w-full text-xs p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsRequestModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-bold text-white bg-blue-600 rounded-lg"
                >
                  Generate Certificate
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
