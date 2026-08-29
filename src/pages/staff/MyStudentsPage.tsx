import React, { useState, useEffect } from 'react';
import { db } from '../../services/db';
import { Student } from '../../types';
import { DataTable, Column } from '../../components/common/DataTable';
import {
  Users,
  AlertTriangle,
  GraduationCap,
  Phone,
  Mail,
  Search,
} from 'lucide-react';

export const MyStudentsPage: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [filterShortage, setFilterShortage] = useState(false);

  const loadData = () => {
    setStudents(db.getStudents());
  };

  useEffect(() => {
    loadData();
    const unsub = db.subscribe(loadData);
    return () => unsub();
  }, []);

  const displayedStudents = filterShortage
    ? students.filter((s) => (s.attendancePercentage || 0) < 75)
    : students;

  const columns: Column<Student>[] = [
    {
      header: 'Student Profile',
      render: (s) => (
        <div className="flex items-center gap-3">
          <img
            src={s.avatarUrl}
            alt={s.fullName}
            className="w-10 h-10 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shadow-xs"
          />
          <div>
            <p className="text-xs font-bold text-slate-900 dark:text-white">{s.fullName}</p>
            <p className="text-[11px] text-slate-500 font-mono">Reg: {s.registerNumber}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Department / Section',
      render: (s) => (
        <span className="text-xs text-slate-700 dark:text-slate-300">
          {s.departmentName.split(' ')[0]} • Sem {s.semester} (Sec {s.section})
        </span>
      ),
    },
    {
      header: 'Attendance %',
      accessor: 'attendancePercentage',
      sortable: true,
      render: (s) => {
        const att = s.attendancePercentage || 85;
        const isShortage = att < 75;
        return (
          <span
            className={`text-xs font-bold px-2 py-0.5 rounded ${
              isShortage
                ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
            }`}
          >
            {att}% {isShortage && '(Critical)'}
          </span>
        );
      },
    },
    {
      header: 'CGPA',
      accessor: 'cgpa',
      sortable: true,
      render: (s) => (
        <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
          {s.cgpa || 8.5} / 10
        </span>
      ),
    },
    {
      header: 'Parent Contact',
      render: (s) => (
        <div className="text-xs text-slate-600 dark:text-slate-400">
          <p className="font-semibold">{s.parentName || 'Parent / Guardian'}</p>
          <p className="text-[11px] font-mono">{s.parentPhone || '+91 98401 23456'}</p>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            Class Roster & Student Performance
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Monitor student attendance levels, internal GPAs, and guardian communications.
          </p>
        </div>

        <button
          onClick={() => setFilterShortage(!filterShortage)}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition shadow-xs ${
            filterShortage
              ? 'bg-rose-600 text-white'
              : 'bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 hover:text-rose-600 text-slate-700 dark:text-slate-300'
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
          {filterShortage ? 'Showing Attendance Shortage (<75%)' : 'Filter Attendance Shortage'}
        </button>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={displayedStudents}
        title={`Student Directory (${displayedStudents.length})`}
        searchPlaceholder="Search student by name, register number..."
      />
    </div>
  );
};
