import React, { useState, useEffect } from 'react';
import { db } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { TimetableSlot, Department, Subject, Staff } from '../../types';
import {
  Calendar,
  Clock,
  Plus,
  Trash2,
  Building,
  UserCheck,
  BookOpen,
  X,
  AlertCircle,
} from 'lucide-react';

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];
const SLOTS = [
  { label: 'Period 1', time: '09:00 AM - 10:00 AM' },
  { label: 'Period 2', time: '10:00 AM - 11:00 AM' },
  { label: 'Period 3', time: '11:15 AM - 12:15 PM' },
  { label: 'Period 4', time: '01:15 PM - 02:15 PM' },
  { label: 'Period 5', time: '02:15 PM - 03:15 PM' },
  { label: 'Period 6', time: '03:30 PM - 04:30 PM' },
];

export const TimetableManagement: React.FC = () => {
  const { user } = useAuth();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [staffList, setStaffList] = useState<Staff[]>([]);

  const [selectedDept, setSelectedDept] = useState('dept-cse');
  const [selectedSem, setSelectedSem] = useState(5);
  const [selectedSection, setSelectedSection] = useState('A');

  const [slots, setSlots] = useState<TimetableSlot[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [slotForm, setSlotForm] = useState({
    dayOfWeek: 'MONDAY',
    startTime: '09:00 AM',
    endTime: '10:00 AM',
    subjectId: '',
    staffId: '',
    roomNumber: 'LH-301',
  });

  const loadData = () => {
    const depts = db.getDepartments();
    const subs = db.getSubjects();
    const stf = db.getStaff();
    setDepartments(depts);
    setSubjects(subs);
    setStaffList(stf);

    const s = db.getTimetableSlots({
      departmentId: selectedDept,
      semester: selectedSem,
      section: selectedSection,
    });
    setSlots(s);
  };

  useEffect(() => {
    loadData();
    const unsub = db.subscribe(loadData);
    return () => unsub();
  }, [selectedDept, selectedSem, selectedSection]);

  const handleOpenAdd = (day?: string, time?: { start: string; end: string }) => {
    setSlotForm({
      dayOfWeek: day || 'MONDAY',
      startTime: time ? time.start : '09:00 AM',
      endTime: time ? time.end : '10:00 AM',
      subjectId: subjects[0]?.id || '',
      staffId: staffList[0]?.id || '',
      roomNumber: 'LH-301',
    });
    setIsModalOpen(true);
  };

  const handleSaveSlot = (e: React.FormEvent) => {
    e.preventDefault();
    const sub = subjects.find((s) => s.id === slotForm.subjectId);
    const stf = staffList.find((s) => s.id === slotForm.staffId);
    const dept = departments.find((d) => d.id === selectedDept);

    const actor = {
      id: user?.id || 'admin-001',
      name: user?.fullName || 'Administrator',
      role: user?.role || 'ADMIN',
    };

    db.addTimetableSlot(
      {
        ...slotForm,
        departmentId: selectedDept,
        courseId: 'course-btech-cse',
        semester: selectedSem,
        section: selectedSection,
        subjectCode: sub?.code || 'CS501',
        subjectName: sub?.name || 'Subject',
        staffName: stf?.name || 'Faculty Member',
      },
      actor
    );

    setIsModalOpen(false);
    loadData();
  };

  const handleDeleteSlot = (id: string) => {
    const actor = {
      id: user?.id || 'admin-001',
      name: user?.fullName || 'Administrator',
      role: user?.role || 'ADMIN',
    };
    db.deleteTimetableSlot(id, actor);
    loadData();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            Master Timetable & Classroom Allocation
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Orchestrate weekly lecture periods, lab allocations, faculty schedules, and room availability.
          </p>
        </div>

        <button
          onClick={() => handleOpenAdd()}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-md transition"
        >
          <Plus className="w-4 h-4" />
          Add Schedule Slot
        </button>
      </div>

      {/* Filter Bar */}
      <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-wrap gap-4 items-center">
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
            Department
          </label>
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="text-xs px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          >
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
            Semester
          </label>
          <select
            value={selectedSem}
            onChange={(e) => setSelectedSem(Number(e.target.value))}
            className="text-xs px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
              <option key={s} value={s}>
                Semester {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
            Section
          </label>
          <select
            value={selectedSection}
            onChange={(e) => setSelectedSection(e.target.value)}
            className="text-xs px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
          >
            <option value="A">Section A</option>
            <option value="B">Section B</option>
          </select>
        </div>
      </div>

      {/* Visual Weekly Timetable Grid */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-600" />
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              Weekly Class Schedule Grid ({departments.find((d) => d.id === selectedDept)?.code} • Sem {selectedSem} • Sec {selectedSection})
            </span>
          </div>
          <span className="text-xs text-slate-400">Standard 50-60 min lecture blocks</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800">
                <th className="p-3 text-left font-bold text-slate-500 w-28 uppercase tracking-wider text-[10px]">
                  Day
                </th>
                {SLOTS.map((s, idx) => (
                  <th key={idx} className="p-3 text-left font-bold text-slate-700 dark:text-slate-300">
                    <p className="text-[11px] font-bold text-blue-600 dark:text-blue-400">{s.label}</p>
                    <p className="text-[10px] text-slate-400 font-mono font-normal">{s.time}</p>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {DAYS.map((day) => {
                const daySlots = slots.filter((sl) => sl.dayOfWeek === day);
                return (
                  <tr key={day} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition">
                    <td className="p-3 font-bold text-slate-900 dark:text-white bg-slate-50/40 dark:bg-slate-800/20">
                      {day}
                    </td>
                    {SLOTS.map((slot, sIdx) => {
                      const matched = daySlots.find(
                        (sl) => sl.startTime.split(' ')[0] === slot.time.split(' ')[0]
                      );

                      return (
                        <td key={sIdx} className="p-2 align-top h-24 border-l border-slate-100 dark:border-slate-800">
                          {matched ? (
                            <div className="h-full p-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 flex flex-col justify-between group relative">
                              <div>
                                <span className="text-[10px] font-mono font-bold text-blue-700 dark:text-blue-300 block">
                                  {matched.subjectCode}
                                </span>
                                <p className="font-bold text-[11px] text-slate-900 dark:text-white line-clamp-1">
                                  {matched.subjectName}
                                </p>
                                <p className="text-[10px] text-slate-500 mt-0.5 truncate">
                                  {matched.staffName}
                                </p>
                              </div>
                              <div className="flex items-center justify-between mt-1 text-[9px] text-slate-400">
                                <span>{matched.roomNumber}</span>
                                <button
                                  onClick={() => handleDeleteSlot(matched.id)}
                                  className="opacity-0 group-hover:opacity-100 text-rose-500 hover:text-rose-700 transition"
                                  title="Delete Slot"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              onClick={() =>
                                handleOpenAdd(day, {
                                  start: slot.time.split(' - ')[0],
                                  end: slot.time.split(' - ')[1],
                                })
                              }
                              className="w-full h-full rounded-xl border border-dashed border-slate-200 dark:border-slate-800 hover:border-blue-400 hover:bg-blue-50/20 flex items-center justify-center text-slate-300 dark:text-slate-700 hover:text-blue-500 transition"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Slot Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Assign Schedule Slot
              </h3>
              <button onClick={() => setIsModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSaveSlot} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Day of Week</label>
                  <select
                    value={slotForm.dayOfWeek}
                    onChange={(e) => setSlotForm({ ...slotForm, dayOfWeek: e.target.value })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                  >
                    {DAYS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Room / Hall</label>
                  <input
                    type="text"
                    required
                    value={slotForm.roomNumber}
                    onChange={(e) => setSlotForm({ ...slotForm, roomNumber: e.target.value })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Subject *</label>
                <select
                  value={slotForm.subjectId}
                  onChange={(e) => setSlotForm({ ...slotForm, subjectId: e.target.value })}
                  className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} - {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Teaching Faculty *</label>
                <select
                  value={slotForm.staffId}
                  onChange={(e) => setSlotForm({ ...slotForm, staffId: e.target.value })}
                  className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                >
                  {staffList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.designation})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Start Time</label>
                  <input
                    type="text"
                    value={slotForm.startTime}
                    onChange={(e) => setSlotForm({ ...slotForm, startTime: e.target.value })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">End Time</label>
                  <input
                    type="text"
                    value={slotForm.endTime}
                    onChange={(e) => setSlotForm({ ...slotForm, endTime: e.target.value })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-mono"
                  />
                </div>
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
                  Save Slot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
