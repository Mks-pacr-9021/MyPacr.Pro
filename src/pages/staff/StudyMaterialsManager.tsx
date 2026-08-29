import React, { useState, useEffect } from 'react';
import { db } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { StudyMaterial, Subject } from '../../types';
import { DataTable, Column } from '../../components/common/DataTable';
import {
  FolderPlus,
  Plus,
  FileText,
  Video,
  Download,
  ExternalLink,
  X,
  BookOpen,
} from 'lucide-react';

export const StudyMaterialsManager: React.FC = () => {
  const { user } = useAuth();
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form, setForm] = useState({
    title: '',
    description: '',
    subjectId: '',
    fileType: 'PDF' as StudyMaterial['fileType'],
    fileUrl: 'https://arxiv.org/pdf/algorithms-course-notes.pdf',
    fileSize: '4.2 MB',
  });

  const loadData = () => {
    const mats = db.getStudyMaterials();
    const subs = db.getSubjects();
    setMaterials(mats);
    setSubjects(subs);

    if (!form.subjectId && subs.length > 0) {
      setForm((prev) => ({ ...prev, subjectId: subs[0].id }));
    }
  };

  useEffect(() => {
    loadData();
    const unsub = db.subscribe(loadData);
    return () => unsub();
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const sub = subjects.find((s) => s.id === form.subjectId);
    const actor = {
      id: user?.id || 'staff-001',
      name: user?.fullName || 'Faculty Member',
      role: user?.role || 'STAFF',
    };

    db.addStudyMaterial(
      {
        ...form,
        subjectName: sub?.name || 'Algorithms',
        departmentName: sub?.departmentName || 'CSE',
        uploadedBy: user?.fullName || 'Dr. Rajesh Kumar',
        uploadDate: new Date().toISOString().split('T')[0],
      },
      actor
    );

    setIsModalOpen(false);
    loadData();
  };

  const columns: Column<StudyMaterial>[] = [
    {
      header: 'Material Title & Notes',
      render: (m) => (
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
            {m.fileType === 'VIDEO' ? <Video className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900 dark:text-white">{m.title}</p>
            <p className="text-[11px] text-slate-500 line-clamp-1">{m.description}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Subject',
      accessor: 'subjectName',
      render: (m) => <span className="text-xs font-semibold">{m.subjectName}</span>,
    },
    {
      header: 'Type & Size',
      render: (m) => (
        <span className="text-xs text-slate-600 dark:text-slate-400 font-mono">
          {m.fileType} • {m.fileSize}
        </span>
      ),
    },
    {
      header: 'Uploaded On',
      accessor: 'uploadDate',
      render: (m) => <span className="text-xs text-slate-500">{m.uploadDate}</span>,
    },
    {
      header: 'Action',
      render: (m) => (
        <a
          href={m.fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 px-3 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 text-slate-700 dark:text-slate-300 hover:text-blue-600 rounded-lg text-xs font-bold transition"
        >
          <Download className="w-3.5 h-3.5" />
          Download
        </a>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            Study Materials & Lecture Repositories
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Share chapter slides, lab manuals, reference notes, and recorded video lectures with students.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-md transition"
        >
          <Plus className="w-4 h-4" />
          Upload Study Material
        </button>
      </div>

      <DataTable
        columns={columns}
        data={materials}
        title="Course Material Directory"
        searchPlaceholder="Search notes by title or subject..."
      />

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Upload Course Notes / Slides
              </h3>
              <button onClick={() => setIsModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Material Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Unit 4: Graph Algorithms & Network Flow"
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
                  <label className="block text-xs font-semibold mb-1">File Format</label>
                  <select
                    value={form.fileType}
                    onChange={(e) => setForm({ ...form, fileType: e.target.value as any })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                  >
                    <option value="PDF">PDF Document</option>
                    <option value="PPT">PowerPoint Presentation (PPT)</option>
                    <option value="DOC">Word Document (DOCX)</option>
                    <option value="VIDEO">Recorded Lecture Video Link</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Estimated Size</label>
                  <input
                    type="text"
                    value={form.fileSize}
                    onChange={(e) => setForm({ ...form, fileSize: e.target.value })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Download / Cloud File URL</label>
                <input
                  type="url"
                  required
                  value={form.fileUrl}
                  onChange={(e) => setForm({ ...form, fileUrl: e.target.value })}
                  className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Chapter Summary & Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Key concepts covered in this module..."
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
                  Publish Material
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
