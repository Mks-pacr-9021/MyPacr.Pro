import React, { useState, useEffect } from 'react';
import { db } from '../../services/db';
import { TimetableSlot } from '../../types';
import { Calendar, Clock, MapPin, Sparkles } from 'lucide-react';

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'] as const;
const PERIODS = [
  { period: 1, time: '09:00 AM - 10:00 AM' },
  { period: 2, time: '10:00 AM - 11:00 AM' },
  { period: 3, time: '11:15 AM - 12:15 PM' },
  { period: 4, time: '01:15 PM - 02:15 PM' },
  { period: 5, time: '02:15 PM - 03:15 PM' },
  { period: 6, time: '03:30 PM - 04:30 PM' },
];

export const StudentTimetable: React.FC = () => {
  const [slots, setSlots] = useState<TimetableSlot[]>([]);

  useEffect(() => {
    setSlots(db.getTimetableSlots());
  }, []);

  const getSlot = (day: string, period: number) => {
    return slots.find((s) => s.dayOfWeek === day && s.periodNumber === period);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
          Class Schedule & Lecture Timetable
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Weekly class grid for Semester 5 - Section A (Computer Science & Engineering).
        </p>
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
                        <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/60 text-left">
                          <p className="text-[11px] font-bold text-blue-900 dark:text-blue-200">
                            {slot.subjectCode}
                          </p>
                          <p className="text-[10px] text-slate-600 dark:text-slate-400 line-clamp-1">
                            {slot.subjectName}
                          </p>
                          <div className="flex items-center justify-between text-[9px] text-blue-700 dark:text-blue-300 mt-1 font-semibold">
                            <span>{slot.roomNumber}</span>
                            <span>{slot.staffName.split(' ')[1] || 'Staff'}</span>
                          </div>
                        </div>
                      ) : (
                        <div className="p-3 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-slate-300 dark:text-slate-700 text-[10px]">
                          Break / Study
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
