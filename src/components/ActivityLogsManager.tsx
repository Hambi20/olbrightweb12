import React, { useState, useEffect, useMemo } from 'react';
import { AuditLog } from '../types';
import { safeFetchJson } from '../lib/api';
import {
  Shield,
  Search,
  Filter,
  RefreshCw,
  UserCheck,
  CheckCircle,
  XCircle,
  Settings,
  DollarSign,
  Building2,
  Tag,
  MessageSquare,
  AlertTriangle,
  Download,
  Trash2,
  Clock,
  User
} from 'lucide-react';

export const ActivityLogsManager: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedActionCategory, setSelectedActionCategory] = useState<string>('ALL');
  const [selectedAdmin, setSelectedAdmin] = useState<string>('ALL');
  const [clearing, setClearing] = useState<boolean>(false);
  const [showConfirmClear, setShowConfirmClear] = useState<boolean>(false);
  const [runningCheck, setRunningCheck] = useState<boolean>(false);
  const [auditCheckResult, setAuditCheckResult] = useState<any | null>(null);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const data = await safeFetchJson<AuditLog[]>('/api/admin/audit-logs');
      if (Array.isArray(data)) {
        setLogs(data);
      }
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRunIntegrityCheck = async () => {
    setRunningCheck(true);
    try {
      const res = await safeFetchJson<any>('/api/admin/run-student-integrity-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ force: true, adminName: 'Registrar Admin' })
      });
      setAuditCheckResult(res);
      await fetchLogs();
    } catch (err) {
      console.error('Failed to run student integrity check:', err);
    } finally {
      setRunningCheck(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const handleClearLogs = async () => {
    setClearing(true);
    try {
      await safeFetchJson('/api/admin/audit-logs/clear', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminName: 'Super Admin' })
      });
      setLogs([]);
      setShowConfirmClear(false);
    } catch (err) {
      console.error('Failed to clear audit logs:', err);
    } finally {
      setClearing(false);
    }
  };

  // Get list of unique admins for filter dropdown
  const uniqueAdmins = useMemo(() => {
    const set = new Set<string>();
    logs.forEach((log) => {
      if (log.adminName) set.add(log.adminName);
    });
    return Array.from(set);
  }, [logs]);

  // Action categories mapping
  const matchesCategory = (action: string, category: string): boolean => {
    if (category === 'ALL') return true;
    if (category === 'STUDENTS') return action.includes('STUDENT') || action.includes('STATUS');
    if (category === 'PAYMENTS') return action.includes('PAYMENT');
    if (category === 'PROGRAMS') return action.includes('PROGRAM');
    if (category === 'CAMPUSES') return action.includes('CAMPUS') || action.includes('ENTRANCE');
    if (category === 'REFERRALS') return action.includes('REFERRAL');
    if (category === 'SETTINGS') return action.includes('SETTINGS') || action.includes('SEED');
    if (category === 'QUESTIONS') return action.includes('QUESTION');
    return true;
  };

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const matchesSearch =
        searchTerm === '' ||
        log.adminName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.action?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.target?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.details?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCat = matchesCategory(log.action, selectedActionCategory);
      const matchesAdm = selectedAdmin === 'ALL' || log.adminName === selectedAdmin;

      return matchesSearch && matchesCat && matchesAdm;
    });
  }, [logs, searchTerm, selectedActionCategory, selectedAdmin]);

  // Compute metrics
  const todayStr = new Date().toISOString().split('T')[0];
  const logsToday = useMemo(() => {
    return logs.filter((l) => l.timestamp && l.timestamp.startsWith(todayStr)).length;
  }, [logs, todayStr]);

  const exportCSV = () => {
    if (filteredLogs.length === 0) return;
    const headers = ['Timestamp', 'Admin Name', 'Admin ID', 'Action', 'Target', 'Details'];
    const rows = filteredLogs.map((l) => [
      `"${l.timestamp}"`,
      `"${l.adminName || ''}"`,
      `"${l.adminId || ''}"`,
      `"${l.action || ''}"`,
      `"${(l.target || '').replace(/"/g, '""')}"`,
      `"${(l.details || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `OL-BRIGHT_Audit_Logs_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'PAYMENT_VERIFIED':
        return {
          bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
          icon: CheckCircle,
          label: 'Payment Verified'
        };
      case 'PAYMENT_REJECTED':
        return {
          bg: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
          icon: XCircle,
          label: 'Payment Rejected'
        };
      case 'STUDENT_EDIT':
      case 'STUDENT_APPROVED':
        return {
          bg: 'bg-sky-500/10 text-sky-400 border-sky-500/30',
          icon: UserCheck,
          label: 'Student Record Updated'
        };
      case 'PROGRAM_CREATE':
      case 'PROGRAM_UPDATE':
        return {
          bg: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
          icon: DollarSign,
          label: 'Program & Fee Change'
        };
      case 'CAMPUS_UPDATE':
      case 'ENTRANCE_CREATE':
      case 'ENTRANCE_UPDATE':
        return {
          bg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
          icon: Building2,
          label: 'Campus / Intake Config'
        };
      case 'REFERRAL_CREATE':
      case 'REFERRAL_UPDATE':
        return {
          bg: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
          icon: Tag,
          label: 'Referral Campaign'
        };
      case 'SETTINGS_UPDATE':
      case 'SEED_RESET':
        return {
          bg: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
          icon: Settings,
          label: 'System Settings'
        };
      case 'QUESTION_ANSWERED':
        return {
          bg: 'bg-teal-500/10 text-teal-400 border-teal-500/30',
          icon: MessageSquare,
          label: 'Student Q&A Answered'
        };
      case 'STUDENT_INCOMPLETE_PROFILE':
        return {
          bg: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
          icon: AlertTriangle,
          label: 'Incomplete Student Profile'
        };
      case 'STUDENT_INTEGRITY_AUDIT_COMPLETED':
        return {
          bg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
          icon: UserCheck,
          label: 'Daily Integrity Check Run'
        };
      default:
        return {
          bg: 'bg-slate-800 text-slate-300 border-slate-700',
          icon: Shield,
          label: action
        };
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header & Summary Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-amber-400">
            <Shield className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <span>Admin Activity & Audit Trail</span>
              <span className="text-xs bg-amber-500/20 text-amber-300 px-2.5 py-0.5 rounded-full border border-amber-500/30 font-semibold">
                Compliance Log
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Tracks all administrative actions, application status modifications, automated daily student checks, and registrar logs.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleRunIntegrityCheck}
            disabled={runningCheck}
            className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-xs transition shadow-lg shadow-amber-500/10 disabled:opacity-50"
            title="Run daily automated check to identify missing photos or incomplete mandatory fields for registrar follow-up"
          >
            <AlertTriangle className={`w-3.5 h-3.5 ${runningCheck ? 'animate-bounce' : ''}`} />
            <span>{runningCheck ? 'Auditing Profiles...' : 'Run Profile Integrity Check'}</span>
          </button>

          <button
            onClick={fetchLogs}
            disabled={loading}
            className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Logs</span>
          </button>

          <button
            onClick={exportCSV}
            disabled={filteredLogs.length === 0}
            className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold border border-slate-700 transition disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => setShowConfirmClear(true)}
            className="flex items-center space-x-2 px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold border border-rose-500/30 transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Logs</span>
          </button>
        </div>
      </div>

      {/* Audit Check Result Modal */}
      {auditCheckResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-lg w-full space-y-4 shadow-2xl text-slate-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-3 text-amber-400">
                <AlertTriangle className="w-6 h-6" />
                <h3 className="text-lg font-bold text-white">Daily Student Audit Result</h3>
              </div>
              <button
                onClick={() => setAuditCheckResult(null)}
                className="text-slate-400 hover:text-white text-xs px-2 py-1 bg-slate-800 rounded-lg"
              >
                ✕ Close
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
                  <p className="text-slate-400 font-medium">Checked</p>
                  <p className="text-lg font-bold text-white mt-1">{auditCheckResult.totalStudentsChecked}</p>
                </div>
                <div className="p-3 bg-amber-500/10 rounded-xl border border-amber-500/30">
                  <p className="text-amber-400 font-medium">Flagged Issues</p>
                  <p className="text-lg font-bold text-amber-300 mt-1">{auditCheckResult.flaggedCount}</p>
                </div>
                <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/30">
                  <p className="text-emerald-400 font-medium">Logs Written</p>
                  <p className="text-lg font-bold text-emerald-300 mt-1">{auditCheckResult.logsCreated}</p>
                </div>
              </div>

              {auditCheckResult.flaggedStudents && auditCheckResult.flaggedStudents.length > 0 ? (
                <div className="mt-3 space-y-2 max-h-60 overflow-y-auto pr-1">
                  <p className="font-semibold text-slate-300">Flagged Profiles for Registrar Follow-up:</p>
                  {auditCheckResult.flaggedStudents.map((s: any, idx: number) => (
                    <div key={idx} className="p-2.5 bg-slate-800/60 rounded-xl border border-slate-700 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-amber-300">{s.fullName} ({s.applicationNumber})</span>
                        <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-md font-mono">{s.phone}</span>
                      </div>
                      <p className="text-slate-400 text-[11px]">
                        Missing: <span className="text-rose-300 font-medium">{s.missingFields.join(', ')}</span>
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-center text-emerald-300">
                  🎉 All student profiles are complete! No missing photos or mandatory fields detected.
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setAuditCheckResult(null)}
                className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-semibold text-xs hover:bg-amber-400"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmClear && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-center space-x-3 text-rose-400">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="text-lg font-bold text-white">Clear All Audit Logs?</h3>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              Are you sure you want to purge all recorded admin activity logs? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3 pt-2">
              <button
                onClick={() => setShowConfirmClear(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={handleClearLogs}
                disabled={clearing}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-500 disabled:opacity-50 flex items-center space-x-2"
              >
                {clearing && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                <span>Purge Logs</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900/80 border border-slate-800/80 p-4 rounded-2xl flex items-center justify-between shadow-md">
          <div>
            <p className="text-xs text-slate-400 font-medium">Total Actions Logged</p>
            <p className="text-2xl font-black text-white mt-1">{logs.length}</p>
          </div>
          <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20">
            <Shield className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800/80 p-4 rounded-2xl flex items-center justify-between shadow-md">
          <div>
            <p className="text-xs text-slate-400 font-medium">Actions Recorded Today</p>
            <p className="text-2xl font-black text-emerald-400 mt-1">{logsToday}</p>
          </div>
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800/80 p-4 rounded-2xl flex items-center justify-between shadow-md">
          <div>
            <p className="text-xs text-slate-400 font-medium">Active Admin Operators</p>
            <p className="text-2xl font-black text-sky-400 mt-1">{uniqueAdmins.length || 1}</p>
          </div>
          <div className="p-3 bg-sky-500/10 text-sky-400 rounded-xl border border-sky-500/20">
            <User className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Controls & Filters */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Admin, Target, or Action..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="flex items-center space-x-2 text-xs text-slate-400">
            <Filter className="w-3.5 h-3.5 text-amber-400" />
            <span>Category:</span>
          </div>

          <select
            value={selectedActionCategory}
            onChange={(e) => setSelectedActionCategory(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500"
          >
            <option value="ALL">All Categories</option>
            <option value="STUDENTS">Students & Approvals</option>
            <option value="PAYMENTS">Payment Verification</option>
            <option value="PROGRAMS">Programs & Fees</option>
            <option value="CAMPUSES">Campuses & Intakes</option>
            <option value="REFERRALS">Referral Campaigns</option>
            <option value="SETTINGS">System Settings</option>
            <option value="QUESTIONS">Student Q&A</option>
          </select>

          {uniqueAdmins.length > 0 && (
            <select
              value={selectedAdmin}
              onChange={(e) => setSelectedAdmin(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500"
            >
              <option value="ALL">All Admin Users</option>
              {uniqueAdmins.map((adm) => (
                <option key={adm} value={adm}>
                  {adm}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Logs Table / List */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="p-12 text-center text-slate-400 space-y-2">
            <RefreshCw className="w-6 h-6 animate-spin text-amber-500 mx-auto" />
            <p className="text-xs">Fetching audit logs from server...</p>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="p-12 text-center text-slate-500 space-y-3">
            <Shield className="w-10 h-10 text-slate-700 mx-auto" />
            <p className="text-sm font-medium text-slate-400">No activity logs recorded yet matching criteria.</p>
            <p className="text-xs text-slate-600">
              Administrative changes like student status updates or fee adjustments will automatically appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/60">
            {filteredLogs.map((log) => {
              const badge = getActionBadge(log.action);
              const IconComp = badge.icon;
              const formattedTime = new Date(log.timestamp).toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
              });

              return (
                <div key={log.id} className="p-4 hover:bg-slate-800/40 transition flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start space-x-3.5">
                    <div className={`p-2.5 rounded-xl border ${badge.bg} shrink-0 mt-0.5`}>
                      <IconComp className="w-4 h-4" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${badge.bg}`}>
                          {badge.label}
                        </span>
                        <span className="text-xs font-semibold text-white">
                          Target: <code className="text-amber-300 font-mono bg-slate-950 px-1.5 py-0.5 rounded">{log.target || 'N/A'}</code>
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 font-medium leading-relaxed">
                        {log.details}
                      </p>
                    </div>
                  </div>

                  <div className="flex md:flex-col items-center md:items-end justify-between text-xs text-slate-400 shrink-0 border-t md:border-t-0 border-slate-800 pt-2 md:pt-0">
                    <div className="flex items-center space-x-1.5 text-slate-300">
                      <User className="w-3.5 h-3.5 text-amber-400" />
                      <span className="font-semibold text-white">{log.adminName || log.adminId || 'Admin'}</span>
                    </div>
                    <div className="flex items-center space-x-1 text-[11px] text-slate-500 mt-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      <span>{formattedTime}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
};
