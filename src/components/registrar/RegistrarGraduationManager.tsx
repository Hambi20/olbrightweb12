import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Award,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Search,
  RefreshCw,
  FileText,
  UserCheck,
  ShieldCheck,
  Filter,
  Eye,
  Check,
  X,
  Plus,
  BookOpen,
  Printer
} from 'lucide-react';
import { safeFetchJson } from '../../lib/api';

interface RegistrarGraduationManagerProps {
  campuses: any[];
  programs: any[];
  onRefreshStats?: () => void;
}

export const RegistrarGraduationManager: React.FC<RegistrarGraduationManagerProps> = ({
  campuses,
  programs,
  onRefreshStats
}) => {
  const [subTab, setSubTab] = useState<'AUDIT' | 'CLEARANCE' | 'GRADUATED'>('AUDIT');

  // Audit Filters
  const [filters, setFilters] = useState({
    campusId: 'ALL',
    programId: 'ALL',
    academicYear: '2025/2026',
    eligibilityStatus: 'ALL',
    searchQuery: ''
  });

  // Data States
  const [auditStudents, setAuditStudents] = useState<any[]>([]);
  const [clearances, setClearances] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Modals / Details
  const [selectedStudentProgress, setSelectedStudentProgress] = useState<any>(null);
  const [showProgressModal, setShowProgressModal] = useState(false);
  
  const [selectedClearance, setSelectedClearance] = useState<any>(null);
  const [showClearanceModal, setShowClearanceModal] = useState(false);

  const [showGradModal, setShowGradModal] = useState(false);
  const [targetGradStudent, setTargetGradStudent] = useState<any>(null);
  const [gradForm, setGradForm] = useState({
    academicYear: '2025/2026',
    graduationDate: new Date().toISOString().split('T')[0],
    remarks: 'Full academic & clearance requirements satisfied for degree conferral.',
    adminName: 'Registrar General'
  });

  const [showNewClearanceModal, setShowNewClearanceModal] = useState(false);
  const [newClearanceStudentId, setNewClearanceStudentId] = useState('');

  // Rejection Modal
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectCategory, setRejectCategory] = useState('');
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    fetchAuditData();
    fetchClearanceData();
  }, [filters.campusId, filters.programId, filters.eligibilityStatus]);

  const fetchAuditData = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const q = new URLSearchParams({
        campusId: filters.campusId,
        programId: filters.programId,
        academicYear: filters.academicYear,
        eligibilityStatus: filters.eligibilityStatus
      });
      const res = await safeFetchJson(`/api/admin/graduation/audit?${q.toString()}`);
      if (res.ok) {
        setAuditStudents(res.students || []);
      } else {
        setErrorMsg(res.error || 'Failed to load graduation audit data');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error connecting to audit service');
    } finally {
      setLoading(false);
    }
  };

  const fetchClearanceData = async () => {
    try {
      const q = new URLSearchParams({
        campusId: filters.campusId,
        status: 'ALL'
      });
      const res = await safeFetchJson(`/api/admin/clearance?${q.toString()}`);
      if (res.ok) {
        setClearances(res.clearances || []);
      }
    } catch (err) {
      console.error('Failed to load clearances', err);
    }
  };

  const handleInspectProgress = async (studentId: string) => {
    setLoading(true);
    try {
      const res = await safeFetchJson(`/api/admin/students/${studentId}/progress`);
      if (res.ok) {
        setSelectedStudentProgress(res);
        setShowProgressModal(true);
      } else {
        setErrorMsg(res.error || 'Failed to inspect student progress');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error loading student details');
    } finally {
      setLoading(false);
    }
  };

  const handleInitClearance = async (studentId: string) => {
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await safeFetchJson('/api/admin/clearance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId,
          academicYear: filters.academicYear
        })
      });
      if (res.ok) {
        setSuccessMsg(res.message || 'Clearance initialized successfully.');
        fetchAuditData();
        fetchClearanceData();
        setShowNewClearanceModal(false);
      } else {
        setErrorMsg(res.error || 'Failed to initialize clearance');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error initializing clearance');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveClearanceItem = async (clearanceId: string, category: string) => {
    const clr = clearances.find((c) => c.id === clearanceId);
    if (!clr) return;

    const updatedItems = clr.items.map((it: any) => {
      if (it.category === category) {
        return {
          ...it,
          status: 'APPROVED',
          remarks: 'Approved by Registrar Lead',
          updatedAt: new Date().toISOString()
        };
      }
      return it;
    });

    try {
      const res = await safeFetchJson(`/api/admin/clearance/${clearanceId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: updatedItems,
          adminName: 'Registrar Lead'
        })
      });

      if (res.ok) {
        setSuccessMsg('Clearance item approved successfully.');
        fetchClearanceData();
        fetchAuditData();
        if (selectedClearance && selectedClearance.id === clearanceId) {
          setSelectedClearance(res.clearance);
        }
      } else {
        setErrorMsg(res.error || 'Failed to update clearance item');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error approving clearance item');
    }
  };

  const handleOpenRejectModal = (clr: any, category: string) => {
    setSelectedClearance(clr);
    setRejectCategory(category);
    setRejectReason('');
    setShowRejectModal(true);
  };

  const handleConfirmRejectItem = async () => {
    if (!selectedClearance || !rejectReason) return;

    try {
      const res = await safeFetchJson(`/api/admin/clearance/${selectedClearance.id}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: rejectCategory,
          reason: rejectReason,
          adminName: 'Registrar Lead'
        })
      });

      if (res.ok) {
        setSuccessMsg('Clearance item rejected with reason recorded.');
        setShowRejectModal(false);
        fetchClearanceData();
        fetchAuditData();
        if (selectedClearance) {
          setSelectedClearance(res.clearance);
        }
      } else {
        setErrorMsg(res.error || 'Failed to reject clearance item');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error rejecting clearance item');
    }
  };

  const handleApproveClearanceComplete = async (clearanceId: string) => {
    try {
      const res = await safeFetchJson(`/api/admin/clearance/${clearanceId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminName: 'Registrar Lead',
          remarks: 'All departmental clearance audits complete and verified.'
        })
      });

      if (res.ok) {
        setSuccessMsg('Graduation clearance approved successfully.');
        fetchClearanceData();
        fetchAuditData();
        setShowClearanceModal(false);
      } else {
        setErrorMsg(res.error || 'Failed to approve complete clearance');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error approving clearance');
    }
  };

  const handleOpenGradModal = (studentItem: any) => {
    setTargetGradStudent(studentItem);
    setShowGradModal(true);
  };

  const handleConfirmGraduation = async () => {
    if (!targetGradStudent) return;

    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await safeFetchJson(`/api/admin/graduation/${targetGradStudent.studentId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(gradForm)
      });

      if (res.ok) {
        setSuccessMsg(res.message || 'Graduation approved successfully.');
        setShowGradModal(false);
        fetchAuditData();
        fetchClearanceData();
        if (onRefreshStats) onRefreshStats();
      } else {
        setErrorMsg(res.error || 'Failed to approve graduation');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error approving graduation');
    } finally {
      setLoading(false);
    }
  };

  const filteredAuditStudents = auditStudents.filter((s: any) => {
    if (!filters.searchQuery) return true;
    const q = filters.searchQuery.toLowerCase();
    return (
      (s.fullName && s.fullName.toLowerCase().includes(q)) ||
      (s.officialStudentId && s.officialStudentId.toLowerCase().includes(q)) ||
      (s.programName && s.programName.toLowerCase().includes(q))
    );
  });

  const graduatedStudents = auditStudents.filter((s: any) => s.progress?.eligibilityStatus === 'GRADUATED');

  return (
    <div className="space-y-6">
      {/* Notifications */}
      {errorMsg && (
        <div className="p-4 bg-red-900/40 border border-red-500/50 rounded-lg text-red-200 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
          <div className="flex-1 text-sm font-medium">{errorMsg}</div>
          <button onClick={() => setErrorMsg(null)} className="text-red-400 hover:text-red-200">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-emerald-900/40 border border-emerald-500/50 rounded-lg text-emerald-200 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <div className="flex-1 text-sm font-medium">{successMsg}</div>
          <button onClick={() => setSuccessMsg(null)} className="text-emerald-400 hover:text-emerald-200">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Sub Tab Navigation */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-amber-500/20 pb-3 gap-4">
        <div className="flex items-center gap-2">
          <GraduationCap className="w-6 h-6 text-amber-400" />
          <div>
            <h2 className="text-xl font-bold text-slate-100">Academic Progression & Graduation Engine</h2>
            <p className="text-xs text-slate-400">Phase 4E Canonical Progress Calculation, Clearance & Degree Conferral</p>
          </div>
        </div>

        <div className="flex items-center bg-slate-900/80 border border-amber-500/30 rounded-lg p-1">
          <button
            onClick={() => setSubTab('AUDIT')}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-all flex items-center gap-2 ${
              subTab === 'AUDIT'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-300 hover:text-amber-300'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            Progression & Audit ({auditStudents.length})
          </button>

          <button
            onClick={() => setSubTab('CLEARANCE')}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-all flex items-center gap-2 ${
              subTab === 'CLEARANCE'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-300 hover:text-amber-300'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            Clearance Workflow ({clearances.length})
          </button>

          <button
            onClick={() => setSubTab('GRADUATED')}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-all flex items-center gap-2 ${
              subTab === 'GRADUATED'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-300 hover:text-amber-300'
            }`}
          >
            <Award className="w-4 h-4" />
            Graduated Alumni ({graduatedStudents.length})
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-slate-900/90 border border-amber-500/20 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold uppercase tracking-wider">
            <Filter className="w-4 h-4 text-amber-400" />
            Audit Filters:
          </div>

          <select
            value={filters.campusId}
            onChange={(e) => setFilters({ ...filters, campusId: e.target.value })}
            className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:border-amber-500 outline-none"
          >
            <option value="ALL">All Campuses</option>
            {campuses.map((c: any) => (
              <option key={c.id} value={c.id}>
                {c.name?.en || c.name || c.id}
              </option>
            ))}
          </select>

          <select
            value={filters.programId}
            onChange={(e) => setFilters({ ...filters, programId: e.target.value })}
            className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:border-amber-500 outline-none"
          >
            <option value="ALL">All Programs</option>
            {programs.map((p: any) => (
              <option key={p.id} value={p.id}>
                {p.name?.en || p.name || p.id}
              </option>
            ))}
          </select>

          <select
            value={filters.eligibilityStatus}
            onChange={(e) => setFilters({ ...filters, eligibilityStatus: e.target.value })}
            className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:border-amber-500 outline-none"
          >
            <option value="ALL">All Eligibility Statuses</option>
            <option value="ELIGIBLE_PENDING_CLEARANCE">Eligible (Pending Clearance)</option>
            <option value="CLEARANCE_IN_PROGRESS">Clearance In Progress</option>
            <option value="CLEARED_FOR_GRADUATION">Cleared for Graduation</option>
            <option value="GRADUATED">Officially Graduated</option>
            <option value="NOT_ELIGIBLE">Not Eligible</option>
          </select>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search student name / ID..."
              value={filters.searchQuery}
              onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 focus:border-amber-500 outline-none"
            />
          </div>

          <button
            onClick={() => {
              fetchAuditData();
              fetchClearanceData();
            }}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 transition-all"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* TAB 1: ACADEMIC PROGRESSION & GRADUATION AUDIT TABLE */}
      {subTab === 'AUDIT' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
          <div className="p-4 bg-slate-950/60 border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-amber-400" />
              Student Academic Progression & Clearance Matrix
            </h3>
            <span className="text-xs text-slate-400">
              Showing {filteredAuditStudents.length} Students
            </span>
          </div>

          {filteredAuditStudents.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-sm">
              No student academic records found matching selected filters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider">
                    <th className="p-3">Student Info</th>
                    <th className="p-3">Program & Campus</th>
                    <th className="p-3">Credit Hours</th>
                    <th className="p-3">SGPA / CGPA</th>
                    <th className="p-3">Standing</th>
                    <th className="p-3">Eligibility Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-200">
                  {filteredAuditStudents.map((item: any) => {
                    const prog = item.progress;
                    const clearance = item.clearance;

                    return (
                      <tr key={item.studentId} className="hover:bg-slate-800/40 transition-colors">
                        <td className="p-3">
                          <div className="font-bold text-slate-100">{item.fullName}</div>
                          <div className="text-[11px] font-mono text-amber-400">{item.officialStudentId}</div>
                        </td>
                        <td className="p-3">
                          <div className="text-slate-200 font-medium">{item.programName}</div>
                          <div className="text-[11px] text-slate-400">Campus: {item.campusId} | {item.studyLevel}</div>
                        </td>
                        <td className="p-3 font-mono">
                          <div>Done: <span className="text-emerald-400 font-bold">{prog.totalCompletedCredits}</span> / {prog.requiredCredits}</div>
                          <div className="text-[10px] text-slate-400">Rem: {prog.remainingCredits} hrs | Fail: {prog.totalFailedCredits}</div>
                        </td>
                        <td className="p-3 font-mono">
                          <div>SGPA: <span className="text-slate-300">{prog.sgpa ? prog.sgpa.toFixed(2) : '0.00'}</span></div>
                          <div>CGPA: <span className="text-amber-400 font-bold">{prog.cgpa ? prog.cgpa.toFixed(2) : '0.00'}</span></div>
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            prog.academicStanding === 'GOOD_STANDING'
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                              : prog.academicStanding === 'GRADUATION_ELIGIBLE' || prog.academicStanding === 'GRADUATED'
                              ? 'bg-amber-950 text-amber-300 border border-amber-700'
                              : 'bg-red-950 text-red-300 border border-red-800'
                          }`}>
                            {prog.academicStanding.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="p-3">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                            prog.eligibilityStatus === 'CLEARED_FOR_GRADUATION'
                              ? 'bg-emerald-900/60 text-emerald-300 border border-emerald-500/50'
                              : prog.eligibilityStatus === 'ELIGIBLE_PENDING_CLEARANCE'
                              ? 'bg-blue-900/60 text-blue-300 border border-blue-500/50'
                              : prog.eligibilityStatus === 'CLEARANCE_IN_PROGRESS'
                              ? 'bg-amber-900/60 text-amber-300 border border-amber-500/50'
                              : prog.eligibilityStatus === 'GRADUATED'
                              ? 'bg-purple-900/60 text-purple-300 border border-purple-500/50'
                              : 'bg-rose-950/60 text-rose-300 border border-rose-500/50'
                          }`}>
                            {prog.eligibilityStatus === 'CLEARED_FOR_GRADUATION' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                            {prog.eligibilityStatus === 'ELIGIBLE_PENDING_CLEARANCE' && <Clock className="w-3.5 h-3.5 text-blue-400" />}
                            {prog.eligibilityStatus === 'CLEARANCE_IN_PROGRESS' && <Clock className="w-3.5 h-3.5 text-amber-400" />}
                            {prog.eligibilityStatus === 'GRADUATED' && <Award className="w-3.5 h-3.5 text-purple-400" />}
                            {prog.eligibilityStatus === 'NOT_ELIGIBLE' && <XCircle className="w-3.5 h-3.5 text-rose-400" />}
                            {prog.eligibilityStatus.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="p-3 text-right space-x-2">
                          <button
                            onClick={() => handleInspectProgress(item.studentId)}
                            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[11px] border border-slate-700 transition-all inline-flex items-center gap-1"
                          >
                            <Eye className="w-3 h-3 text-amber-400" />
                            Audit
                          </button>

                          {!clearance && prog.eligibilityStatus !== 'NOT_ELIGIBLE' && prog.eligibilityStatus !== 'GRADUATED' && (
                            <button
                              onClick={() => handleInitClearance(item.studentId)}
                              className="px-2.5 py-1 bg-blue-900/60 hover:bg-blue-800 text-blue-200 rounded text-[11px] border border-blue-500/40 transition-all inline-flex items-center gap-1"
                            >
                              <Plus className="w-3 h-3 text-blue-400" />
                              Init Clearance
                            </button>
                          )}

                          {(prog.eligibilityStatus === 'CLEARED_FOR_GRADUATION' || prog.eligibilityStatus === 'ELIGIBLE_PENDING_CLEARANCE') && (
                            <button
                              onClick={() => handleOpenGradModal(item)}
                              className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded text-[11px] shadow transition-all inline-flex items-center gap-1"
                            >
                              <Award className="w-3.5 h-3.5" />
                              Approve Graduation
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CLEARANCE WORKFLOW */}
      {subTab === 'CLEARANCE' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-slate-900/80 p-4 border border-slate-800 rounded-xl">
            <div>
              <h3 className="text-sm font-semibold text-slate-200">Institutional Clearance Records</h3>
              <p className="text-xs text-slate-400">Library, Finance, Registrar, Property & Administration Clearances</p>
            </div>

            <button
              onClick={() => setShowNewClearanceModal(true)}
              className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs shadow flex items-center gap-2 transition-all"
            >
              <Plus className="w-4 h-4" />
              New Clearance Request
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {clearances.length === 0 ? (
              <div className="col-span-full p-12 text-center text-slate-400 text-sm bg-slate-900/50 border border-slate-800 rounded-xl">
                No clearance workflows initiated yet.
              </div>
            ) : (
              clearances.map((clr: any) => {
                const isCleared = clr.status === 'CLEARED';
                const isRejected = clr.status === 'REJECTED';

                return (
                  <div key={clr.id} className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 flex flex-col justify-between hover:border-amber-500/40 transition-all space-y-4 shadow-lg">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                        <span className="text-[11px] font-mono text-amber-400 font-bold">{clr.officialStudentId || clr.studentId}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          isCleared
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                            : isRejected
                            ? 'bg-red-950 text-red-300 border border-red-800'
                            : 'bg-amber-950 text-amber-300 border border-amber-800'
                        }`}>
                          {clr.status}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-slate-100">{clr.studentName}</h4>
                      <p className="text-xs text-slate-400">{clr.programName} | Academic Year: {clr.academicYear}</p>

                      {/* Items checklist preview */}
                      <div className="space-y-1.5 pt-2">
                        {clr.items.map((it: any) => (
                          <div key={it.id} className="flex items-center justify-between text-xs bg-slate-950/60 p-2 rounded border border-slate-800/80">
                            <span className="text-slate-300 font-medium">{it.categoryLabel}</span>
                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              it.status === 'APPROVED'
                                ? 'bg-emerald-900/60 text-emerald-300'
                                : it.status === 'REJECTED'
                                ? 'bg-red-900/60 text-red-300'
                                : 'bg-slate-800 text-slate-400'
                            }`}>
                              {it.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                      <button
                        onClick={() => {
                          setSelectedClearance(clr);
                          setShowClearanceModal(true);
                        }}
                        className="text-xs text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Manage Audits
                      </button>

                      {!isCleared && (
                        <button
                          onClick={() => handleApproveClearanceComplete(clr.id)}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[11px] font-semibold transition-all flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Approve All
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 3: GRADUATED ALUMNI */}
      {subTab === 'GRADUATED' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
          <div className="p-4 bg-slate-950/60 border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <Award className="w-4 h-4 text-purple-400" />
              Officially Graduated Alumni Registry
            </h3>
            <span className="text-xs text-slate-400">{graduatedStudents.length} Graduated Students</span>
          </div>

          {graduatedStudents.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-sm">
              No official graduation approvals recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider">
                    <th className="p-3">Student Name</th>
                    <th className="p-3">Official ID</th>
                    <th className="p-3">Program</th>
                    <th className="p-3">Graduation Date</th>
                    <th className="p-3">Final CGPA</th>
                    <th className="p-3">Degree Class</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-200">
                  {graduatedStudents.map((item: any) => {
                    const g = item.graduationRecord || {};
                    return (
                      <tr key={item.studentId} className="hover:bg-slate-800/40 transition-colors">
                        <td className="p-3 font-bold text-slate-100">{item.fullName}</td>
                        <td className="p-3 font-mono text-amber-400">{item.officialStudentId}</td>
                        <td className="p-3">{item.programName}</td>
                        <td className="p-3 text-slate-300">{g.graduationDate || '2026-06-30'}</td>
                        <td className="p-3 font-mono font-bold text-amber-400">{g.cgpa ? g.cgpa.toFixed(2) : item.progress.cgpa.toFixed(2)}</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-950 text-purple-300 border border-purple-800">
                            {g.degreeClass || 'First Class'}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <button
                            onClick={() => handleInspectProgress(item.studentId)}
                            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[11px] border border-slate-700 transition-all inline-flex items-center gap-1"
                          >
                            <FileText className="w-3 h-3 text-amber-400" />
                            Official Transcript
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* MODAL 1: STUDENT PROGRESS AUDIT DETAILED BREAKDOWN */}
      {showProgressModal && selectedStudentProgress && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-amber-500/30 rounded-2xl max-w-3xl w-full p-6 space-y-6 max-h-[90vh] overflow-y-auto text-slate-200 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <GraduationCap className="w-6 h-6 text-amber-400" />
                <div>
                  <h3 className="text-lg font-bold text-slate-100">{selectedStudentProgress.progress?.studentName}</h3>
                  <p className="text-xs text-slate-400">Application Number / ID: {selectedStudentProgress.progress?.applicationNumber}</p>
                </div>
              </div>

              <button onClick={() => setShowProgressModal(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Metrics cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <div className="text-xs text-slate-400">Completed Credits</div>
                <div className="text-lg font-bold text-emerald-400 font-mono">
                  {selectedStudentProgress.progress?.totalCompletedCredits} / {selectedStudentProgress.progress?.requiredCredits}
                </div>
              </div>

              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <div className="text-xs text-slate-400">Remaining Credits</div>
                <div className="text-lg font-bold text-amber-400 font-mono">
                  {selectedStudentProgress.progress?.remainingCredits} hrs
                </div>
              </div>

              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <div className="text-xs text-slate-400">Cumulative GPA</div>
                <div className="text-lg font-bold text-amber-400 font-mono">
                  {selectedStudentProgress.progress?.cgpa ? selectedStudentProgress.progress.cgpa.toFixed(2) : '0.00'}
                </div>
              </div>

              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <div className="text-xs text-slate-400">Eligibility</div>
                <div className="text-xs font-bold text-emerald-300 mt-1 uppercase">
                  {selectedStudentProgress.progress?.eligibilityStatus.replace(/_/g, ' ')}
                </div>
              </div>
            </div>

            {/* Ineligibility reasons if any */}
            {selectedStudentProgress.progress?.ineligibilityReasons?.length > 0 && (
              <div className="bg-rose-950/40 border border-rose-500/40 rounded-xl p-4 space-y-2">
                <div className="text-xs font-bold text-rose-300 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-400" />
                  Graduation Criteria Deficiencies:
                </div>
                <ul className="list-disc list-inside text-xs text-rose-200 space-y-1 pl-1">
                  {selectedStudentProgress.progress.ineligibilityReasons.map((r: string, idx: number) => (
                    <li key={idx}>{r}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Completed Courses Table */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Completed Academic Courses / TVET Modules</h4>
              <div className="bg-slate-950 rounded-lg border border-slate-800 overflow-hidden text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-900 text-slate-400 font-semibold border-b border-slate-800">
                      <th className="p-2">Code</th>
                      <th className="p-2">Course Name</th>
                      <th className="p-2">Credits</th>
                      <th className="p-2">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-slate-300">
                    {selectedStudentProgress.progress?.completedCourses?.map((c: any, idx: number) => (
                      <tr key={idx}>
                        <td className="p-2 font-mono text-amber-400">{c.code}</td>
                        <td className="p-2 font-medium">{c.name}</td>
                        <td className="p-2 font-mono">{c.creditHours}</td>
                        <td className="p-2 font-bold text-emerald-400">{c.grade}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Remaining Courses if any */}
            {selectedStudentProgress.progress?.remainingCourses?.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider">Remaining Unfulfilled Courses</h4>
                <div className="bg-slate-950 rounded-lg border border-slate-800 p-3 text-xs space-y-1">
                  {selectedStudentProgress.progress.remainingCourses.map((c: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between text-slate-300">
                      <span><strong className="text-amber-400 font-mono">{c.code}</strong> - {c.name}</span>
                      <span className="text-slate-400 font-mono">{c.creditHours} hrs</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end pt-4 border-t border-slate-800">
              <button
                onClick={() => setShowProgressModal(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold"
              >
                Close Audit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: CLEARANCE DETAILS & DEPARTMENT MANAGEMENT */}
      {showClearanceModal && selectedClearance && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-amber-500/30 rounded-2xl max-w-2xl w-full p-6 space-y-6 max-h-[90vh] overflow-y-auto text-slate-200 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-100">Clearance Workflow Manager</h3>
                <p className="text-xs text-slate-400">Student: {selectedClearance.studentName} ({selectedClearance.officialStudentId})</p>
              </div>

              <button onClick={() => setShowClearanceModal(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              {selectedClearance.items.map((it: any) => (
                <div key={it.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-center justify-between gap-4">
                  <div>
                    <h5 className="text-sm font-bold text-slate-200">{it.categoryLabel}</h5>
                    <p className="text-xs text-slate-400">{it.remarks || 'No remarks recorded'}</p>
                    <span className={`inline-block mt-2 px-2 py-0.5 rounded text-[10px] font-bold ${
                      it.status === 'APPROVED'
                        ? 'bg-emerald-900/60 text-emerald-300'
                        : it.status === 'REJECTED'
                        ? 'bg-red-900/60 text-red-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}>
                      STATUS: {it.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {it.status !== 'APPROVED' && (
                      <button
                        onClick={() => handleApproveClearanceItem(selectedClearance.id, it.category)}
                        className="p-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-all"
                        title="Approve Category"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    )}

                    {it.status !== 'REJECTED' && (
                      <button
                        onClick={() => handleOpenRejectModal(selectedClearance, it.category)}
                        className="p-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg transition-all"
                        title="Reject Category"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-800">
              <button
                onClick={() => setShowClearanceModal(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold"
              >
                Close
              </button>

              <button
                onClick={() => handleApproveClearanceComplete(selectedClearance.id)}
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-xs shadow flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                Approve Entire Clearance
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: REJECTION REASON MODAL */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-rose-500/40 rounded-xl max-w-md w-full p-6 space-y-4 text-slate-200 shadow-2xl">
            <h3 className="text-base font-bold text-rose-300 flex items-center gap-2">
              <XCircle className="w-5 h-5 text-rose-400" />
              Record Rejection Reason
            </h3>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Mandatory Rejection Reason:</label>
              <textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Specify exact clearance deficit (e.g., Unpaid semester tuition balance ETB 3,500 / Unreturned library handbook)..."
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-100 focus:border-rose-500 outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowRejectModal(false)}
                className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRejectItem}
                disabled={!rejectReason.trim()}
                className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-bold rounded text-xs"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: APPROVE GRADUATION MODAL */}
      {showGradModal && targetGradStudent && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-500/40 rounded-2xl max-w-lg w-full p-6 space-y-5 text-slate-200 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-amber-400 flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400" />
                Confirm Official Degree / Diploma Conferral
              </h3>
              <button onClick={() => setShowGradModal(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
              <div>Student: <strong className="text-slate-100">{targetGradStudent.fullName}</strong></div>
              <div>Official ID: <strong className="text-amber-400 font-mono">{targetGradStudent.officialStudentId}</strong></div>
              <div>Program: <strong className="text-slate-200">{targetGradStudent.programName}</strong></div>
              <div>CGPA: <strong className="text-emerald-400 font-mono">{targetGradStudent.progress.cgpa.toFixed(2)}</strong></div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Academic Year</label>
                <input
                  type="text"
                  value={gradForm.academicYear}
                  onChange={(e) => setGradForm({ ...gradForm, academicYear: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 focus:border-amber-500 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Official Graduation Date</label>
                <input
                  type="date"
                  value={gradForm.graduationDate}
                  onChange={(e) => setGradForm({ ...gradForm, graduationDate: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 focus:border-amber-500 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Senate / Registrar Remarks</label>
                <textarea
                  rows={2}
                  value={gradForm.remarks}
                  onChange={(e) => setGradForm({ ...gradForm, remarks: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 focus:border-amber-500 outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => setShowGradModal(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmGraduation}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs shadow flex items-center gap-2"
              >
                <Award className="w-4 h-4" />
                Confirm & Register Graduation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5: NEW CLEARANCE REQUEST */}
      {showNewClearanceModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-500/30 rounded-2xl max-w-md w-full p-6 space-y-4 text-slate-200 shadow-2xl">
            <h3 className="text-base font-bold text-amber-400 flex items-center gap-2">
              <Plus className="w-5 h-5 text-amber-400" />
              Initialize Student Clearance
            </h3>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Select Student for Clearance:</label>
              <select
                value={newClearanceStudentId}
                onChange={(e) => setNewClearanceStudentId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-100 focus:border-amber-500 outline-none"
              >
                <option value="">-- Choose Student --</option>
                {auditStudents.map((s: any) => (
                  <option key={s.studentId} value={s.studentId}>
                    {s.fullName} ({s.officialStudentId})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setShowNewClearanceModal(false)}
                className="px-3.5 py-1.5 bg-slate-800 text-slate-300 rounded text-xs"
              >
                Cancel
              </button>
              <button
                onClick={() => handleInitClearance(newClearanceStudentId)}
                disabled={!newClearanceStudentId}
                className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold rounded text-xs"
              >
                Initialize Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
