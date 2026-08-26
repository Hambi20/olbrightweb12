import React, { useCallback, useEffect, useState } from 'react';
import { 
  Building2, 
  Calendar, 
  CheckCircle, 
  Clock, 
  DoorOpen, 
  Filter, 
  Info, 
  Layers, 
  Loader2, 
  Plus, 
  AlertTriangle, 
  Trash2, 
  User, 
  X,
  BookOpen
} from 'lucide-react';
import { safeFetchJson } from '../lib/api';
import type { AcademicRoom, DayOfWeek, InstructorWorkloadSummary, RoomType, TimetableEntry } from '../types';

export const TimetableModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'TIMETABLE' | 'ROOMS' | 'WORKLOAD'>('TIMETABLE');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Filtering states
  const [selectedCampus, setSelectedCampus] = useState<string>('');
  const [selectedDay, setSelectedDay] = useState<string>('');
  const [selectedSemester, setSelectedSemester] = useState<string>('');

  // Data states
  const [timetable, setTimetable] = useState<TimetableEntry[]>([]);
  const [rooms, setRooms] = useState<AcademicRoom[]>([]);
  const [workloads, setWorkloads] = useState<InstructorWorkloadSummary[]>([]);
  const [sectionsOptions, setSectionsOptions] = useState<any[]>([]);
  const [instructorsOptions, setInstructorsOptions] = useState<any[]>([]);

  // Modals
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showRoomModal, setShowRoomModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [conflictError, setConflictError] = useState<string | null>(null);

  // Form states for scheduling
  const [schedForm, setSchedForm] = useState({
    campusId: 'dire_dawa',
    academicYear: '2025/2026',
    semester: '1',
    sectionId: '',
    instructorId: '',
    roomId: '',
    dayOfWeek: 'MONDAY' as DayOfWeek,
    startTime: '08:30',
    endTime: '11:00',
    remarks: ''
  });

  // Form states for rooms
  const [roomForm, setRoomForm] = useState({
    code: '',
    name: '',
    campusId: 'dire_dawa',
    building: '',
    floor: '',
    capacity: 40,
    type: 'CLASSROOM' as RoomType,
    facilitiesStr: 'Projector, Whiteboard',
    active: true
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const queryStr = selectedCampus ? `?campusId=${selectedCampus}` : '';
      
      const [ttRes, roomRes, workRes, secRes, instRes] = await Promise.all([
        safeFetchJson(`/api/admin/timetable${queryStr}`),
        safeFetchJson(`/api/admin/rooms${queryStr}`),
        safeFetchJson(`/api/admin/instructors/workload${queryStr}`),
        safeFetchJson('/api/admin/sections'),
        safeFetchJson('/api/admin/instructors')
      ]);

      setTimetable(ttRes.timetable || []);
      setRooms(roomRes.rooms || []);
      setWorkloads(workRes.workloads || []);
      setSectionsOptions(secRes.sections || []);
      setInstructorsOptions(instRes.instructors || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load timetable and schedule data.');
    } finally {
      setLoading(false);
    }
  }, [selectedCampus]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // Handle Create Timetable Slot
  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setConflictError(null);
    try {
      const res = await safeFetchJson('/api/admin/timetable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(schedForm)
      });

      if (res.timetable) {
        setSuccessMsg(`Class section schedule created successfully.`);
        setShowScheduleModal(false);
        void loadData();
      }
    } catch (err: any) {
      setConflictError(err.message || 'Schedule conflict or validation error occurred.');
    } finally {
      setSaving(false);
    }
  };

  // Handle Delete Timetable Slot
  const handleDeleteSchedule = async (id: string, code: string) => {
    if (!window.confirm(`Are you sure you want to remove the schedule for ${code}?`)) return;
    try {
      await safeFetchJson(`/api/admin/timetable/${id}`, { method: 'DELETE' });
      setSuccessMsg(`Schedule slot removed.`);
      void loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to delete schedule slot.');
    }
  };

  // Handle Create Room
  const handleSaveRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const facilities = roomForm.facilitiesStr.split(',').map(f => f.trim()).filter(Boolean);
      await safeFetchJson('/api/admin/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...roomForm,
          facilities
        })
      });

      setSuccessMsg(`Physical room ${roomForm.code} created successfully.`);
      setShowRoomModal(false);
      void loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to save room details.');
    } finally {
      setSaving(false);
    }
  };

  // Filtered timetable
  const filteredTimetable = timetable.filter(tt => {
    if (selectedDay && tt.dayOfWeek !== selectedDay) return false;
    if (selectedSemester && tt.semester !== selectedSemester) return false;
    return true;
  });

  const daysList: DayOfWeek[] = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-[#002244]">Academic Timetable & Faculty Workload</h1>
            <p className="mt-1 text-xs text-slate-600">
              Centralized class scheduling engine, physical room allocator, conflict validator, and instructor workload auditor.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                setSchedForm({
                  campusId: selectedCampus || 'dire_dawa',
                  academicYear: '2025/2026',
                  semester: '1',
                  sectionId: sectionsOptions[0]?.id || '',
                  instructorId: instructorsOptions[0]?.id || '',
                  roomId: rooms[0]?.id || '',
                  dayOfWeek: 'MONDAY',
                  startTime: '08:30',
                  endTime: '11:00',
                  remarks: ''
                });
                setConflictError(null);
                setShowScheduleModal(true);
              }}
              className="flex items-center gap-1.5 rounded-xl bg-[#002244] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#001830]"
            >
              <Plus className="h-4 w-4" /> Schedule Class Section
            </button>
            <button
              onClick={() => setShowRoomModal(true)}
              className="flex items-center gap-1.5 rounded-xl bg-[#C59B27] px-4 py-2.5 text-xs font-bold text-[#002244] transition hover:bg-[#b08820]"
            >
              <DoorOpen className="h-4 w-4" /> Add Physical Room
            </button>
          </div>
        </div>

        {/* Global Notifications */}
        {successMsg && (
          <div className="mt-4 flex items-center justify-between rounded-xl bg-emerald-50 p-3 text-xs font-bold text-emerald-800 border border-emerald-200">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
            <button onClick={() => setSuccessMsg('')} className="text-emerald-700 hover:text-emerald-900"><X className="h-4 w-4" /></button>
          </div>
        )}

        {error && (
          <div className="mt-4 flex items-center justify-between rounded-xl bg-red-50 p-3 text-xs font-bold text-red-800 border border-red-200">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
            <button onClick={() => setError('')} className="text-red-700 hover:text-red-900"><X className="h-4 w-4" /></button>
          </div>
        )}

        {/* Primary Sub-Tabs */}
        <div className="mt-6 flex border-b border-slate-200 text-xs font-bold">
          <button
            onClick={() => setActiveTab('TIMETABLE')}
            className={`flex items-center gap-2 border-b-2 px-4 py-3 transition ${
              activeTab === 'TIMETABLE'
                ? 'border-[#002244] text-[#002244]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Calendar className="h-4 w-4" /> Master Timetable Grid ({filteredTimetable.length})
          </button>
          <button
            onClick={() => setActiveTab('ROOMS')}
            className={`flex items-center gap-2 border-b-2 px-4 py-3 transition ${
              activeTab === 'ROOMS'
                ? 'border-[#002244] text-[#002244]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Building2 className="h-4 w-4" /> Physical Rooms & Labs ({rooms.length})
          </button>
          <button
            onClick={() => setActiveTab('WORKLOAD')}
            className={`flex items-center gap-2 border-b-2 px-4 py-3 transition ${
              activeTab === 'WORKLOAD'
                ? 'border-[#002244] text-[#002244]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <User className="h-4 w-4" /> Instructor Workload ({workloads.length})
          </button>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="flex items-center gap-1 font-bold text-slate-700">
            <Filter className="h-3.5 w-3.5" /> Filters:
          </span>
          <select
            value={selectedCampus}
            onChange={e => setSelectedCampus(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#002244]"
          >
            <option value="">All Campuses</option>
            <option value="dire_dawa">Dire Dawa Campus</option>
            <option value="nekemte">Nekemte Campus</option>
            <option value="harar">Harar Campus</option>
            <option value="adama">Adama Campus</option>
          </select>

          {activeTab === 'TIMETABLE' && (
            <>
              <select
                value={selectedDay}
                onChange={e => setSelectedDay(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#002244]"
              >
                <option value="">All Days of Week</option>
                {daysList.map(d => <option key={d} value={d}>{d}</option>)}
              </select>

              <select
                value={selectedSemester}
                onChange={e => setSelectedSemester(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#002244]"
              >
                <option value="">All Semesters</option>
                <option value="1">Semester 1</option>
                <option value="2">Semester 2</option>
              </select>
            </>
          )}
        </div>

        <button
          onClick={() => void loadData()}
          disabled={loading}
          className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin inline mr-1" /> : null} Refresh Data
        </button>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-500">
          <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#002244]" />
          <p className="mt-2 text-xs font-semibold">Loading institutional timetable and room structures...</p>
        </div>
      ) : activeTab === 'TIMETABLE' ? (
        /* MASTER TIMETABLE VIEW */
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {daysList.map(day => {
              const daySlots = filteredTimetable.filter(tt => tt.dayOfWeek === day);
              return (
                <div key={day} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <h3 className="font-extrabold text-[#002244] text-xs uppercase tracking-wide">{day}</h3>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                      {daySlots.length} Class Slots
                    </span>
                  </div>

                  <div className="mt-3 space-y-3">
                    {daySlots.length === 0 ? (
                      <p className="py-4 text-center text-xs text-slate-400 italic">No scheduled sections</p>
                    ) : (
                      daySlots.map(slot => (
                        <div key={slot.id} className="relative rounded-xl border border-slate-200 bg-slate-50/60 p-3 transition hover:border-[#002244]">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="rounded bg-[#002244] px-1.5 py-0.5 text-[10px] font-mono font-bold text-white">
                                {slot.sectionCode}
                              </span>
                              <h4 className="mt-1 font-bold text-slate-900 text-xs">{slot.courseName}</h4>
                            </div>
                            <button
                              onClick={() => void handleDeleteSchedule(slot.id, slot.sectionCode)}
                              className="text-slate-400 hover:text-red-600"
                              title="Delete schedule slot"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="mt-2.5 space-y-1 text-[11px] text-slate-600">
                            <div className="flex items-center gap-1.5">
                              <Clock className="h-3.5 w-3.5 text-[#C59B27]" />
                              <span className="font-semibold text-slate-800">{slot.startTime} – {slot.endTime}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <DoorOpen className="h-3.5 w-3.5 text-blue-600" />
                              <span>Room: <b>{slot.roomName}</b> ({slot.roomCode || 'N/A'})</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <User className="h-3.5 w-3.5 text-purple-600" />
                              <span>Instructor: <b>{slot.instructorName}</b></span>
                            </div>
                          </div>

                          {slot.remarks && (
                            <p className="mt-2 rounded bg-amber-50 p-1.5 text-[10px] text-amber-800 border border-amber-200/50">
                              <b>Note:</b> {slot.remarks}
                            </p>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : activeTab === 'ROOMS' ? (
        /* PHYSICAL ROOMS REGISTRY VIEW */
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h2 className="font-extrabold text-[#002244] text-sm">Physical Room & Laboratory Directory</h2>
              <p className="text-xs text-slate-500">Configured classrooms, computing labs, and lecture halls across campuses.</p>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-700">
                <tr>
                  <th className="p-3">Room Code</th>
                  <th className="p-3">Name & Location</th>
                  <th className="p-3">Campus</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Capacity</th>
                  <th className="p-3">Facilities</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {rooms.map(room => (
                  <tr key={room.id} className="hover:bg-slate-50">
                    <td className="p-3 font-mono font-bold text-[#002244]">{room.code}</td>
                    <td className="p-3">
                      <b>{room.name}</b>
                      <div className="text-[11px] text-slate-500">{room.building || 'Main Block'} · {room.floor || 'G-Floor'}</div>
                    </td>
                    <td className="p-3 uppercase font-semibold text-slate-600">{room.campusId.replace('_', ' ')}</td>
                    <td className="p-3">
                      <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-800 border border-blue-200">
                        {room.type}
                      </span>
                    </td>
                    <td className="p-3 font-semibold">{room.capacity} seats</td>
                    <td className="p-3 max-w-xs truncate text-[11px] text-slate-600">
                      {(room.facilities || []).join(', ') || 'Standard Whiteboard'}
                    </td>
                    <td className="p-3">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        room.active ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {room.active ? 'ACTIVE' : 'INACTIVE'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* INSTRUCTOR WORKLOAD VIEW */
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <div>
              <h2 className="font-extrabold text-[#002244] text-sm">Faculty Workload & Credit Hour Audit</h2>
              <p className="text-xs text-slate-500">Calculated from actual assigned class sections and active timetable slots.</p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-800 border border-amber-200">
              <Info className="h-3.5 w-3.5" /> REQUIRES POLICY CONFIRMATION
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-700">
                <tr>
                  <th className="p-3">Instructor</th>
                  <th className="p-3">Campus / Dept</th>
                  <th className="p-3">Assigned Courses</th>
                  <th className="p-3">Sections</th>
                  <th className="p-3">Teaching Days</th>
                  <th className="p-3">Weekly Hours</th>
                  <th className="p-3">Credit Hours</th>
                  <th className="p-3">Institutional Policy Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {workloads.map(w => (
                  <tr key={w.instructorId} className="hover:bg-slate-50">
                    <td className="p-3">
                      <b className="text-[#002244]">{w.instructorName}</b>
                      <div className="text-[11px] text-slate-500">ID: {w.staffId} · {w.qualification}</div>
                    </td>
                    <td className="p-3">
                      <span className="font-semibold text-slate-700">{w.department}</span>
                      <div className="text-[11px] uppercase text-slate-500">{w.campusId.replace('_', ' ')}</div>
                    </td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-1">
                        {w.assignedCourses.map(c => (
                          <span key={c.code} className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-mono font-bold text-slate-700">
                            {c.code}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-3 font-semibold text-slate-900">{w.assignedSectionsCount} sections</td>
                    <td className="p-3">
                      <div className="text-[11px] font-medium text-slate-700">
                        {w.teachingDays.join(', ') || 'None scheduled'}
                      </div>
                    </td>
                    <td className="p-3 font-bold text-[#002244]">{w.weeklyTeachingHours} hrs/wk</td>
                    <td className="p-3 font-extrabold text-[#C59B27]">{w.totalCreditHours} Cr.Hrs</td>
                    <td className="p-3">
                      <span className="inline-block rounded bg-amber-50 px-2 py-0.5 text-[10px] font-extrabold text-amber-800 border border-amber-200" title={w.policyNote}>
                        {w.policyComplianceStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: Schedule Class Section */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-[#002244] text-base">Schedule Class Section Slot</h3>
              <button onClick={() => setShowScheduleModal(false)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
            </div>

            {conflictError && (
              <div className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-xs font-bold text-red-800 border border-red-200">
                <AlertTriangle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
                <div>
                  <span className="font-extrabold uppercase tracking-wide text-red-900 block">Schedule Conflict Detected:</span>
                  <span>{conflictError}</span>
                </div>
              </div>
            )}

            <form onSubmit={handleSaveSchedule} className="mt-4 space-y-4 text-xs">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="font-bold text-slate-700">Campus</label>
                  <select
                    value={schedForm.campusId}
                    onChange={e => setSchedForm({ ...schedForm, campusId: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#002244]"
                    required
                  >
                    <option value="dire_dawa">Dire Dawa Campus</option>
                    <option value="nekemte">Nekemte Campus</option>
                    <option value="harar">Harar Campus</option>
                    <option value="adama">Adama Campus</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700">Day of Week</label>
                  <select
                    value={schedForm.dayOfWeek}
                    onChange={e => setSchedForm({ ...schedForm, dayOfWeek: e.target.value as DayOfWeek })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#002244]"
                    required
                  >
                    {daysList.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700">Target Class Section</label>
                <select
                  value={schedForm.sectionId}
                  onChange={e => {
                    const sec = sectionsOptions.find(s => s.id === e.target.value);
                    setSchedForm({
                      ...schedForm,
                      sectionId: e.target.value,
                      instructorId: sec?.instructorId || schedForm.instructorId
                    });
                  }}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#002244]"
                  required
                >
                  <option value="">Select Class Section...</option>
                  {sectionsOptions.map(sec => (
                    <option key={sec.id} value={sec.id}>
                      {sec.sectionCode} – {sec.courseName} ({sec.shift})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="font-bold text-slate-700">Instructor</label>
                  <select
                    value={schedForm.instructorId}
                    onChange={e => setSchedForm({ ...schedForm, instructorId: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#002244]"
                    required
                  >
                    <option value="">Select Instructor...</option>
                    {instructorsOptions.map(inst => (
                      <option key={inst.id} value={inst.id}>
                        {inst.fullName} ({inst.department || 'Faculty'})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700">Allocated Room</label>
                  <select
                    value={schedForm.roomId}
                    onChange={e => setSchedForm({ ...schedForm, roomId: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#002244]"
                    required
                  >
                    <option value="">Select Room...</option>
                    {rooms.map(rm => (
                      <option key={rm.id} value={rm.id}>
                        {rm.code} – {rm.name} (Cap: {rm.capacity})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="font-bold text-slate-700">Start Time (24h or 12h)</label>
                  <input
                    type="text"
                    placeholder="08:30 or 08:30 AM"
                    value={schedForm.startTime}
                    onChange={e => setSchedForm({ ...schedForm, startTime: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#002244]"
                    required
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700">End Time (24h or 12h)</label>
                  <input
                    type="text"
                    placeholder="11:00 or 11:00 AM"
                    value={schedForm.endTime}
                    onChange={e => setSchedForm({ ...schedForm, endTime: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#002244]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700">Remarks / Instructions (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Practical lab session in Computer Lab 2"
                  value={schedForm.remarks}
                  onChange={e => setSchedForm({ ...schedForm, remarks: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#002244]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowScheduleModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#002244] px-5 py-2 font-bold text-white hover:bg-[#001830] disabled:opacity-50"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin inline mr-1" /> : null} Save Schedule Slot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Register Physical Room */}
      {showRoomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-[#002244] text-base">Register Physical Room</h3>
              <button onClick={() => setShowRoomModal(false)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
            </div>

            <form onSubmit={handleSaveRoom} className="mt-4 space-y-4 text-xs">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="font-bold text-slate-700">Room Code</label>
                  <input
                    type="text"
                    placeholder="e.g. DD-H301"
                    value={roomForm.code}
                    onChange={e => setRoomForm({ ...roomForm, code: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 font-mono font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#002244]"
                    required
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700">Campus</label>
                  <select
                    value={roomForm.campusId}
                    onChange={e => setRoomForm({ ...roomForm, campusId: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#002244]"
                    required
                  >
                    <option value="dire_dawa">Dire Dawa Campus</option>
                    <option value="nekemte">Nekemte Campus</option>
                    <option value="harar">Harar Campus</option>
                    <option value="adama">Adama Campus</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700">Room Name</label>
                <input
                  type="text"
                  placeholder="e.g. Hall 301 - Lecture Amphitheater"
                  value={roomForm.name}
                  onChange={e => setRoomForm({ ...roomForm, name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#002244]"
                  required
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="font-bold text-slate-700">Capacity (Seats)</label>
                  <input
                    type="number"
                    value={roomForm.capacity}
                    onChange={e => setRoomForm({ ...roomForm, capacity: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#002244]"
                    required
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700">Room Type</label>
                  <select
                    value={roomForm.type}
                    onChange={e => setRoomForm({ ...roomForm, type: e.target.value as RoomType })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#002244]"
                    required
                  >
                    <option value="CLASSROOM">Classroom</option>
                    <option value="LABORATORY">Laboratory</option>
                    <option value="COMPUTER_LAB">Computer Lab</option>
                    <option value="LECTURE_HALL">Lecture Hall</option>
                    <option value="WORKSHOP">Workshop</option>
                    <option value="OFFICE">Office</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700">Facilities (Comma Separated)</label>
                <input
                  type="text"
                  placeholder="Projector, Wi-Fi, Air Conditioning, Audio System"
                  value={roomForm.facilitiesStr}
                  onChange={e => setRoomForm({ ...roomForm, facilitiesStr: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#002244]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowRoomModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#C59B27] px-5 py-2 font-bold text-[#002244] hover:bg-[#b08820] disabled:opacity-50"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin inline mr-1" /> : null} Save Room
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
