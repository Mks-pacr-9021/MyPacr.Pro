import React, { useState } from 'react';
import { db } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import {
  Settings,
  Building,
  RotateCcw,
  Download,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

export const SystemSettingsPage: React.FC = () => {
  const { user } = useAuth();
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [collegeSettings, setCollegeSettings] = useState({
    collegeName: 'Campus360 Institute of Technology',
    collegeCode: 'CIT-7117',
    accreditation: 'NAAC A++ Autonomous Institution',
    affiliation: 'State Technological University',
    academicYear: '2024-2025',
    minAttendancePercentage: 75,
    warningAttendancePercentage: 80,
  });

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('Institutional parameters and statutory thresholds saved successfully.');
    setTimeout(() => setSuccessMsg(null), 3500);
  };

  const handleResetSeed = () => {
    if (
      window.confirm(
        'Are you sure you want to reset the database to pristine initial seed state? Any new test records will be refreshed.'
      )
    ) {
      db.resetToSeed();
      setSuccessMsg('Database successfully reset to initial seed data.');
      setTimeout(() => setSuccessMsg(null), 3500);
    }
  };

  const handleExportBackup = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(localStorage, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `campus360_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
          System Configuration & Institutional Parameters
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Configure statutory university requirements, academic calendar years, and database maintenance.
        </p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* College Info Form */}
      <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Building className="w-4 h-4 text-blue-600" />
          Institutional Profile & Accreditations
        </h2>

        <form onSubmit={handleSaveSettings} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                College / Institution Name
              </label>
              <input
                type="text"
                value={collegeSettings.collegeName}
                onChange={(e) => setCollegeSettings({ ...collegeSettings, collegeName: e.target.value })}
                className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                College Institutional Code
              </label>
              <input
                type="text"
                value={collegeSettings.collegeCode}
                onChange={(e) => setCollegeSettings({ ...collegeSettings, collegeCode: e.target.value })}
                className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                NAAC / UGC Accreditation Title
              </label>
              <input
                type="text"
                value={collegeSettings.accreditation}
                onChange={(e) => setCollegeSettings({ ...collegeSettings, accreditation: e.target.value })}
                className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Current Active Academic Year
              </label>
              <input
                type="text"
                value={collegeSettings.academicYear}
                onChange={(e) => setCollegeSettings({ ...collegeSettings, academicYear: e.target.value })}
                className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white mb-3">
              Attendance Statutory Thresholds (%)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Mandatory Minimum Attendance for Exam Eligibility (%)
                </label>
                <input
                  type="number"
                  min="50"
                  max="90"
                  value={collegeSettings.minAttendancePercentage}
                  onChange={(e) =>
                    setCollegeSettings({
                      ...collegeSettings,
                      minAttendancePercentage: Number(e.target.value),
                    })
                  }
                  className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Warning Threshold for Early Alert (%)
                </label>
                <input
                  type="number"
                  min="60"
                  max="95"
                  value={collegeSettings.warningAttendancePercentage}
                  onChange={(e) =>
                    setCollegeSettings({
                      ...collegeSettings,
                      warningAttendancePercentage: Number(e.target.value),
                    })
                  }
                  className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-bold text-amber-600"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition shadow-xs"
            >
              Save Institutional Configuration
            </button>
          </div>
        </form>
      </div>

      {/* Database Maintenance */}
      <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <RotateCcw className="w-4 h-4 text-rose-600" />
          Database State & Maintenance
        </h2>
        <p className="text-xs text-slate-500 leading-relaxed">
          Reset all in-memory and local mock records back to the default collegiate seed dataset or download a full snapshot.
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExportBackup}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-bold transition"
          >
            <Download className="w-4 h-4" />
            Export System Snapshot (JSON)
          </button>
          <button
            onClick={handleResetSeed}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 rounded-xl text-xs font-bold transition"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Database to Seed State
          </button>
        </div>
      </div>
    </div>
  );
};
