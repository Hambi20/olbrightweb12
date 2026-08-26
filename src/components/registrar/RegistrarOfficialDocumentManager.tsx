import React, { useState, useEffect } from 'react';
import {
  Award,
  ShieldCheck,
  FileText,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Search,
  RefreshCw,
  Printer,
  Plus,
  QrCode,
  Fingerprint,
  ExternalLink,
  Ban,
  Filter,
  Eye,
  Check,
  X,
  User,
  Building2,
  BookOpen,
  Calendar,
  Lock,
  Layers
} from 'lucide-react';
import { safeFetchJson, renderText } from '../../lib/api';
import { CollegeLogo } from '../CollegeLogo';

const BRAND_NAVY = '#002244';
const BRAND_GOLD = '#C59B27';

interface RegistrarOfficialDocumentManagerProps {
  campuses: any[];
  programs: any[];
  students: any[];
  onRefreshStats?: () => void;
}

export const RegistrarOfficialDocumentManager: React.FC<RegistrarOfficialDocumentManagerProps> = ({
  campuses,
  programs,
  students,
  onRefreshStats
}) => {
  const [subTab, setSubTab] = useState<'LEDGER' | 'REQUESTS'>('LEDGER');

  // Filters
  const [filters, setFilters] = useState({
    campusId: 'ALL',
    documentType: 'ALL',
    status: 'ALL',
    searchQuery: ''
  });

  // Data States
  const [documents, setDocuments] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Modals
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [issueForm, setIssueForm] = useState({
    studentId: '',
    documentType: 'GRADUATION_CERTIFICATE',
    academicYear: '2025/2026',
    semester: '1',
    remarks: 'Issued for official employment and institutional verification.',
    requestId: '',
    adminName: 'Registrar General'
  });

  const [showRevokeModal, setShowRevokeModal] = useState(false);
  const [selectedDocToRevoke, setSelectedDocToRevoke] = useState<any | null>(null);
  const [revokeReason, setRevokeReason] = useState('');
  const [revoking, setRevoking] = useState(false);

  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<any | null>(null);

  const [showRejectReqModal, setShowRejectReqModal] = useState(false);
  const [selectedReqToReject, setSelectedReqToReject] = useState<any | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  // Fetch Documents Ledger
  const fetchDocuments = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const q = new URLSearchParams();
      if (filters.campusId !== 'ALL') q.set('campusId', filters.campusId);
      if (filters.documentType !== 'ALL') q.set('documentType', filters.documentType);
      if (filters.status !== 'ALL') q.set('status', filters.status);
      if (filters.searchQuery.trim()) q.set('search', filters.searchQuery.trim());

      const res = await safeFetchJson(`/api/admin/documents?${q.toString()}`);
      if (res && res.documents) {
        setDocuments(res.documents);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch academic documents ledger.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch Document Requests
  const fetchRequests = async () => {
    try {
      const q = new URLSearchParams();
      if (filters.campusId !== 'ALL') q.set('campusId', filters.campusId);
      if (filters.searchQuery.trim()) q.set('search', filters.searchQuery.trim());

      const res = await safeFetchJson(`/api/admin/document-requests?${q.toString()}`);
      if (res && res.requests) {
        setRequests(res.requests);
      }
    } catch (err: any) {
      console.error('Failed to fetch document requests:', err);
    }
  };

  useEffect(() => {
    fetchDocuments();
    fetchRequests();
  }, [filters.campusId, filters.documentType, filters.status]);

  // Handle Search Submission
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchDocuments();
    fetchRequests();
  };

  // Issue Document Action
  const handleIssueSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueForm.studentId) {
      setErrorMsg('Please select a valid student.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await safeFetchJson('/api/admin/documents/issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(issueForm)
      });

      if (res && res.ok) {
        setSuccessMsg(res.message || 'Document issued successfully with SHA-256 cryptographic seal.');
        setShowIssueModal(false);
        setIssueForm({
          studentId: '',
          documentType: 'GRADUATION_CERTIFICATE',
          academicYear: '2025/2026',
          semester: '1',
          remarks: 'Issued for official employment and institutional verification.',
          requestId: '',
          adminName: 'Registrar General'
        });
        fetchDocuments();
        fetchRequests();
        if (onRefreshStats) onRefreshStats();
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to issue academic document.');
    } finally {
      setLoading(false);
    }
  };

  // Revoke Document Action
  const handleRevokeSubmit = async () => {
    if (!selectedDocToRevoke || !revokeReason.trim()) {
      setErrorMsg('Please provide a mandatory revocation reason.');
      return;
    }

    setRevoking(true);
    setErrorMsg(null);
    try {
      const res = await safeFetchJson(`/api/admin/documents/${selectedDocToRevoke.id}/revoke`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reason: revokeReason.trim(),
          adminName: 'Registrar General'
        })
      });

      if (res && res.ok) {
        setSuccessMsg(`Document ${selectedDocToRevoke.id} has been revoked on the public ledger.`);
        setShowRevokeModal(false);
        setSelectedDocToRevoke(null);
        setRevokeReason('');
        fetchDocuments();
        if (onRefreshStats) onRefreshStats();
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to revoke document.');
    } finally {
      setRevoking(false);
    }
  };

  // Process Document Request Action (Approve / Reject)
  const handleProcessRequest = async (requestId: string, action: 'APPROVE' | 'REJECT', reason?: string) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await safeFetchJson(`/api/admin/document-requests/${requestId}/process`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          rejectionReason: reason || '',
          adminName: 'Registrar General'
        })
      });

      if (res && res.ok) {
        setSuccessMsg(`Document request ${action.toLowerCase()}d successfully.`);
        setShowRejectReqModal(false);
        setSelectedReqToReject(null);
        setRejectReason('');
        fetchRequests();
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to process document request.');
    } finally {
      setLoading(false);
    }
  };

  // Counts
  const activeCount = documents.filter(d => d.status === 'ACTIVE').length;
  const revokedCount = documents.filter(d => d.status === 'CANCELLED').length;
  const pendingRequestsCount = requests.filter(r => r.status === 'PENDING').length;

  return (
    <div className="space-y-6 text-left font-sans" id="registrar-official-document-manager">
      
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-[#002244] via-[#082b52] to-[#002244] text-white p-6 sm:p-7 rounded-2xl border border-[#0B2347] shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 w-72 h-72 bg-[#C59B27]/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C59B27]/20 border border-[#C59B27]/30 text-[#C59B27] text-xs font-bold uppercase tracking-wider">
              <Fingerprint className="h-3.5 w-3.5" />
              Phase 4F Official Credential Security Engine
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-serif">
              Official Document & Anti-Fraud Ledger Hub
            </h2>
            <p className="text-slate-300 text-xs sm:text-sm max-w-2xl">
              Issue, sign, and revoke official graduation certificates, transcripts, and grade reports backed by SHA-256 tamper-evident cryptographic hashes and instant QR code verification.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
            <button
              onClick={() => setShowIssueModal(true)}
              className="px-4 py-2.5 bg-[#C59B27] text-white text-xs font-bold rounded-xl hover:bg-[#b0881e] transition shadow flex items-center gap-1.5 shrink-0"
            >
              <Plus className="h-4 w-4" />
              Issue New Credential
            </button>
            <button
              onClick={() => { fetchDocuments(); fetchRequests(); }}
              disabled={loading}
              className="p-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl transition border border-white/10"
              title="Refresh Ledger"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Active Verified Documents</span>
            <h3 className="text-2xl font-black text-[#002244] mt-0.5">{activeCount}</h3>
          </div>
          <div className="h-11 w-11 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
            <ShieldCheck className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Pending Student Requests</span>
            <h3 className="text-2xl font-black text-amber-600 mt-0.5">{pendingRequestsCount}</h3>
          </div>
          <div className="h-11 w-11 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
            <Clock className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Revoked / Superseded</span>
            <h3 className="text-2xl font-black text-slate-700 mt-0.5">{revokedCount}</h3>
          </div>
          <div className="h-11 w-11 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 flex items-center justify-center">
            <Ban className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Notifications */}
      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-800 text-xs flex items-start gap-2.5">
          <AlertTriangle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold">Error Notice</p>
            <p className="mt-0.5">{errorMsg}</p>
          </div>
          <button onClick={() => setErrorMsg(null)} className="text-red-500 hover:text-red-700">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-start gap-2.5">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold">Operation Successful</p>
            <p className="mt-0.5">{successMsg}</p>
          </div>
          <button onClick={() => setSuccessMsg(null)} className="text-emerald-500 hover:text-emerald-700">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Sub Navigation Bar */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
        <button
          onClick={() => setSubTab('LEDGER')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            subTab === 'LEDGER'
              ? 'bg-[#002244] text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Layers className="h-4 w-4" />
          <span>Issued Credentials Ledger ({documents.length})</span>
        </button>

        <button
          onClick={() => setSubTab('REQUESTS')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            subTab === 'REQUESTS'
              ? 'bg-[#002244] text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Clock className="h-4 w-4" />
          <span>Student Requests Queue</span>
          {pendingRequestsCount > 0 && (
            <span className="px-1.5 py-0.5 bg-amber-500 text-white rounded-full text-[10px] font-black">
              {pendingRequestsCount}
            </span>
          )}
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <form onSubmit={handleSearch} className="relative flex-1 w-full">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-2.5" />
          <input
            type="text"
            placeholder="Search student, ID, verification code, or SHA-256 hash..."
            value={filters.searchQuery}
            onChange={(e) => setFilters(f => ({ ...f, searchQuery: e.target.value }))}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-400"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <select
            value={filters.campusId}
            onChange={(e) => setFilters(f => ({ ...f, campusId: e.target.value }))}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 font-semibold focus:outline-none"
          >
            <option value="ALL">All Campuses</option>
            {campuses.map(c => (
              <option key={c.id} value={c.id}>{renderText(c.name)}</option>
            ))}
          </select>

          {subTab === 'LEDGER' && (
            <>
              <select
                value={filters.documentType}
                onChange={(e) => setFilters(f => ({ ...f, documentType: e.target.value }))}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 font-semibold focus:outline-none"
              >
                <option value="ALL">All Document Types</option>
                <option value="GRADUATION_CERTIFICATE">Graduation Certificate</option>
                <option value="TRANSCRIPT">Official Transcript</option>
                <option value="SEMESTER_GRADE_REPORT">Semester Grade Report</option>
                <option value="ENROLLMENT_VERIFICATION_LETTER">Enrollment Letter</option>
              </select>

              <select
                value={filters.status}
                onChange={(e) => setFilters(f => ({ ...f, status: e.target.value }))}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 font-semibold focus:outline-none"
              >
                <option value="ALL">All Statuses</option>
                <option value="ACTIVE">ACTIVE (Verified)</option>
                <option value="CANCELLED">REVOKED</option>
                <option value="SUPERSEDED">SUPERSEDED</option>
              </select>
            </>
          )}
        </div>
      </div>

      {/* Tab Content: Issued Credentials Ledger */}
      {subTab === 'LEDGER' && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Document Ref & Code</th>
                  <th className="py-3 px-4">Student & Program</th>
                  <th className="py-3 px-4">Type & Term</th>
                  <th className="py-3 px-4">SHA-256 Ledger Hash</th>
                  <th className="py-3 px-4">Issuing Authority</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {documents.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      <ShieldCheck className="h-8 w-8 mx-auto text-slate-300 mb-2" />
                      <p className="font-bold">No academic documents match the selected filters.</p>
                      <p className="text-xs mt-1">Use the "Issue New Credential" button to generate official records.</p>
                    </td>
                  </tr>
                ) : (
                  documents.map((doc) => (
                    <tr key={doc.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3 px-4">
                        <div className="font-mono font-bold text-[#002244]">{doc.id}</div>
                        <div className="text-[10px] font-mono text-[#C59B27] font-extrabold mt-0.5">
                          Code: {doc.verificationCode} (v{doc.version})
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{doc.studentName}</div>
                        <div className="text-[11px] text-slate-500">
                          {doc.studentIdCode} • {renderText(doc.programName)}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-800">
                          {doc.documentType?.replace(/_/g, ' ')}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          AY: {doc.academicYear} | Sem: {doc.semester}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div 
                          className="font-mono text-[10px] bg-slate-100 p-1 rounded max-w-[140px] truncate text-slate-600 border border-slate-200"
                          title={doc.documentHash || 'Hash not available'}
                        >
                          {doc.documentHash ? `${doc.documentHash.slice(0, 10)}...${doc.documentHash.slice(-6)}` : 'N/A'}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-800">{doc.approvedBy}</div>
                        <div className="text-[10px] text-slate-400">
                          {new Date(doc.generatedAt).toLocaleDateString()}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                          doc.status === 'ACTIVE'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : doc.status === 'CANCELLED'
                            ? 'bg-rose-100 text-rose-800 border border-rose-300'
                            : 'bg-slate-100 text-slate-700 border border-slate-300'
                        }`}>
                          {doc.status === 'CANCELLED' ? 'REVOKED' : doc.status}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              setPreviewDoc(doc);
                              setShowPreviewModal(true);
                            }}
                            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 transition"
                            title="Preview / Print Document"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>

                          <a
                            href={`/verify?code=${doc.verificationCode}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-emerald-700 transition"
                            title="Open Public Ledger Verification"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>

                          {doc.status === 'ACTIVE' && (
                            <button
                              onClick={() => {
                                setSelectedDocToRevoke(doc);
                                setShowRevokeModal(true);
                              }}
                              className="p-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-600 transition"
                              title="Revoke Credential"
                            >
                              <Ban className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab Content: Student Document Requests Queue */}
      {subTab === 'REQUESTS' && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Request Ref</th>
                  <th className="py-3 px-4">Student & Major</th>
                  <th className="py-3 px-4">Requested Document</th>
                  <th className="py-3 px-4">Purpose / Remarks</th>
                  <th className="py-3 px-4">Requested Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {requests.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      <Clock className="h-8 w-8 mx-auto text-slate-300 mb-2" />
                      <p className="font-bold">No student credential requests found.</p>
                    </td>
                  </tr>
                ) : (
                  requests.map((req) => (
                    <tr key={req.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">
                        {req.id}
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{req.studentName}</div>
                        <div className="text-[11px] text-slate-500">
                          {req.studentIdCode} • {renderText(req.programName)}
                        </div>
                      </td>

                      <td className="py-3 px-4 font-bold text-[#002244]">
                        {req.documentType?.replace(/_/g, ' ')}
                      </td>

                      <td className="py-3 px-4 text-slate-600 max-w-xs truncate">
                        {req.purpose || 'N/A'}
                      </td>

                      <td className="py-3 px-4 text-slate-500">
                        {new Date(req.requestedAt).toLocaleDateString()}
                      </td>

                      <td className="py-3 px-4">
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                          req.status === 'ISSUED'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : req.status === 'APPROVED'
                            ? 'bg-blue-100 text-blue-800 border border-blue-300'
                            : req.status === 'REJECTED'
                            ? 'bg-rose-100 text-rose-800 border border-rose-300'
                            : 'bg-amber-100 text-amber-800 border border-amber-300'
                        }`}>
                          {req.status}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {req.status === 'PENDING' && (
                            <>
                              <button
                                onClick={() => {
                                  setIssueForm({
                                    studentId: req.studentId,
                                    documentType: req.documentType,
                                    academicYear: '2025/2026',
                                    semester: '1',
                                    remarks: req.purpose || 'Issued upon student request.',
                                    requestId: req.id,
                                    adminName: 'Registrar General'
                                  });
                                  setShowIssueModal(true);
                                }}
                                className="px-2.5 py-1 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition text-[11px] font-bold flex items-center gap-1"
                              >
                                <Check className="h-3 w-3" />
                                Approve & Issue
                              </button>

                              <button
                                onClick={() => {
                                  setSelectedReqToReject(req);
                                  setShowRejectReqModal(true);
                                }}
                                className="px-2 py-1 bg-slate-100 hover:bg-rose-50 text-rose-600 rounded-lg transition text-[11px] font-bold border border-slate-200"
                              >
                                Decline
                              </button>
                            </>
                          )}

                          {req.status === 'APPROVED' && (
                            <button
                              onClick={() => {
                                setIssueForm({
                                  studentId: req.studentId,
                                  documentType: req.documentType,
                                  academicYear: '2025/2026',
                                  semester: '1',
                                  remarks: req.purpose || 'Issued upon student request.',
                                  requestId: req.id,
                                  adminName: 'Registrar General'
                                });
                                setShowIssueModal(true);
                              }}
                              className="px-2.5 py-1 bg-[#C59B27] text-white rounded-lg hover:opacity-95 transition text-[11px] font-bold"
                            >
                              Sign & Issue
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Issue Modal */}
      {showIssueModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-scale-in text-left">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="h-9 w-9 rounded-xl bg-[#002244] text-white flex items-center justify-center">
                  <Fingerprint className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#002244]">Issue Official Credential</h3>
                  <p className="text-[11px] text-slate-500">Cryptographically signed on OL-BRIGHT Anti-Fraud Ledger</p>
                </div>
              </div>
              <button
                onClick={() => setShowIssueModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleIssueSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Target Student</label>
                <select
                  required
                  value={issueForm.studentId}
                  onChange={(e) => setIssueForm(f => ({ ...f, studentId: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 font-semibold focus:outline-none"
                >
                  <option value="">Select Enrolled Student...</option>
                  {students.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.fullName} ({s.studentId || s.applicationNumber}) • {s.studyLevel}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Credential / Document Type</label>
                <select
                  required
                  value={issueForm.documentType}
                  onChange={(e) => setIssueForm(f => ({ ...f, documentType: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 font-semibold focus:outline-none"
                >
                  <option value="GRADUATION_CERTIFICATE">Graduation Degree Certificate (Senate Conferred)</option>
                  <option value="TRANSCRIPT">Official Academic Transcript (Complete History)</option>
                  <option value="SEMESTER_GRADE_REPORT">Semester Grade Report (Official Term Statement)</option>
                  <option value="ENROLLMENT_VERIFICATION_LETTER">Enrollment Verification Letter</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Academic Year</label>
                  <input
                    type="text"
                    value={issueForm.academicYear}
                    onChange={(e) => setIssueForm(f => ({ ...f, academicYear: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Semester</label>
                  <select
                    value={issueForm.semester}
                    onChange={(e) => setIssueForm(f => ({ ...f, semester: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold"
                  >
                    <option value="1">Semester 1</option>
                    <option value="2">Semester 2</option>
                    <option value="3">Semester 3</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Purpose / Remarks</label>
                <textarea
                  rows={2}
                  value={issueForm.remarks}
                  onChange={(e) => setIssueForm(f => ({ ...f, remarks: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs"
                />
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-900 flex items-start gap-2">
                <ShieldCheck className="h-4 w-4 text-[#C59B27] shrink-0 mt-0.5" />
                <p>
                  Issuing will compute an immutable SHA-256 hash, register an 8-character verification token, supersede previous versions, and notify the student.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowIssueModal(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 bg-[#002244] text-white rounded-xl font-bold hover:bg-[#082b52] transition flex items-center gap-1.5"
                >
                  {loading ? 'Computing Hash & Signing...' : 'Sign & Register Credential'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Revocation Modal */}
      {showRevokeModal && selectedDocToRevoke && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-scale-in text-left">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
              <div className="h-10 w-10 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                <Ban className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Revoke Academic Credential</h3>
                <p className="text-xs text-slate-500">Document ID: {selectedDocToRevoke.id}</p>
              </div>
            </div>

            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-900 space-y-1">
              <p className="font-bold">Important Security Notice:</p>
              <p>
                Revoking will immediately mark this credential as CANCELLED on the public verification ledger. Third parties and employers verifying this code will be warned that the document is no longer valid.
              </p>
            </div>

            <div className="space-y-1 text-xs">
              <label className="block font-bold text-slate-700">Mandatory Revocation Reason</label>
              <textarea
                required
                rows={3}
                placeholder="e.g. Invalidation due to grade amendment / administrative cancellation / disciplinary action..."
                value={revokeReason}
                onChange={(e) => setRevokeReason(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-400"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowRevokeModal(false);
                  setSelectedDocToRevoke(null);
                  setRevokeReason('');
                }}
                className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 text-xs font-bold"
              >
                Keep Active
              </button>
              <button
                type="button"
                onClick={handleRevokeSubmit}
                disabled={revoking || !revokeReason.trim()}
                className="px-5 py-2 bg-rose-600 text-white rounded-xl text-xs font-bold hover:bg-rose-700 transition disabled:opacity-50"
              >
                {revoking ? 'Revoking on Ledger...' : 'Confirm Revocation'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Request Modal */}
      {showRejectReqModal && selectedReqToReject && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-scale-in text-left">
            <h3 className="text-base font-bold text-slate-900">Decline Document Request</h3>
            <p className="text-xs text-slate-500">
              Student: <strong>{selectedReqToReject.studentName}</strong> • Type: {selectedReqToReject.documentType}
            </p>

            <div className="space-y-1 text-xs">
              <label className="block font-bold text-slate-700">Reason for Declining</label>
              <textarea
                required
                rows={3}
                placeholder="e.g. Unresolved finance holds / incomplete academic clearance..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowRejectReqModal(false);
                  setSelectedReqToReject(null);
                }}
                className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleProcessRequest(selectedReqToReject.id, 'REJECT', rejectReason)}
                disabled={loading || !rejectReason.trim()}
                className="px-5 py-2 bg-rose-600 text-white rounded-xl text-xs font-bold hover:bg-rose-700 transition disabled:opacity-50"
              >
                Decline Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Document Print / Certificate Preview Modal */}
      {showPreviewModal && previewDoc && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl space-y-6 animate-scale-in text-left relative max-h-[90vh] overflow-y-auto">
            
            {/* Modal Actions */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-[#C59B27]" />
                <span className="font-bold text-sm text-[#002244]">
                  Official Credential Security Inspection
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3.5 py-1.5 bg-[#002244] text-white rounded-xl text-xs font-bold hover:bg-[#082b52] transition flex items-center gap-1.5"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print Official Form
                </button>
                <button
                  onClick={() => setShowPreviewModal(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Printable Document Paper Card */}
            <div className="border-4 border-double border-[#002244] p-6 sm:p-8 rounded-xl bg-slate-50/50 relative space-y-6">
              
              {/* Institution Seal & Header */}
              <div className="text-center space-y-1 border-b border-slate-200 pb-4">
                <h2 className="text-xl sm:text-2xl font-black text-[#002244] font-serif tracking-tight">
                  OL-BRIGHT INTERNATIONAL COLLEGE
                </h2>
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#C59B27]">
                  Office of the Registrar • Federal Democratic Republic of Ethiopia
                </p>
                <p className="text-[10px] text-slate-500 font-mono">
                  Accredited by Higher Education Relevance & Quality Agency (HERQA)
                </p>
              </div>

              {/* Document Title Banner */}
              <div className="text-center py-2 bg-[#002244] text-white rounded-lg font-serif font-bold text-base tracking-wider uppercase">
                {previewDoc.documentType?.replace(/_/g, ' ')}
              </div>

              {/* Candidate Info Grid */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Candidate Name</span>
                  <span className="font-extrabold text-sm text-slate-900">{previewDoc.studentName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Student ID / Application Ref</span>
                  <span className="font-mono font-bold text-slate-900">{previewDoc.studentIdCode}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Academic Program Major</span>
                  <span className="font-bold text-slate-800">{renderText(previewDoc.programName)}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Study Level & Campus</span>
                  <span className="font-bold text-slate-800">{previewDoc.studyLevel} • {renderText(previewDoc.campusName)}</span>
                </div>
              </div>

              {/* Statement of Conferral / Outcome */}
              {previewDoc.metadata?.conferralStatement ? (
                <div className="p-4 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 font-serif italic leading-relaxed text-center">
                  "{previewDoc.metadata.conferralStatement}"
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-white p-3.5 rounded-xl border border-slate-200">
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">Academic Term</span>
                    <span className="font-bold text-slate-800">{previewDoc.academicYear} (Sem {previewDoc.semester})</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">GPA / Standing</span>
                    <span className="font-bold text-emerald-700">GPA: {previewDoc.metadata?.gpa || 0} | CGPA: {previewDoc.metadata?.cgpa || 0}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">Document Status</span>
                    <span className="font-bold text-[#002244] uppercase">{previewDoc.status}</span>
                  </div>
                </div>
              )}

              {/* SHA-256 Anti-Fraud Digital Stamp */}
              <div className="bg-slate-900 text-slate-200 p-3.5 rounded-xl space-y-1.5 font-mono text-[10px]">
                <div className="flex items-center justify-between text-[#C59B27] font-bold">
                  <span className="flex items-center gap-1">
                    <Fingerprint className="h-3.5 w-3.5" />
                    CRYPTOGRAPHIC SHA-256 FINGERPRINT
                  </span>
                  <span>VERIFICATION CODE: {previewDoc.verificationCode}</span>
                </div>
                <div className="bg-black/60 p-2 rounded text-emerald-400 break-all select-all">
                  {previewDoc.documentHash || 'HASH-NOT-COMPUTED'}
                </div>
              </div>

              {/* Signatures & Seal Block */}
              <div className="pt-6 border-t border-slate-200 grid grid-cols-2 gap-8 text-center text-xs">
                <div className="space-y-1">
                  <div className="h-10 border-b border-dashed border-slate-400 flex items-end justify-center pb-1 font-serif italic text-slate-700">
                    {previewDoc.approvedBy}
                  </div>
                  <span className="font-bold text-[10px] uppercase text-slate-500">Registrar General</span>
                </div>
                <div className="space-y-1">
                  <div className="h-10 border-b border-dashed border-slate-400 flex items-end justify-center pb-1 font-serif italic text-slate-700">
                    Academic Senate Seal
                  </div>
                  <span className="font-bold text-[10px] uppercase text-slate-500">Senate Authority</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
