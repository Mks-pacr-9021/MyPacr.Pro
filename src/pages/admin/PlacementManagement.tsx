import React, { useState, useEffect } from 'react';
import { db } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { PlacementDrive, PlacementApplication } from '../../types';
import { DataTable, Column } from '../../components/common/DataTable';
import {
  Briefcase,
  Plus,
  Building,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronRight,
  X,
  TrendingUp,
} from 'lucide-react';

export const PlacementManagement: React.FC = () => {
  const { user } = useAuth();
  const [drives, setDrives] = useState<PlacementDrive[]>([]);
  const [applications, setApplications] = useState<PlacementApplication[]>([]);
  const [selectedDrive, setSelectedDrive] = useState<PlacementDrive | null>(null);

  const [isDriveModalOpen, setIsDriveModalOpen] = useState(false);
  const [driveForm, setDriveForm] = useState({
    companyName: '',
    jobRole: 'Software Engineer',
    packageLPA: '18.5 LPA',
    location: 'Bengaluru, India (Hybrid)',
    minCgpa: 8.0,
    eligibleDepartments: ['dept-cse', 'dept-ece'],
    driveDate: '2025-04-10',
    deadline: '2025-04-05',
    description: 'Tier-1 Engineering Campus Placement Drive for Core Engineering Roles.',
  });

  const loadData = () => {
    const drs = db.getPlacementDrives();
    const apps = db.getPlacementApplications();
    setDrives(drs);
    setApplications(apps);
    if (!selectedDrive && drs.length > 0) {
      setSelectedDrive(drs[0]);
    }
  };

  useEffect(() => {
    loadData();
    const unsub = db.subscribe(loadData);
    return () => unsub();
  }, []);

  const handleSaveDrive = (e: React.FormEvent) => {
    e.preventDefault();
    const actor = {
      id: user?.id || 'admin-001',
      name: user?.fullName || 'Administrator',
      role: user?.role || 'ADMIN',
    };

    db.addPlacementDrive(
      {
        ...driveForm,
        companyLogo: `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(driveForm.companyName)}`,
        status: 'OPEN',
        rounds: ['Online Coding Test', 'Technical Round 1', 'System Design Round', 'HR Discussion'],
        totalApplications: 0,
      },
      actor
    );

    setIsDriveModalOpen(false);
    loadData();
  };

  const handleStatusChange = (appId: string, newStatus: PlacementApplication['status']) => {
    const actor = {
      id: user?.id || 'admin-001',
      name: user?.fullName || 'Administrator',
      role: user?.role || 'ADMIN',
    };
    db.updatePlacementApplicationStatus(appId, newStatus, actor);
    loadData();
  };

  const driveColumns: Column<PlacementDrive>[] = [
    {
      header: 'Company & Role',
      render: (d) => (
        <div className="flex items-center gap-3">
          <img
            src={d.companyLogo}
            alt={d.companyName}
            className="w-10 h-10 rounded-xl object-contain bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700 shrink-0"
          />
          <div>
            <p className="text-xs font-bold text-slate-900 dark:text-white">
              {d.companyName}
            </p>
            <p className="text-[11px] text-slate-500">{d.jobRole}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'CTC Package',
      accessor: 'packageLPA',
      render: (d) => (
        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
          {d.packageLPA}
        </span>
      ),
    },
    {
      header: 'Min CGPA',
      accessor: 'minCgpa',
      render: (d) => <span className="text-xs font-semibold">{d.minCgpa} / 10</span>,
    },
    {
      header: 'Drive Date',
      accessor: 'driveDate',
      render: (d) => <span className="text-xs text-slate-600 dark:text-slate-400">{d.driveDate}</span>,
    },
    {
      header: 'Applications',
      accessor: 'totalApplications',
      render: (d) => (
        <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300">
          {d.totalApplications} Applicants
        </span>
      ),
    },
    {
      header: 'Status',
      render: (d) => (
        <span
          className={`text-[10px] font-bold px-2 py-0.5 rounded ${
            d.status === 'OPEN'
              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
          }`}
        >
          {d.status}
        </span>
      ),
    },
    {
      header: 'View Applicants',
      render: (d) => (
        <button
          onClick={() => setSelectedDrive(d)}
          className={`p-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition ${
            selectedDrive?.id === d.id
              ? 'bg-blue-600 text-white'
              : 'text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-800'
          }`}
        >
          Review
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      ),
    },
  ];

  const currentDriveApplicants = selectedDrive
    ? applications.filter((a) => a.placementDriveId === selectedDrive.id)
    : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            Placement Cell & Campus Recruitment
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Coordinate tier-1 recruitment drives, evaluate candidate pipelines, and track job offers.
          </p>
        </div>

        <button
          onClick={() => setIsDriveModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md transition"
        >
          <Plus className="w-4 h-4" />
          Schedule Campus Drive
        </button>
      </div>

      {/* Drives Table */}
      <DataTable
        columns={driveColumns}
        data={drives}
        title="Active Campus Recruitment Drives"
        searchPlaceholder="Search company or role..."
      />

      {/* Selected Drive Applicants Panel */}
      {selectedDrive && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 mb-4 gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Applicant Pipeline Review
                </span>
                <span className="text-xs font-bold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded">
                  {selectedDrive.companyName} ({selectedDrive.jobRole})
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Total Applicants: {currentDriveApplicants.length} • CTC: {selectedDrive.packageLPA} • Min CGPA: {selectedDrive.minCgpa}
              </p>
            </div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {currentDriveApplicants.length > 0 ? (
              currentDriveApplicants.map((app) => (
                <div
                  key={app.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                      {app.studentName}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Reg: {app.studentRegisterNumber} • CGPA: <strong className="text-blue-600">{app.cgpa}</strong> • Applied on {app.appliedAt}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase ${
                        app.status === 'SELECTED'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : app.status === 'SHORTLISTED'
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                          : app.status === 'REJECTED'
                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                      }`}
                    >
                      {app.status}
                    </span>

                    <select
                      value={app.status}
                      onChange={(e) => handleStatusChange(app.id, e.target.value as any)}
                      className="text-[11px] px-2 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                    >
                      <option value="APPLIED">Applied</option>
                      <option value="SHORTLISTED">Shortlist for Coding</option>
                      <option value="INTERVIEW_SCHEDULED">Interview Scheduled</option>
                      <option value="SELECTED">Offer Conferred (Selected)</option>
                      <option value="REJECTED">Not Selected</option>
                    </select>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-xs text-slate-400">
                No students have applied for this drive yet.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add Drive Modal */}
      {isDriveModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Create Campus Recruitment Drive
              </h3>
              <button onClick={() => setIsDriveModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSaveDrive} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Company Name *</label>
                  <input
                    type="text"
                    required
                    value={driveForm.companyName}
                    onChange={(e) => setDriveForm({ ...driveForm, companyName: e.target.value })}
                    placeholder="e.g. Google India"
                    className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Job Role *</label>
                  <input
                    type="text"
                    required
                    value={driveForm.jobRole}
                    onChange={(e) => setDriveForm({ ...driveForm, jobRole: e.target.value })}
                    placeholder="e.g. Software Development Engineer"
                    className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">CTC Package *</label>
                  <input
                    type="text"
                    required
                    value={driveForm.packageLPA}
                    onChange={(e) => setDriveForm({ ...driveForm, packageLPA: e.target.value })}
                    placeholder="e.g. 24.5 LPA"
                    className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-bold text-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Minimum CGPA *</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={driveForm.minCgpa}
                    onChange={(e) => setDriveForm({ ...driveForm, minCgpa: parseFloat(e.target.value) || 0 })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Drive Date</label>
                  <input
                    type="date"
                    value={driveForm.driveDate}
                    onChange={(e) => setDriveForm({ ...driveForm, driveDate: e.target.value })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Application Deadline</label>
                  <input
                    type="date"
                    value={driveForm.deadline}
                    onChange={(e) => setDriveForm({ ...driveForm, deadline: e.target.value })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Job Description & Eligibility</label>
                <textarea
                  rows={2}
                  value={driveForm.description}
                  onChange={(e) => setDriveForm({ ...driveForm, description: e.target.value })}
                  className="w-full text-xs p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsDriveModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-bold text-white bg-emerald-600 rounded-lg"
                >
                  Publish Drive
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
