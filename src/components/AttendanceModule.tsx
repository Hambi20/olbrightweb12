import React, { useState, useEffect, useMemo } from 'react';
import { 
  UserCheck, 
  QrCode, 
  Calendar, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Users, 
  Search, 
  Download, 
  Plus,
  RefreshCw,
  Send,
  BookOpen,
  GraduationCap,
  Building2,
  Filter,
  Check,
  X,
  Clock3,
  ShieldAlert,
  ChevronRight,
  Layers,
  Lock,
  Unlock,
  Trash2,
  Edit,
  UserPlus
} from 'lucide-react';
import { safeFetchJson } from '../lib/api';
import { 
  Instructor, 
  AcademicClassSection, 
  AttendanceSession, 
  AttendanceRecord, 
  StudentAttendanceSummary, 
  Campus, 
  Course,
  StudentRegistration 
} from '../types';

export const AttendanceModule: React.FC = () => {
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<'LOGGER' | 'SECTIONS' | 'INSTRUCTORS' | 'ANALYTICS'>('LOGGER');

  // Main Data States
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [sections, setSections] = useState<AcademicClassSection[]>([]);
  const [sessions, setSessions] = useState<AttendanceSession[]>([]);
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [registeredStudents, setRegisteredStudents] = useState<StudentRegistration[]>([]);

  // Current Active Session & Roster State
  const [selectedSectionId, setSelectedSectionId] = useState<string>('');
  const [selectedSessionId, setSelectedSessionId] = useState<string>('');
  const [activeSession, setActiveSession] = useState<AttendanceSession | null>(null);
  const [currentRosterRecords, setCurrentRosterRecords] = useState<AttendanceRecord[]>([]);

  // Summary & Analytics Data
  const [attendanceStats, setAttendanceStats] = useState<any>(null);
  const [studentSummaries, setStudentSummaries] = useState<StudentAttendanceSummary[]>([]);

  // UI / Filter States
  const [loading, setLoading] = useState<boolean>(true);
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterCampus, setFilterCampus] = useState<string>('ALL');
  const [filterAcademicYear, setFilterAcademicYear] = useState<string>('ALL');
  const [filterSemester, setFilterSemester] = useState<string>('ALL');

  // Modals State
  const [showNewSessionModal, setShowNewSessionModal] = useState<boolean>(false);
  const [showNewSectionModal, setShowNewSectionModal] = useState<boolean>(false);
  const [showNewInstructorModal, setShowNewInstructorModal] = useState<boolean>(false);
  const [showRosterModal, setShowRosterModal] = useState<boolean>(false);
  const [rosterManagingSection, setRosterManagingSection] = useState<AcademicClassSection | null>(null);

  // Form States
  const [sessionForm, setSessionForm] = useState({
    sectionId: '',
    sessionDate: new Date().toISOString().split('T')[0],
    timeSlot: '09:00 AM - 11:30 AM',
    topic: 'Lecture Session',
    room: 'Hall 301',
    activateQR: true
  });

  const [sectionForm, setSectionForm] = useState({
    sectionCode: '',
    courseId: '',
    campusId: 'dire_dawa',
    academicYear: '2025/2026',
    semester: '1',
    instructorId: '',
    room: 'Hall 301',
    schedule: 'Mon / Wed 09:00 AM - 11:30 AM',
    capacity: 40
  });

  const [instructorForm, setInstructorForm] = useState({
    staffId: '',
    fullName: '',
    email: '',
    phone: '',
    campusId: 'dire_dawa',
    department: 'Accounting & Finance',
    qualification: 'MSc / MA',
    specialization: ''
  });

  // Initial Data Load
  const fetchAllData = async () => {
    setLoading(true);
    setStatusMessage(null);
    try {
      const [instRes, secRes, sessRes, campRes, crsRes, studRes, statsRes, sumRes] = await Promise.all([
        safeFetchJson<{ instructors: Instructor[] }>('/api/admin/instructors').catch(() => ({ instructors: [] })),
        safeFetchJson<{ sections: AcademicClassSection[] }>('/api/admin/sections').catch(() => ({ sections: [] })),
        safeFetchJson<{ sessions: AttendanceSession[] }>('/api/admin/attendance/sessions').catch(() => ({ sessions: [] })),
        safeFetchJson<Campus[]>('/api/admin/campuses').catch(() => []),
        safeFetchJson<{ courses: Course[] }>('/api/admin/courses').catch(() => ({ courses: [] })),
        safeFetchJson<StudentRegistration[]>('/api/admin/students').catch(() => []),
        safeFetchJson<any>('/api/admin/attendance/stats').catch(() => null),
        safeFetchJson<{ summaries: StudentAttendanceSummary[] }>('/api/admin/attendance/students-summary').catch(() => ({ summaries: [] }))
      ]);

      const fetchedInstructors = instRes.instructors || [];
      const fetchedSections = secRes.sections || [];
      const fetchedSessions = sessRes.sessions || [];

      setInstructors(fetchedInstructors);
      setSections(fetchedSections);
      setSessions(fetchedSessions);
      setCampuses(Array.isArray(campRes) ? campRes : []);
      setCourses(crsRes.courses || []);
      setRegisteredStudents(Array.isArray(studRes) ? studRes : []);
      setAttendanceStats(statsRes);
      setStudentSummaries(sumRes.summaries || []);

      // Set initial selection
      if (fetchedSections.length > 0 && !selectedSectionId) {
        setSelectedSectionId(fetchedSections[0].id);
        setSessionForm(prev => ({ ...prev, sectionId: fetchedSections[0].id }));
      }

      if (fetchedSessions.length > 0 && !selectedSessionId) {
        setSelectedSessionId(fetchedSessions[0].id);
        loadSessionDetails(fetchedSessions[0].id);
      }
    } catch (err: any) {
      console.error('Failed to load attendance module data:', err);
      setStatusMessage({ type: 'error', text: err.message || 'Failed to synchronize attendance data with database.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Load Session Details & Roster Records
  const loadSessionDetails = async (sessionId: string) => {
    if (!sessionId) return;
    try {
      const data = await safeFetchJson<{ session: AttendanceSession; records: AttendanceRecord[] }>(`/api/admin/attendance/sessions/${sessionId}`);
      if (data && data.session) {
        setActiveSession(data.session);
        setCurrentRosterRecords(data.records || []);
        setSelectedSectionId(data.session.sectionId);
      }
    } catch (err: any) {
      console.error('Error fetching session details:', err);
    }
  };

  // Switch session selection
  const handleSelectSession = (sessionId: string) => {
    setSelectedSessionId(sessionId);
    loadSessionDetails(sessionId);
  };

  // Toggle QR Code Status
  const handleToggleQR = async () => {
    if (!activeSession) return;
    const newQRState = !activeSession.qrCodeActive;
    setActionLoading(true);
    try {
      const res = await safeFetchJson<{ success: boolean; session: AttendanceSession }>(`/api/admin/attendance/sessions/${activeSession.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qrCodeActive: newQRState })
      });
      if (res.success && res.session) {
        setActiveSession(res.session);
        setSessions(prev => prev.map(s => s.id === res.session.id ? res.session : s));
        setStatusMessage({ type: 'success', text: `Live QR Code Scanner ${newQRState ? 'ACTIVATED' : 'PAUSED'} for this session.` });
      }
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to update QR scanner state.' });
    } finally {
      setActionLoading(false);
    }
  };

  // Update Individual Student Record Status in current roster
  const handleSetStudentStatus = (studentId: string, status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED') => {
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setCurrentRosterRecords(prev => prev.map(rec => {
      if (rec.studentId === studentId || rec.studentAppNumber === studentId) {
        return {
          ...rec,
          status,
          checkInTime: status === 'PRESENT' || status === 'LATE' ? (rec.checkInTime || nowTime) : undefined,
          updatedAt: new Date().toISOString()
        };
      }
      return rec;
    }));
  };

  // Mark all students present
  const handleMarkAllPresent = () => {
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setCurrentRosterRecords(prev => prev.map(rec => ({
      ...rec,
      status: 'PRESENT',
      checkInTime: rec.checkInTime || nowTime
    })));
  };

  // Save / Submit Attendance Roster
  const handleSaveRoster = async (submitSession: boolean = false) => {
    if (!activeSession) return;
    setActionLoading(true);
    setStatusMessage(null);
    try {
      const res = await safeFetchJson<{ success: boolean; session: AttendanceSession }>(`/api/admin/attendance/sessions/${activeSession.id}/records`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          records: currentRosterRecords,
          submitSession
        })
      });

      if (res.success && res.session) {
        setActiveSession(res.session);
        setSessions(prev => prev.map(s => s.id === res.session.id ? res.session : s));
        setStatusMessage({
          type: 'success',
          text: submitSession 
            ? `Attendance session finalized and marked as SUBMITTED (${res.session.presentCount} Present, ${res.session.absentCount} Absent).`
            : `Attendance records saved successfully in database.`
        });
        // Refresh summary KPIs
        const stats = await safeFetchJson<any>('/api/admin/attendance/stats').catch(() => null);
        if (stats) setAttendanceStats(stats);
      }
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to save attendance records.' });
    } finally {
      setActionLoading(false);
    }
  };

  // Create New Session
  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionForm.sectionId || !sessionForm.sessionDate) {
      setStatusMessage({ type: 'error', text: 'Please select a section and session date.' });
      return;
    }
    setActionLoading(true);
    try {
      const res = await safeFetchJson<{ success: boolean; session: AttendanceSession; records: AttendanceRecord[] }>('/api/admin/attendance/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sessionForm)
      });

      if (res.success && res.session) {
        setSessions(prev => [res.session, ...prev]);
        setActiveSession(res.session);
        setSelectedSessionId(res.session.id);
        setCurrentRosterRecords(res.records || []);
        setShowNewSessionModal(false);
        setStatusMessage({ type: 'success', text: `New attendance session started for ${res.session.courseCode} on ${res.session.sessionDate}.` });
      }
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to initiate attendance session.' });
    } finally {
      setActionLoading(false);
    }
  };

  // Create New Class Section
  const handleCreateSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sectionForm.sectionCode || !sectionForm.courseId || !sectionForm.instructorId) {
      setStatusMessage({ type: 'error', text: 'Section Code, Course, and Instructor are required.' });
      return;
    }
    setActionLoading(true);
    try {
      const res = await safeFetchJson<{ success: boolean; section: AcademicClassSection }>('/api/admin/sections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sectionForm)
      });

      if (res.success && res.section) {
        setSections(prev => [res.section, ...prev]);
        setShowNewSectionModal(false);
        setSectionForm({
          sectionCode: '',
          courseId: '',
          campusId: 'dire_dawa',
          academicYear: '2025/2026',
          semester: '1',
          instructorId: '',
          room: 'Hall 301',
          schedule: 'Mon / Wed 09:00 AM - 11:30 AM',
          capacity: 40
        });
        setStatusMessage({ type: 'success', text: `Class Section ${res.section.sectionCode} created successfully.` });
      }
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to create section.' });
    } finally {
      setActionLoading(false);
    }
  };

  // Create New Instructor
  const handleCreateInstructor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!instructorForm.staffId || !instructorForm.fullName || !instructorForm.phone) {
      setStatusMessage({ type: 'error', text: 'Staff ID, Full Name, and Phone are required.' });
      return;
    }
    setActionLoading(true);
    try {
      const res = await safeFetchJson<{ success: boolean; instructor: Instructor }>('/api/admin/instructors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(instructorForm)
      });

      if (res.success && res.instructor) {
        setInstructors(prev => [res.instructor, ...prev]);
        setShowNewInstructorModal(false);
        setInstructorForm({
          staffId: '',
          fullName: '',
          email: '',
          phone: '',
          campusId: 'dire_dawa',
          department: 'Accounting & Finance',
          qualification: 'MSc / MA',
          specialization: ''
        });
        setStatusMessage({ type: 'success', text: `Faculty Instructor ${res.instructor.fullName} (${res.instructor.staffId}) registered.` });
      }
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to register instructor.' });
    } finally {
      setActionLoading(false);
    }
  };

  // Manage Section Roster - Toggle Student Enrollment
  const handleToggleStudentEnrollment = async (studentId: string) => {
    if (!rosterManagingSection) return;
    const currentEnrolled = new Set(rosterManagingSection.enrolledStudentIds || []);
    const isEnrolled = currentEnrolled.has(studentId);

    if (isEnrolled) {
      currentEnrolled.delete(studentId);
    } else {
      currentEnrolled.add(studentId);
    }

    const updatedIds = Array.from(currentEnrolled);
    try {
      const res = await safeFetchJson<{ success: boolean; section: AcademicClassSection }>(`/api/admin/sections/${rosterManagingSection.id}/students`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentIds: updatedIds,
          action: 'SET'
        })
      });

      if (res.success && res.section) {
        setRosterManagingSection(res.section);
        setSections(prev => prev.map(s => s.id === res.section.id ? res.section : s));
      }
    } catch (err: any) {
      alert(err.message || 'Failed to update student enrollment.');
    }
  };

  // Send Low Attendance Telegram / SMS Warning
  const handleSendWarning = async (summary: StudentAttendanceSummary) => {
    setActionLoading(true);
    setStatusMessage(null);
    try {
      const res = await safeFetchJson<{ success: boolean; message: string }>('/api/admin/attendance/send-warning', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: summary.studentId,
          attendancePercentage: summary.attendancePercentage,
          customMessage: `⚠️ OL-BRIGHT ATTENDANCE NOTICE: Your current class attendance is ${summary.attendancePercentage}%. Minimum institutional requirement is 75% for exam qualification. Please attend all scheduled sessions.`
        })
      });
      if (res.success) {
        setStatusMessage({ type: 'success', text: `Official attendance compliance alert sent to ${summary.studentName} (${summary.attendancePercentage}%).` });
      }
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to dispatch warning alert.' });
    } finally {
      setActionLoading(false);
    }
  };

  // Export Attendance Roster CSV
  const handleExportCSV = () => {
    if (!activeSession || currentRosterRecords.length === 0) {
      alert('No attendance records available for export.');
      return;
    }
    const headers = ['Student Name', 'Application Number / Student ID', 'Status', 'Check-in Time', 'Marked By', 'Remarks'];
    const rows = currentRosterRecords.map(r => [
      `"${r.studentName}"`,
      `"${r.studentAppNumber || r.studentId}"`,
      r.status,
      `"${r.checkInTime || '-'}"`,
      `"${r.markedBy}"`,
      `"${r.remarks || ''}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `OL_BRIGHT_Attendance_${activeSession.courseCode}_${activeSession.sessionDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filtered Roster View
  const filteredRoster = useMemo(() => {
    if (!searchTerm.trim()) return currentRosterRecords;
    const q = searchTerm.toLowerCase();
    return currentRosterRecords.filter(r => 
      r.studentName.toLowerCase().includes(q) ||
      (r.studentAppNumber && r.studentAppNumber.toLowerCase().includes(q))
    );
  }, [currentRosterRecords, searchTerm]);

  // Filtered Sections
  const filteredSections = useMemo(() => {
    return sections.filter(sec => {
      if (filterCampus !== 'ALL' && sec.campusId !== filterCampus) return false;
      if (filterAcademicYear !== 'ALL' && sec.academicYear !== filterAcademicYear) return false;
      if (filterSemester !== 'ALL' && sec.semester !== filterSemester) return false;
      return true;
    });
  }, [sections, filterCampus, filterAcademicYear, filterSemester]);

  // Filtered Summaries
  const filteredSummaries = useMemo(() => {
    return studentSummaries.filter(sum => {
      if (filterCampus !== 'ALL' && sum.campusId !== filterCampus) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        return sum.studentName.toLowerCase().includes(q) || (sum.studentAppNumber && sum.studentAppNumber.toLowerCase().includes(q));
      }
      return true;
    });
  }, [studentSummaries, filterCampus, searchTerm]);

  return (
    <div className="space-y-6 text-slate-100 pb-12">
      
      {/* Top Banner & Tab Navigation */}
      <div className="p-6 bg-gradient-to-r from-slate-900 via-[#0B3C4A] to-slate-900 border border-slate-800 rounded-2xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 rounded-2xl shadow-inner">
            <UserCheck className="w-8 h-8 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-2xl font-extrabold text-white tracking-tight">Academic Attendance Engine</h2>
              <span className="px-2.5 py-0.5 bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-mono font-bold rounded-full">
                PHASE 4A LIVE
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              Class sections, faculty assignments, daily lecture attendance logger, live QR codes, and MOE compliance reporting.
            </p>
          </div>
        </div>

        {/* Global Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowNewSessionModal(true)}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition shadow-lg flex items-center space-x-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Start Session</span>
          </button>
          <button
            onClick={() => setShowNewSectionModal(true)}
            className="px-3 py-2 bg-sky-700 hover:bg-sky-600 text-white text-xs font-bold rounded-xl transition flex items-center space-x-1.5"
          >
            <Layers className="w-4 h-4" />
            <span>New Section</span>
          </button>
          <button
            onClick={fetchAllData}
            disabled={loading}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl transition"
            title="Refresh database records"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Status / Alert Banner */}
      {statusMessage && (
        <div className={`p-4 rounded-xl text-xs font-semibold flex items-center justify-between border ${
          statusMessage.type === 'success' 
            ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-200' 
            : 'bg-rose-950/80 border-rose-500/40 text-rose-200'
        }`}>
          <div className="flex items-center space-x-2">
            {statusMessage.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <XCircle className="w-4 h-4 text-rose-400" />}
            <span>{statusMessage.text}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Primary Tab Navigation */}
      <div className="flex border-b border-slate-800 gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('LOGGER')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition flex items-center space-x-2 ${
            activeTab === 'LOGGER'
              ? 'bg-slate-900 text-emerald-400 border-t-2 border-emerald-500 border-x border-slate-800'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span>Active Session Logger</span>
        </button>

        <button
          onClick={() => setActiveTab('SECTIONS')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition flex items-center space-x-2 ${
            activeTab === 'SECTIONS'
              ? 'bg-slate-900 text-sky-400 border-t-2 border-sky-500 border-x border-slate-800'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Class Sections & Rosters ({sections.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('INSTRUCTORS')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition flex items-center space-x-2 ${
            activeTab === 'INSTRUCTORS'
              ? 'bg-slate-900 text-purple-400 border-t-2 border-purple-500 border-x border-slate-800'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Faculty & Instructors ({instructors.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('ANALYTICS')}
          className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition flex items-center space-x-2 ${
            activeTab === 'ANALYTICS'
              ? 'bg-slate-900 text-amber-400 border-t-2 border-amber-500 border-x border-slate-800'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
          <span>MOE Compliance & Alerts</span>
        </button>
      </div>

      {/* ======================================================== */}
      {/* TAB 1: ACTIVE SESSION LOGGER & LIVE QR SCANNER          */}
      {/* ======================================================== */}
      {activeTab === 'LOGGER' && (
        <div className="space-y-6">
          
          {/* Top Session Selector Bar */}
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold text-slate-400 uppercase">Select Session:</span>
              <select
                value={selectedSessionId}
                onChange={(e) => handleSelectSession(e.target.value)}
                className="bg-slate-950 border border-slate-700 text-xs text-white font-bold rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
              >
                {sessions.length === 0 ? (
                  <option value="">No sessions found (Click Start Session)</option>
                ) : (
                  sessions.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.courseCode} ({s.sessionDate}) — {s.campusId.toUpperCase()} • {s.instructorName}
                    </option>
                  ))
                )}
              </select>
            </div>

            {activeSession && (
              <div className="flex items-center space-x-2 text-xs">
                <span className="text-slate-400">Status:</span>
                <span className={`px-2 py-0.5 rounded font-mono font-bold uppercase ${
                  activeSession.status === 'SUBMITTED' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                  activeSession.status === 'LOCKED' ? 'bg-rose-950 text-rose-400 border border-rose-800' :
                  'bg-sky-950 text-sky-400 border border-sky-800'
                }`}>
                  {activeSession.status}
                </span>
                <span className="text-slate-500">•</span>
                <span className="text-slate-300 font-mono">{activeSession.timeSlot}</span>
              </div>
            )}
          </div>

          {activeSession ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left Column: Live QR Code & Session Info */}
              <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4 flex flex-col items-center justify-between text-center">
                <div className="w-full space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold text-[#FFD700] uppercase tracking-wider">
                      INSTITUTIONAL QR CHECK-IN
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold font-mono ${
                      activeSession.qrCodeActive ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-slate-800 text-slate-400'
                    }`}>
                      {activeSession.qrCodeActive ? '🟢 ACTIVE' : '🔴 PAUSED'}
                    </span>
                  </div>

                  {/* QR Box Visual */}
                  <div className={`p-4 bg-white rounded-2xl shadow-2xl transition-all border-4 mx-auto max-w-[220px] ${
                    activeSession.qrCodeActive ? 'border-emerald-500 animate-pulse' : 'border-slate-600 opacity-40'
                  }`}>
                    <QrCode className="w-40 h-40 text-slate-950 mx-auto" />
                    <div className="mt-1 text-[9px] font-mono text-slate-700 truncate">
                      {activeSession.qrCodeToken || 'OLB-ATT-TOKEN'}
                    </div>
                  </div>

                  <div className="space-y-1 pt-2">
                    <h4 className="font-bold text-white text-sm">{activeSession.courseCode}: {activeSession.courseName}</h4>
                    <p className="text-xs text-slate-400">{activeSession.instructorName} • {activeSession.room}</p>
                    <p className="text-[11px] text-slate-500">{activeSession.topic}</p>
                  </div>
                </div>

                <div className="w-full space-y-2 pt-4 border-t border-slate-800">
                  <button
                    onClick={handleToggleQR}
                    disabled={actionLoading}
                    className={`w-full py-2.5 font-bold text-xs rounded-xl transition shadow-lg flex items-center justify-center space-x-2 ${
                      activeSession.qrCodeActive
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                    }`}
                  >
                    <QrCode className="w-4 h-4" />
                    <span>{activeSession.qrCodeActive ? 'Close QR Scanner' : 'Activate Live QR Code'}</span>
                  </button>

                  <p className="text-[10px] text-slate-500 leading-tight">
                    Students scan with their mobile camera to automatically verify their presence via registered phone number.
                  </p>
                </div>
              </div>

              {/* Right Column (2 cols): Lecture Metrics & Interactive Roster */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Session Statistics Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-800 text-center space-y-0.5">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Enrolled</span>
                    <span className="text-xl font-black text-white font-mono">{activeSession.totalEnrolled}</span>
                  </div>

                  <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-800 text-center space-y-0.5">
                    <span className="text-[10px] text-emerald-400 font-bold uppercase block">Present</span>
                    <span className="text-xl font-black text-emerald-400 font-mono">
                      {currentRosterRecords.filter(r => r.status === 'PRESENT').length}
                    </span>
                  </div>

                  <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-800 text-center space-y-0.5">
                    <span className="text-[10px] text-rose-400 font-bold uppercase block">Absent</span>
                    <span className="text-xl font-black text-rose-400 font-mono">
                      {currentRosterRecords.filter(r => r.status === 'ABSENT').length}
                    </span>
                  </div>

                  <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-800 text-center space-y-0.5">
                    <span className="text-[10px] text-amber-400 font-bold uppercase block">Attendance Rate</span>
                    <span className="text-xl font-black text-amber-400 font-mono">
                      {currentRosterRecords.length > 0 
                        ? Math.round((currentRosterRecords.filter(r => r.status === 'PRESENT' || r.status === 'LATE').length / currentRosterRecords.length) * 100)
                        : 0}%
                    </span>
                  </div>
                </div>

                {/* Roster Controls & Table */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                    <div className="flex items-center space-x-2">
                      <Users className="w-4 h-4 text-emerald-400" />
                      <h3 className="font-bold text-white text-sm">Class Attendance Roster</h3>
                      <span className="text-xs text-slate-400">({filteredRoster.length} students)</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={handleMarkAllPresent}
                        className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700 text-xs font-bold rounded-lg transition"
                      >
                        ✓ Mark All Present
                      </button>
                      <button
                        onClick={handleExportCSV}
                        className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-bold rounded-lg transition flex items-center space-x-1"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>CSV</span>
                      </button>
                      <button
                        onClick={() => handleSaveRoster(false)}
                        disabled={actionLoading}
                        className="px-3 py-1.5 bg-sky-700 hover:bg-sky-600 text-white text-xs font-bold rounded-lg transition shadow"
                      >
                        Save Draft
                      </button>
                      <button
                        onClick={() => handleSaveRoster(true)}
                        disabled={actionLoading}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg transition shadow"
                      >
                        Finalize & Submit
                      </button>
                    </div>
                  </div>

                  {/* Search Bar */}
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search student by name or application number..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  {/* Student Table */}
                  <div className="overflow-x-auto border border-slate-800 rounded-xl max-h-[420px] overflow-y-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-950 text-slate-400 font-bold border-b border-slate-800 uppercase text-[10px] sticky top-0">
                        <tr>
                          <th className="p-3">Student Name</th>
                          <th className="p-3">ID / App Number</th>
                          <th className="p-3 text-center">Check-In Time</th>
                          <th className="p-3 text-center">Status</th>
                          <th className="p-3 text-right">Quick Mark</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/80 text-slate-300">
                        {filteredRoster.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="p-6 text-center text-slate-500">
                              No students enrolled in this section roster.
                            </td>
                          </tr>
                        ) : (
                          filteredRoster.map((rec) => (
                            <tr key={rec.id} className="hover:bg-slate-950/40">
                              <td className="p-3 font-bold text-white">{rec.studentName}</td>
                              <td className="p-3 font-mono text-[#FFD700] text-[11px]">{rec.studentAppNumber || rec.studentId}</td>
                              <td className="p-3 text-center font-mono text-slate-400 text-[11px]">
                                {rec.checkInTime || '—'}
                              </td>
                              <td className="p-3 text-center">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono uppercase ${
                                  rec.status === 'PRESENT' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                                  rec.status === 'LATE' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                                  rec.status === 'EXCUSED' ? 'bg-purple-950 text-purple-400 border border-purple-800' :
                                  'bg-rose-950 text-rose-400 border border-rose-800'
                                }`}>
                                  {rec.status}
                                </span>
                              </td>
                              <td className="p-3 text-right">
                                <div className="inline-flex rounded-lg border border-slate-800 p-0.5 bg-slate-950 space-x-0.5">
                                  <button
                                    onClick={() => handleSetStudentStatus(rec.studentId, 'PRESENT')}
                                    className={`px-2 py-1 rounded text-[10px] font-bold ${
                                      rec.status === 'PRESENT' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-emerald-300'
                                    }`}
                                  >
                                    Present
                                  </button>
                                  <button
                                    onClick={() => handleSetStudentStatus(rec.studentId, 'LATE')}
                                    className={`px-2 py-1 rounded text-[10px] font-bold ${
                                      rec.status === 'LATE' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-amber-300'
                                    }`}
                                  >
                                    Late
                                  </button>
                                  <button
                                    onClick={() => handleSetStudentStatus(rec.studentId, 'EXCUSED')}
                                    className={`px-2 py-1 rounded text-[10px] font-bold ${
                                      rec.status === 'EXCUSED' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-purple-300'
                                    }`}
                                  >
                                    Excused
                                  </button>
                                  <button
                                    onClick={() => handleSetStudentStatus(rec.studentId, 'ABSENT')}
                                    className={`px-2 py-1 rounded text-[10px] font-bold ${
                                      rec.status === 'ABSENT' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-rose-300'
                                    }`}
                                  >
                                    Absent
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                </div>

              </div>

            </div>
          ) : (
            <div className="p-12 bg-slate-900 border border-slate-800 rounded-2xl text-center space-y-3">
              <UserCheck className="w-12 h-12 text-slate-600 mx-auto" />
              <h3 className="text-base font-bold text-white">No Active Session Selected</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Create or select an academic attendance session to begin taking daily student attendance and generating live QR codes.
              </p>
              <button
                onClick={() => setShowNewSessionModal(true)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition"
              >
                + Start New Session
              </button>
            </div>
          )}

        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 2: CLASS SECTIONS & ROSTERS MANAGER                  */}
      {/* ======================================================== */}
      {activeTab === 'SECTIONS' && (
        <div className="space-y-6">
          
          {/* Filter Bar */}
          <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Campus</label>
                <select
                  value={filterCampus}
                  onChange={(e) => setFilterCampus(e.target.value)}
                  className="bg-slate-950 border border-slate-700 text-xs text-white rounded-lg px-2.5 py-1.5"
                >
                  <option value="ALL">All Campuses</option>
                  {campuses.map(c => (
                    <option key={c.id} value={c.id}>{c.name.en}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Academic Year</label>
                <select
                  value={filterAcademicYear}
                  onChange={(e) => setFilterAcademicYear(e.target.value)}
                  className="bg-slate-950 border border-slate-700 text-xs text-white rounded-lg px-2.5 py-1.5"
                >
                  <option value="ALL">All Years</option>
                  <option value="2025/2026">2025/2026</option>
                  <option value="2026/2027">2026/2027</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Semester</label>
                <select
                  value={filterSemester}
                  onChange={(e) => setFilterSemester(e.target.value)}
                  className="bg-slate-950 border border-slate-700 text-xs text-white rounded-lg px-2.5 py-1.5"
                >
                  <option value="ALL">All Semesters</option>
                  <option value="1">Semester 1</option>
                  <option value="2">Semester 2</option>
                  <option value="3">Semester 3</option>
                </select>
              </div>
            </div>

            <button
              onClick={() => setShowNewSectionModal(true)}
              className="px-3.5 py-2 bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold rounded-xl transition shadow flex items-center space-x-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Create Class Section</span>
            </button>
          </div>

          {/* Sections Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredSections.map(sec => (
              <div key={sec.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl flex flex-col justify-between hover:border-slate-700 transition">
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="px-2.5 py-0.5 bg-sky-950 text-sky-400 border border-sky-800 text-[10px] font-mono font-bold rounded-full">
                        {sec.sectionCode}
                      </span>
                      <h4 className="font-bold text-white text-base mt-1">{sec.courseName}</h4>
                      <p className="text-xs text-slate-400 font-mono">{sec.courseCode} • {sec.academicYear} Sem {sec.semester}</p>
                    </div>
                    <span className="px-2 py-0.5 bg-slate-800 text-slate-300 text-[10px] font-bold rounded">
                      {sec.campusId.toUpperCase()}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-300 border-t border-slate-800 pt-3">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Instructor:</span>
                      <span className="font-bold text-white">{sec.instructorName}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Schedule:</span>
                      <span>{sec.schedule || 'TBA'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Room / Hall:</span>
                      <span>{sec.room || 'Main Hall'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Enrolled Students:</span>
                      <span className="font-mono font-bold text-emerald-400">
                        {sec.enrolledStudentIds?.length || 0} / {sec.capacity || 40}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 pt-3 border-t border-slate-800">
                  <button
                    onClick={() => {
                      setRosterManagingSection(sec);
                      setShowRosterModal(true);
                    }}
                    className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition flex items-center justify-center space-x-1"
                  >
                    <Users className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Manage Roster</span>
                  </button>

                  <button
                    onClick={() => {
                      setSessionForm(prev => ({ ...prev, sectionId: sec.id }));
                      setShowNewSessionModal(true);
                    }}
                    className="px-3 py-2 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold rounded-xl transition"
                    title="Start attendance session for this section"
                  >
                    + Session
                  </button>
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 3: FACULTY & INSTRUCTORS DIRECTORY                  */}
      {/* ======================================================== */}
      {activeTab === 'INSTRUCTORS' && (
        <div className="space-y-6">
          <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-between">
            <div>
              <h3 className="font-bold text-white text-base">Faculty & Department Instructors</h3>
              <p className="text-xs text-slate-400">Authorized instructors for Dire Dawa and Nekemte campuses.</p>
            </div>
            <button
              onClick={() => setShowNewInstructorModal(true)}
              className="px-3.5 py-2 bg-purple-700 hover:bg-purple-600 text-white text-xs font-bold rounded-xl transition shadow flex items-center space-x-1.5"
            >
              <UserPlus className="w-4 h-4" />
              <span>Add Instructor</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {instructors.map(inst => (
              <div key={inst.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-xl">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="px-2 py-0.5 bg-purple-950 text-purple-300 border border-purple-800 text-[10px] font-mono font-bold rounded">
                      {inst.staffId}
                    </span>
                    <h4 className="font-bold text-white text-base mt-1">{inst.fullName}</h4>
                    <p className="text-xs text-slate-400">{inst.qualification}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    inst.status === 'ACTIVE' ? 'bg-emerald-950 text-emerald-400' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {inst.status}
                  </span>
                </div>

                <div className="space-y-1 text-xs text-slate-300 border-t border-slate-800 pt-2.5">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Department:</span>
                    <span className="font-semibold text-white">{inst.department}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Campus:</span>
                    <span className="font-mono">{inst.campusId.toUpperCase()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Phone:</span>
                    <span className="font-mono text-[#FFD700]">{inst.phone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Email:</span>
                    <span className="text-slate-300 truncate max-w-[180px]">{inst.email}</span>
                  </div>
                  {inst.specialization && (
                    <div className="pt-1 text-[11px] text-slate-400 italic">
                      Specialization: {inst.specialization}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 4: MOE COMPLIANCE & LOW-ATTENDANCE ALERTS           */}
      {/* ======================================================== */}
      {activeTab === 'ANALYTICS' && (
        <div className="space-y-6">
          
          {/* Institutional KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-1">
              <span className="text-xs text-slate-400 font-bold uppercase">Total Attendance Sessions</span>
              <div className="text-3xl font-black text-white font-mono">
                {attendanceStats?.totalSessions || sessions.length}
              </div>
              <p className="text-[11px] text-slate-500">Across Degree & TVET programs</p>
            </div>

            <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-1">
              <span className="text-xs text-emerald-400 font-bold uppercase">Institutional Attendance Rate</span>
              <div className="text-3xl font-black text-emerald-400 font-mono">
                {attendanceStats?.overallRate || 92}%
              </div>
              <p className="text-[11px] text-emerald-500/80">Complies with MOE requirements</p>
            </div>

            <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-1">
              <span className="text-xs text-rose-400 font-bold uppercase">Disqualification Risk (&lt;75%)</span>
              <div className="text-3xl font-black text-rose-400 font-mono">
                {studentSummaries.filter(s => s.statusTier !== 'OPTIMAL').length}
              </div>
              <p className="text-[11px] text-rose-400/80">Students requiring intervention alert</p>
            </div>
          </div>

          {/* MOE Policy Notice */}
          <div className="p-5 bg-amber-950/30 border border-amber-500/30 rounded-2xl space-y-2 text-amber-200 text-xs">
            <div className="flex items-center space-x-2 font-bold text-amber-400 text-sm">
              <ShieldAlert className="w-5 h-5" />
              <span>Ministry of Education (MOE) Academic Compliance Guideline</span>
            </div>
            <p className="leading-relaxed text-amber-300/90">
              In accordance with Ethiopian Higher Education and TVET regulatory standards, students must achieve a minimum of <strong>75% lecture attendance</strong> to be eligible to sit for final semester examinations. Students between <strong>60% - 74%</strong> receive formal institutional warnings; students below <strong>60%</strong> face course discontinuation.
            </p>
          </div>

          {/* Student Compliance Summary Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-sm">Individual Student Attendance Standing</h3>
              
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Filter student..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-800 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 font-bold border-b border-slate-800 uppercase text-[10px]">
                  <tr>
                    <th className="p-3">Student Name</th>
                    <th className="p-3">Application Number</th>
                    <th className="p-3 text-center">Attended / Total</th>
                    <th className="p-3 text-center">Rate %</th>
                    <th className="p-3 text-center">Compliance Standing</th>
                    <th className="p-3 text-right">Action Alert</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {filteredSummaries.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-6 text-center text-slate-500">
                        No student attendance records recorded yet.
                      </td>
                    </tr>
                  ) : (
                    filteredSummaries.map((sum) => (
                      <tr key={sum.studentId} className="hover:bg-slate-950/50">
                        <td className="p-3 font-bold text-white">{sum.studentName}</td>
                        <td className="p-3 font-mono text-[#FFD700] text-[11px]">{sum.studentAppNumber || sum.studentId}</td>
                        <td className="p-3 text-center font-mono">{sum.presentSessions + sum.lateSessions} / {sum.totalSessions}</td>
                        <td className="p-3 text-center font-mono font-bold text-sm">
                          <span className={sum.attendancePercentage >= 75 ? 'text-emerald-400' : sum.attendancePercentage >= 60 ? 'text-amber-400' : 'text-rose-400'}>
                            {sum.attendancePercentage}%
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono uppercase ${
                            sum.statusTier === 'OPTIMAL' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                            sum.statusTier === 'WARNING' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                            'bg-rose-950 text-rose-400 border border-rose-800'
                          }`}>
                            {sum.statusTier}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <button
                            onClick={() => handleSendWarning(sum)}
                            disabled={actionLoading}
                            className="px-2.5 py-1 bg-purple-950 hover:bg-purple-900 text-purple-300 border border-purple-800 rounded text-[10px] font-bold transition flex items-center space-x-1 ml-auto"
                          >
                            <Send className="w-3 h-3" />
                            <span>Dispatch Notice</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: START NEW ATTENDANCE SESSION                      */}
      {/* ======================================================== */}
      {showNewSessionModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base">Start Lecture Attendance Session</h3>
              <button onClick={() => setShowNewSessionModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSession} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-300 block mb-1">Select Class Section *</label>
                <select
                  value={sessionForm.sectionId}
                  onChange={(e) => setSessionForm({ ...sessionForm, sectionId: e.target.value })}
                  required
                  className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-2.5 focus:border-emerald-500"
                >
                  <option value="">-- Choose Section --</option>
                  {sections.map(sec => (
                    <option key={sec.id} value={sec.id}>
                      {sec.sectionCode}: {sec.courseName} ({sec.campusId.toUpperCase()} • {sec.instructorName})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Session Date *</label>
                  <input
                    type="date"
                    value={sessionForm.sessionDate}
                    onChange={(e) => setSessionForm({ ...sessionForm, sessionDate: e.target.value })}
                    required
                    className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-2.5"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-300 block mb-1">Time Slot</label>
                  <input
                    type="text"
                    value={sessionForm.timeSlot}
                    onChange={(e) => setSessionForm({ ...sessionForm, timeSlot: e.target.value })}
                    placeholder="09:00 AM - 11:30 AM"
                    className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-2.5"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-300 block mb-1">Lecture Topic / Notes</label>
                <input
                  type="text"
                  value={sessionForm.topic}
                  onChange={(e) => setSessionForm({ ...sessionForm, topic: e.target.value })}
                  placeholder="e.g. Chapter 4: Financial Statements"
                  className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-2.5"
                />
              </div>

              <div>
                <label className="font-bold text-slate-300 block mb-1">Room / Hall</label>
                <input
                  type="text"
                  value={sessionForm.room}
                  onChange={(e) => setSessionForm({ ...sessionForm, room: e.target.value })}
                  placeholder="Hall 301 / Lab 2"
                  className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-2.5"
                />
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="activateQR"
                  checked={sessionForm.activateQR}
                  onChange={(e) => setSessionForm({ ...sessionForm, activateQR: e.target.checked })}
                  className="rounded border-slate-700 text-emerald-600 focus:ring-emerald-500"
                />
                <label htmlFor="activateQR" className="text-slate-300 font-semibold cursor-pointer">
                  Activate Live QR Code Scanner on Session Start
                </label>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowNewSessionModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow"
                >
                  {actionLoading ? 'Initiating...' : 'Start Session & Load Roster'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: CREATE CLASS SECTION                              */}
      {/* ======================================================== */}
      {showNewSectionModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base">Create Academic Class Section</h3>
              <button onClick={() => setShowNewSectionModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSection} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Section Code *</label>
                  <input
                    type="text"
                    value={sectionForm.sectionCode}
                    onChange={(e) => setSectionForm({ ...sectionForm, sectionCode: e.target.value.toUpperCase() })}
                    placeholder="e.g. ACCT101-A"
                    required
                    className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-2.5 font-mono uppercase"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-300 block mb-1">Campus *</label>
                  <select
                    value={sectionForm.campusId}
                    onChange={(e) => setSectionForm({ ...sectionForm, campusId: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-2.5"
                  >
                    {campuses.map(c => (
                      <option key={c.id} value={c.id}>{c.name.en}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-300 block mb-1">Course / Module *</label>
                <select
                  value={sectionForm.courseId}
                  onChange={(e) => setSectionForm({ ...sectionForm, courseId: e.target.value })}
                  required
                  className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-2.5"
                >
                  <option value="">-- Select Course --</option>
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>{c.code}: {c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-300 block mb-1">Assign Instructor *</label>
                <select
                  value={sectionForm.instructorId}
                  onChange={(e) => setSectionForm({ ...sectionForm, instructorId: e.target.value })}
                  required
                  className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-2.5"
                >
                  <option value="">-- Select Faculty Instructor --</option>
                  {instructors.map(i => (
                    <option key={i.id} value={i.id}>{i.fullName} ({i.staffId} • {i.department})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Academic Year</label>
                  <input
                    type="text"
                    value={sectionForm.academicYear}
                    onChange={(e) => setSectionForm({ ...sectionForm, academicYear: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-2.5 font-mono"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-300 block mb-1">Semester</label>
                  <select
                    value={sectionForm.semester}
                    onChange={(e) => setSectionForm({ ...sectionForm, semester: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-2.5 font-mono"
                  >
                    <option value="1">Semester 1</option>
                    <option value="2">Semester 2</option>
                    <option value="3">Semester 3</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Schedule</label>
                  <input
                    type="text"
                    value={sectionForm.schedule}
                    onChange={(e) => setSectionForm({ ...sectionForm, schedule: e.target.value })}
                    placeholder="Mon / Wed 09:00 AM"
                    className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-2.5"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-300 block mb-1">Capacity</label>
                  <input
                    type="number"
                    value={sectionForm.capacity}
                    onChange={(e) => setSectionForm({ ...sectionForm, capacity: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-2.5"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowNewSectionModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl shadow"
                >
                  {actionLoading ? 'Creating...' : 'Create Class Section'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: ADD FACULTY INSTRUCTOR                            */}
      {/* ======================================================== */}
      {showNewInstructorModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base">Register Faculty Instructor</h3>
              <button onClick={() => setShowNewInstructorModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateInstructor} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Staff ID *</label>
                  <input
                    type="text"
                    value={instructorForm.staffId}
                    onChange={(e) => setInstructorForm({ ...instructorForm, staffId: e.target.value.toUpperCase() })}
                    placeholder="e.g. EMP-DD-003"
                    required
                    className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-2.5 font-mono uppercase"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-300 block mb-1">Campus *</label>
                  <select
                    value={instructorForm.campusId}
                    onChange={(e) => setInstructorForm({ ...instructorForm, campusId: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-2.5"
                  >
                    {campuses.map(c => (
                      <option key={c.id} value={c.id}>{c.name.en}</option>
                    ))}
                    <option value="ALL_CAMPUSES">All Campuses</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-300 block mb-1">Full Name *</label>
                <input
                  type="text"
                  value={instructorForm.fullName}
                  onChange={(e) => setInstructorForm({ ...instructorForm, fullName: e.target.value })}
                  placeholder="e.g. Dr. Hailemariam Dessalegn"
                  required
                  className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-2.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Phone Number *</label>
                  <input
                    type="text"
                    value={instructorForm.phone}
                    onChange={(e) => setInstructorForm({ ...instructorForm, phone: e.target.value })}
                    placeholder="+251911..."
                    required
                    className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-2.5 font-mono"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-300 block mb-1">Email</label>
                  <input
                    type="email"
                    value={instructorForm.email}
                    onChange={(e) => setInstructorForm({ ...instructorForm, email: e.target.value })}
                    placeholder="name@olbright.edu.et"
                    className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-2.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Department</label>
                  <input
                    type="text"
                    value={instructorForm.department}
                    onChange={(e) => setInstructorForm({ ...instructorForm, department: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-2.5"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-300 block mb-1">Qualification</label>
                  <input
                    type="text"
                    value={instructorForm.qualification}
                    onChange={(e) => setInstructorForm({ ...instructorForm, qualification: e.target.value })}
                    placeholder="PhD / MSc / MA"
                    className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-2.5"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-300 block mb-1">Specialization</label>
                <input
                  type="text"
                  value={instructorForm.specialization}
                  onChange={(e) => setInstructorForm({ ...instructorForm, specialization: e.target.value })}
                  placeholder="e.g. Audit, Database Architecture, Circuit Analysis"
                  className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-2.5"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowNewInstructorModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-2 bg-purple-700 hover:bg-purple-600 text-white font-bold rounded-xl shadow"
                >
                  {actionLoading ? 'Saving...' : 'Register Instructor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: MANAGE SECTION ROSTER ENROLLMENT                 */}
      {/* ======================================================== */}
      {showRosterModal && rosterManagingSection && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-white text-base">
                  Manage Roster: {rosterManagingSection.sectionCode} ({rosterManagingSection.courseName})
                </h3>
                <p className="text-xs text-slate-400">
                  Campus: {rosterManagingSection.campusId.toUpperCase()} • Total Enrolled: {rosterManagingSection.enrolledStudentIds?.length || 0}
                </p>
              </div>
              <button onClick={() => setShowRosterModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="text-xs text-slate-300">
                Click student rows to toggle enrollment into this section:
              </div>

              <div className="max-h-96 overflow-y-auto border border-slate-800 rounded-xl divide-y divide-slate-800">
                {registeredStudents.length === 0 ? (
                  <div className="p-6 text-center text-slate-500 text-xs">
                    No registered students found in database.
                  </div>
                ) : (
                  registeredStudents.map(st => {
                    const isEnrolled = (rosterManagingSection.enrolledStudentIds || []).includes(st.id) || 
                                       (st.studentId && (rosterManagingSection.enrolledStudentIds || []).includes(st.studentId)) ||
                                       (st.applicationNumber && (rosterManagingSection.enrolledStudentIds || []).includes(st.applicationNumber));
                    return (
                      <div
                        key={st.id}
                        onClick={() => handleToggleStudentEnrollment(st.id)}
                        className={`p-3 flex items-center justify-between cursor-pointer transition text-xs ${
                          isEnrolled ? 'bg-emerald-950/40 hover:bg-emerald-950/60' : 'hover:bg-slate-950'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="font-bold text-white flex items-center space-x-2">
                            <span>{st.fullName}</span>
                            <span className="text-[10px] font-mono text-[#FFD700]">{st.applicationNumber || st.studentId}</span>
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {st.studyLevel} • {st.campusId.toUpperCase()} • {st.phone}
                          </div>
                        </div>

                        <div className="flex items-center space-x-2">
                          <span className={`px-2.5 py-1 rounded text-[10px] font-bold font-mono ${
                            isEnrolled ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'
                          }`}>
                            {isEnrolled ? '✓ ENROLLED' : '+ NOT ENROLLED'}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="flex items-center justify-end pt-3 border-t border-slate-800">
              <button
                onClick={() => setShowRosterModal(false)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
