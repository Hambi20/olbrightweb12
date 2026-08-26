import React, { useCallback, useEffect, useState } from 'react';
import { Calendar, Clock, DoorOpen, Loader2, RefreshCw, User, BookOpen } from 'lucide-react';
import { safeFetchJson } from '../lib/api';
import type { DayOfWeek, TimetableEntry } from '../types';

interface Props {
  studentId: string;
  phone: string;
  studentName: string;
}

export const StudentTimetablePortal: React.FC<Props> = ({ studentId, phone, studentName }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [schedule, setSchedule] = useState<TimetableEntry[]>([]);
  const [sections, setSections] = useState<any[]>([]);

  const fetchSchedule = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await safeFetchJson(
        `/api/student/timetable?studentId=${encodeURIComponent(studentId)}&phone=${encodeURIComponent(phone)}`
      );
      setSchedule(res.timetable || []);
      setSections(res.sections || []);
    } catch (err: any) {
      setError(err.message || 'Unable to load class schedule.');
    } finally {
      setLoading(false);
    }
  }, [studentId, phone]);

  useEffect(() => {
    void fetchSchedule();
  }, [fetchSchedule]);

  const daysList: DayOfWeek[] = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center text-slate-400">
        <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#C59B27]" />
        <p className="mt-2 text-xs font-semibold">Retrieving your weekly class schedule and room allocations...</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-base font-extrabold text-white flex items-center gap-2">
            <Calendar className="h-5 w-5 text-[#C59B27]" />
            <span>Class Timetable & Room Directory</span>
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Weekly lecture timetable for enrolled sections for <b className="text-slate-200">{studentName}</b>.
          </p>
        </div>

        <button
          onClick={() => void fetchSchedule()}
          className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-300 hover:bg-slate-700"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh Schedule
        </button>
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs font-bold text-rose-400">
          {error}
        </div>
      ) : schedule.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-8 text-center text-slate-400">
          <BookOpen className="mx-auto h-8 w-8 text-slate-600" />
          <h4 className="mt-2 text-sm font-bold text-slate-300">No Timetable Slots Assigned Yet</h4>
          <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
            Your registered class section has not been assigned a physical room slot for this term yet. Please check back after campus administration completes room allocation.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {daysList.map(day => {
            const daySlots = schedule.filter(s => s.dayOfWeek === day);
            if (daySlots.length === 0) return null;

            return (
              <div key={day} className="rounded-xl border border-slate-800 bg-slate-950 p-4 shadow-md space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <h4 className="text-xs font-extrabold text-[#C59B27] uppercase tracking-wider">{day}</h4>
                  <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-bold text-slate-300">
                    {daySlots.length} Class{daySlots.length > 1 ? 'es' : ''}
                  </span>
                </div>

                <div className="space-y-3">
                  {daySlots.map(slot => (
                    <div key={slot.id} className="rounded-xl border border-slate-800 bg-slate-900/80 p-3 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <span className="rounded bg-blue-500/20 px-2 py-0.5 text-[10px] font-mono font-bold text-blue-300 border border-blue-500/30">
                          {slot.courseCode}
                        </span>
                        <span className="text-[10px] font-bold text-slate-400">
                          {slot.sectionCode}
                        </span>
                      </div>

                      <h5 className="font-bold text-white text-xs">{slot.courseName}</h5>

                      <div className="space-y-1 text-[11px] text-slate-300">
                        <div className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-[#C59B27]" />
                          <span className="font-semibold">{slot.startTime} – {slot.endTime}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <DoorOpen className="h-3.5 w-3.5 text-sky-400" />
                          <span>Room: <b>{slot.roomName}</b> ({slot.roomCode || 'N/A'})</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5 text-purple-400" />
                          <span>Instructor: <b>{slot.instructorName}</b></span>
                        </div>
                      </div>

                      {slot.remarks && (
                        <p className="rounded bg-slate-950 p-1.5 text-[10px] text-amber-300/90 border border-amber-500/20">
                          Note: {slot.remarks}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
