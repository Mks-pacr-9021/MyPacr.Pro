import React, { useState, useEffect } from 'react';
import { db } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { PlacementDrive, PlacementApplication } from '../../types';
import {
  Briefcase,
  CheckCircle2,
  Building,
  DollarSign,
  Calendar,
  AlertCircle,
  Clock,
  Sparkles,
} from 'lucide-react';

export const StudentPlacements: React.FC = () => {
  const { user } = useAuth();
  const [drives, setDrives] = useState<PlacementDrive[]>([]);
  const [myApplications, setMyApplications] = useState<PlacementApplication[]>([]);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadData = () => {
    const student = user?.studentDetails || db.getStudents()[0];
    const drs = db.getPlacementDrives();
    const apps = db.getPlacementApplicationsByStudent(student?.id || 'stu-001');

    setDrives(drs);
    setMyApplications(apps);
  };

  useEffect(() => {
    loadData();
    const unsub = db.subscribe(loadData);
    return () => unsub();
  }, [user]);

  const student = user?.studentDetails || db.getStudents()[0];
  const studentCgpa = student?.cgpa || 8.92;

  const handleApply = (drive: PlacementDrive) => {
    const actor = {
      id: user?.id || 'stu-001',
      name: user?.fullName || 'Student',
      role: user?.role || 'STUDENT',
    };

    db.applyForPlacementDrive(
      drive.id,
      student.id,
      student.fullName,
      student.registerNumber,
      studentCgpa,
      actor
    );

    setSuccessMsg(`Successfully submitted job application for ${drive.companyName} (${drive.jobRole})!`);
    setTimeout(() => setSuccessMsg(null), 4000);
    loadData();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
          Campus Recruitment & Placement Cell
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Explore campus hiring drives, verify eligibility benchmarks, and track interview stages.
        </p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Student Profile Eligibility Snapshot */}
      <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900 dark:text-white">
              Recruitment Profile Verified
            </p>
            <p className="text-[11px] text-slate-500">
              Department: CSE • Current CGPA: <strong className="text-blue-600">{studentCgpa} / 10</strong> (No Standing Arrears)
            </p>
          </div>
        </div>

        <span className="text-xs font-bold px-3 py-1 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 rounded-xl self-start sm:self-auto">
          Eligible for Tier-1 Super Dream Drives
        </span>
      </div>

      {/* Drives Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {drives.map((drive) => {
          const applied = myApplications.find((a) => a.placementDriveId === drive.id);
          const isEligible = studentCgpa >= drive.minCgpa;

          return (
            <div
              key={drive.id}
              className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between space-y-4 hover:border-blue-300 dark:hover:border-blue-700 transition"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={drive.companyLogo}
                      alt={drive.companyName}
                      className="w-11 h-11 rounded-xl object-contain bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700"
                    />
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {drive.companyName}
                      </h3>
                      <p className="text-xs text-slate-500">{drive.jobRole}</p>
                    </div>
                  </div>

                  <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                    {drive.packageLPA}
                  </span>
                </div>

                <p className="text-xs text-slate-500 mt-3 leading-relaxed">
                  {drive.description}
                </p>

                <div className="flex flex-wrap gap-3 mt-3 text-[11px] text-slate-600 dark:text-slate-400">
                  <span>📍 {drive.location}</span>
                  <span>📅 Drive: {drive.driveDate}</span>
                  <span>⏳ Deadline: {drive.deadline}</span>
                  <span className={isEligible ? 'text-emerald-600 font-bold' : 'text-rose-600 font-bold'}>
                    🎯 Min CGPA: {drive.minCgpa}
                  </span>
                </div>
              </div>

              {/* Action Area */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                {applied ? (
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      Status:
                    </span>
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-lg uppercase ${
                        applied.status === 'SELECTED'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : applied.status === 'SHORTLISTED'
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                      }`}
                    >
                      {applied.status}
                    </span>
                  </div>
                ) : isEligible ? (
                  <button
                    onClick={() => handleApply(drive)}
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition shadow-xs"
                  >
                    Apply for Campus Drive
                  </button>
                ) : (
                  <div className="w-full text-center text-xs font-semibold text-rose-600 bg-rose-50 dark:bg-rose-950/40 py-2 rounded-xl">
                    CGPA below minimum eligibility threshold ({drive.minCgpa})
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
