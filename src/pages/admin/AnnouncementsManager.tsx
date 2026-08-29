import React, { useState, useEffect } from 'react';
import { db } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { Announcement } from '../../types';
import { DataTable, Column } from '../../components/common/DataTable';
import {
  BellRing,
  Plus,
  AlertCircle,
  Clock,
  Calendar,
  X,
  Users,
  Megaphone,
} from 'lucide-react';

export const AnnouncementsManager: React.FC = () => {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form, setForm] = useState({
    title: '',
    content: '',
    targetAudience: 'ALL' as Announcement['targetAudience'],
    priority: 'NORMAL' as Announcement['priority'],
    departmentName: '',
  });

  const loadData = () => {
    setAnnouncements(db.getAnnouncements());
  };

  useEffect(() => {
    loadData();
    const unsub = db.subscribe(loadData);
    return () => unsub();
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const actor = {
      id: user?.id || 'admin-001',
      name: user?.fullName || 'Administrator',
      role: user?.role || 'ADMIN',
    };

    db.addAnnouncement(
      {
        ...form,
        publishDate: new Date().toISOString().split('T')[0],
        authorName: user?.fullName || 'Registrar Office',
      },
      actor
    );

    setIsModalOpen(false);
    loadData();
  };

  const columns: Column<Announcement>[] = [
    {
      header: 'Announcement Title',
      render: (a) => (
        <div>
          <p className="text-xs font-bold text-slate-900 dark:text-white">{a.title}</p>
          <p className="text-[11px] text-slate-500 line-clamp-1">{a.content}</p>
        </div>
      ),
    },
    {
      header: 'Audience',
      accessor: 'targetAudience',
      render: (a) => (
        <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
          {a.targetAudience}
        </span>
      ),
    },
    {
      header: 'Priority',
      render: (a) => (
        <span
          className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
            a.priority === 'HIGH'
              ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
              : 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
          }`}
        >
          {a.priority}
        </span>
      ),
    },
    {
      header: 'Published Date',
      accessor: 'publishDate',
      render: (a) => <span className="text-xs text-slate-600 dark:text-slate-400">{a.publishDate}</span>,
    },
    {
      header: 'Issued By',
      accessor: 'authorName',
      render: (a) => <span className="text-xs font-semibold">{a.authorName}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            Announcements, Circulars & Notices
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Broadcast institutional circulars, exam notifications, holiday schedules, and event updates.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-md transition"
        >
          <Plus className="w-4 h-4" />
          Issue Circular
        </button>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={announcements}
        title="College Notice Board"
        searchPlaceholder="Search announcements..."
      />

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Broadcast Institutional Circular
              </h3>
              <button onClick={() => setIsModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Notice Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Schedule for End-Semester Practical Examinations"
                  className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Target Audience</label>
                  <select
                    value={form.targetAudience}
                    onChange={(e) => setForm({ ...form, targetAudience: e.target.value as any })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                  >
                    <option value="ALL">Entire Campus (All)</option>
                    <option value="STUDENTS">All Students Only</option>
                    <option value="STAFF">All Faculty & Staff</option>
                    <option value="DEPARTMENT">Specific Department</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value as any })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                  >
                    <option value="NORMAL">Normal</option>
                    <option value="HIGH">Urgent / High Priority</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Full Circular Notice Content *</label>
                <textarea
                  rows={4}
                  required
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder="Enter circular text, guidelines, instructions, and dates..."
                  className="w-full text-xs p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-bold text-white bg-blue-600 rounded-lg"
                >
                  Publish Circular
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
