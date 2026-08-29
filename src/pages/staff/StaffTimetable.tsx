import React, { useState, useEffect } from 'react';
import { db } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { TimetableSlot } from '../../types';
import { Calendar, Clock, MapPin, CheckSquare, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'] as const;
const PERIODS = [
  { period: 1, time: '09:00 AM - 10:00 AM' },
  { period: 2, time: '10:00 AM - 11:00 AM' },
  { period: 3, time: '11:15 AM - 12:15 PM' },
  { period: 4, time: '01:15 PM - 02:15 PM' },
  { period: 5, time: '02:15 PM - 03:15 PM' },
  { period: 6, time: '03:30 PM - 04:30 PM' },
];

export const StaffTimetable: React.FC = () => {
  const { user } = useAuth();
  const [slots, setSlots] = useState<TimetableSlot[]>([]);

  useEffect(() => {
    const all = db.getTimetableSlots();
    // Filter slots for this staff or show department slots
    const mySlots = all.filter(
      (s) =>
        s.staffId === user?.id ||
        s.staffName.toLowerCase().includes(user?.fullName.split(' ')[1]?.toLowerCase() || 'rajesh')
    );
    setSlots(mySlots.length > 0 ? mySlots : all.slice(0, 10));
  }, [user]);

  const getSlot = (day: string, period: number) => {
    return slots.find((s) => s.dayOfWeek === day && s.periodNumber === period);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            My Teaching Timetable & Lecture Schedule
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Weekly designated lectures, tutorial sessions, and laboratory assignments.
          </p>
        </div>

        <Link
          to="/staff/attendance"
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-md transition"
        >
          <CheckSquare className="w-4 h-4" />
          Mark Today's Attendance
        </Link>
      </div>

      {/* Grid */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-x-auto p-4">
        <table className="w-full min-w-[700px] border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800">
              <th className="p-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider w-32 bg-slate-50 dark:bg-slate-800/40 rounded-tl-xl">
                Day / Period
              </th>
              {PERIODS.map((p) => (
                <th
                  key={p.period}
                  className="p-3 text-center text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  <div>Period {p.period}</div>
                  <div className="text-[10px] text-slate-400 font-normal">{p.time}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {DAYS.map((day) => (
              <tr key={day} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                <td className="p-3 text-xs font-black text-slate-900 dark:text-white bg-slate-50/70 dark:bg-slate-800/40 uppercase">
                  {day}
                </td>
                {PERIODS.map((p) => {
                  const slot = getSlot(day, p.period);
                  return (
                    <td key={p.period} className="p-2 align-top text-center min-w-[120px]">
                      {slot ? (
                        <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/60 text-left">
                          <p className="text-[11px] font-bold text-indigo-900 dark:text-indigo-200">
                            {slot.subjectCode}
                          </p>
                          <p className="text-[10px] text-slate-600 dark:text-slate-400 line-clamp-1">
                            {slot.subjectName}
                          </p>
                          <div className="flex items-center justify-between text-[9px] text-indigo-700 dark:text-indigo-300 mt-1 font-semibold">
                            <span>{slot.roomNumber}</span>
                            <span>Sec {slot.section}</span>
                          </div>
                        </div>
                      ) : (
                        <div className="p-3 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-slate-300 dark:text-slate-700 text-[10px]">
                          Free Slot
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
