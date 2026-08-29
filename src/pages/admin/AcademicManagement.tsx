import React, { useState, useEffect } from 'react';
import { db } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { Department, Course, Subject } from '../../types';
import { DataTable, Column } from '../../components/common/DataTable';
import {
  GraduationCap,
  Building,
  BookOpen,
  Plus,
  Edit2,
  X,
  Layers,
} from 'lucide-react';

export const AcademicManagement: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'depts' | 'courses' | 'subjects'>('depts');

  const [departments, setDepartments] = useState<Department[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);

  // Modal State
  const [isDeptModalOpen, setIsDeptModalOpen] = useState(false);
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);

  // Forms
  const [deptForm, setDeptForm] = useState({
    name: '',
    code: '',
    description: '',
    headOfDepartment: '',
  });

  const [subjectForm, setSubjectForm] = useState({
    code: '',
    name: '',
    credits: 4,
    semesterNumber: 5,
    departmentId: '',
    courseId: '',
    type: 'THEORY' as Subject['type'],
    assignedStaffName: '',
  });

  const loadData = () => {
    setDepartments(db.getDepartments());
    setCourses(db.getCourses());
    setSubjects(db.getSubjects());
  };

  useEffect(() => {
    loadData();
    const unsub = db.subscribe(loadData);
    return () => unsub();
  }, []);

  const handleSaveDept = (e: React.FormEvent) => {
    e.preventDefault();
    const actor = {
      id: user?.id || 'admin-001',
      name: user?.fullName || 'Administrator',
      role: user?.role || 'ADMIN',
    };
    db.addDepartment(
      {
        ...deptForm,
        totalStudents: 0,
        totalFaculty: 0,
        createdAt: new Date().toISOString(),
      },
      actor
    );
    setIsDeptModalOpen(false);
    loadData();
  };

  const handleSaveSubject = (e: React.FormEvent) => {
    e.preventDefault();
    const dept = departments.find((d) => d.id === subjectForm.departmentId);
    const crs = courses.find((c) => c.id === subjectForm.courseId);
    const actor = {
      id: user?.id || 'admin-001',
      name: user?.fullName || 'Administrator',
      role: user?.role || 'ADMIN',
    };

    db.addSubject(
      {
        ...subjectForm,
        semesterId: `sem-${subjectForm.semesterNumber}`,
        departmentName: dept?.name || '',
        courseName: crs?.name || '',
      },
      actor
    );
    setIsSubjectModalOpen(false);
    loadData();
  };

  const deptColumns: Column<Department>[] = [
    {
      header: 'Department',
      render: (d) => (
        <div>
          <p className="text-xs font-bold text-slate-900 dark:text-white">{d.name}</p>
          <p className="text-[11px] text-slate-500">{d.description}</p>
        </div>
      ),
    },
    {
      header: 'Code',
      accessor: 'code',
      render: (d) => (
        <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300">
          {d.code}
        </span>
      ),
    },
    {
      header: 'Head of Department',
      accessor: 'headOfDepartment',
      render: (d) => <span className="text-xs font-semibold">{d.headOfDepartment}</span>,
    },
  ];

  const courseColumns: Column<Course>[] = [
    {
      header: 'Degree Course Name',
      render: (c) => (
        <div>
          <p className="text-xs font-bold text-slate-900 dark:text-white">{c.name}</p>
          <p className="text-[11px] text-slate-500">{c.departmentName}</p>
        </div>
      ),
    },
    {
      header: 'Code',
      accessor: 'code',
      render: (c) => <span className="text-xs font-bold font-mono">{c.code}</span>,
    },
    {
      header: 'Duration & Semesters',
      render: (c) => (
        <span className="text-xs text-slate-700 dark:text-slate-300">
          {c.durationYears} Years ({c.totalSemesters} Semesters)
        </span>
      ),
    },
  ];

  const subjectColumns: Column<Subject>[] = [
    {
      header: 'Subject Code & Name',
      render: (s) => (
        <div>
          <span className="text-xs font-bold font-mono text-blue-600 dark:text-blue-400 mr-2">
            {s.code}
          </span>
          <span className="text-xs font-bold text-slate-900 dark:text-white">
            {s.name}
          </span>
        </div>
      ),
    },
    {
      header: 'Department / Sem',
      render: (s) => (
        <span className="text-xs text-slate-600 dark:text-slate-400">
          {s.departmentName.split(' ')[0]} • Sem {s.semesterNumber}
        </span>
      ),
    },
    {
      header: 'Type',
      render: (s) => (
        <span
          className={`text-[10px] font-bold px-2 py-0.5 rounded ${
            s.type === 'LAB'
              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
              : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
          }`}
        >
          {s.type}
        </span>
      ),
    },
    {
      header: 'Credits',
      accessor: 'credits',
      render: (s) => <span className="text-xs font-bold">{s.credits} Credits</span>,
    },
    {
      header: 'Assigned Faculty',
      render: (s) => (
        <span className="text-xs text-slate-700 dark:text-slate-300">
          {s.assignedStaffName || 'Unassigned'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            Academic Structure & Curricula
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Configure institutional departments, degree courses, syllabus subjects, and credit schemes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'depts' && (
            <button
              onClick={() => {
                setDeptForm({ name: '', code: '', description: '', headOfDepartment: '' });
                setIsDeptModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-md transition"
            >
              <Plus className="w-4 h-4" />
              Add Department
            </button>
          )}

          {activeTab === 'subjects' && (
            <button
              onClick={() => {
                setSubjectForm({
                  code: 'CS507',
                  name: '',
                  credits: 4,
                  semesterNumber: 5,
                  departmentId: departments[0]?.id || '',
                  courseId: courses[0]?.id || '',
                  type: 'THEORY',
                  assignedStaffName: 'Dr. Rajesh Kumar',
                });
                setIsSubjectModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-md transition"
            >
              <Plus className="w-4 h-4" />
              Add Subject
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-4">
        <button
          onClick={() => setActiveTab('depts')}
          className={`pb-3 text-xs font-bold flex items-center gap-2 border-b-2 transition ${
            activeTab === 'depts'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <Building className="w-4 h-4" />
          Departments ({departments.length})
        </button>
        <button
          onClick={() => setActiveTab('courses')}
          className={`pb-3 text-xs font-bold flex items-center gap-2 border-b-2 transition ${
            activeTab === 'courses'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          Degree Courses ({courses.length})
        </button>
        <button
          onClick={() => setActiveTab('subjects')}
          className={`pb-3 text-xs font-bold flex items-center gap-2 border-b-2 transition ${
            activeTab === 'subjects'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          Subject Syllabus ({subjects.length})
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'depts' && (
        <DataTable
          columns={deptColumns}
          data={departments}
          title="Departments of Study"
          searchPlaceholder="Search departments..."
        />
      )}

      {activeTab === 'courses' && (
        <DataTable
          columns={courseColumns}
          data={courses}
          title="Academic Degree Programs"
          searchPlaceholder="Search courses..."
        />
      )}

      {activeTab === 'subjects' && (
        <DataTable
          columns={subjectColumns}
          data={subjects}
          title="Curriculum Subjects Directory"
          searchPlaceholder="Search subjects by name or code..."
        />
      )}

      {/* Add Department Modal */}
      {isDeptModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Create New Department
              </h3>
              <button onClick={() => setIsDeptModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleSaveDept} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Department Name</label>
                <input
                  type="text"
                  required
                  value={deptForm.name}
                  onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
                  placeholder="e.g. Chemical Engineering"
                  className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Department Code</label>
                <input
                  type="text"
                  required
                  value={deptForm.code}
                  onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })}
                  placeholder="e.g. CHEM"
                  className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Head of Department (HOD)</label>
                <input
                  type="text"
                  required
                  value={deptForm.headOfDepartment}
                  onChange={(e) => setDeptForm({ ...deptForm, headOfDepartment: e.target.value })}
                  placeholder="e.g. Dr. N. Sundar, Ph.D."
                  className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsDeptModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-bold text-white bg-blue-600 rounded-lg"
                >
                  Save Department
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Subject Modal */}
      {isSubjectModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Add Curriculum Subject
              </h3>
              <button onClick={() => setIsSubjectModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleSaveSubject} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Subject Code *</label>
                  <input
                    type="text"
                    required
                    value={subjectForm.code}
                    onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Credits</label>
                  <input
                    type="number"
                    min="1"
                    max="6"
                    value={subjectForm.credits}
                    onChange={(e) => setSubjectForm({ ...subjectForm, credits: Number(e.target.value) })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Subject Title *</label>
                <input
                  type="text"
                  required
                  value={subjectForm.name}
                  onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
                  placeholder="e.g. Distributed Cloud Computing"
                  className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Department</label>
                  <select
                    value={subjectForm.departmentId}
                    onChange={(e) => setSubjectForm({ ...subjectForm, departmentId: e.target.value })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Semester</label>
                  <select
                    value={subjectForm.semesterNumber}
                    onChange={(e) => setSubjectForm({ ...subjectForm, semesterNumber: Number(e.target.value) })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                      <option key={s} value={s}>
                        Semester {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsSubjectModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-bold text-white bg-blue-600 rounded-lg"
                >
                  Add Subject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
