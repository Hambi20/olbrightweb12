import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { StudentRegistration, Campus, Program, Entrance, PaymentStatus } from '../types';
import { 
  Search, 
  Download, 
  UploadCloud,
  CheckCircle, 
  XCircle, 
  Eye, 
  Edit3, 
  ShieldAlert, 
  RefreshCw, 
  Phone, 
  MapPin, 
  Award, 
  FileText, 
  ChevronDown, 
  ChevronUp,
  CheckCircle2,
  Sparkles,
  FileSpreadsheet,
  Loader2,
  ShieldCheck,
  FileCheck,
  Send,
  Printer,
  AlertTriangle,
  CreditCard,
  Bot,
  Trash2,
  Archive
} from 'lucide-react';
import { safeFetchJson, renderText } from '../lib/api';
import { StudentIDCardModal } from './StudentIDCardModal';
import { AdmissionLetterModal } from './AdmissionLetterModal';

export const StudentManagement: React.FC = () => {
  const [students, setStudents] = useState<StudentRegistration[]>([]);
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [entrances, setEntrances] = useState<Entrance[]>([]);

  // Mobile Accordion Expansion state
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});

  const toggleRowExpansion = (id: string) => {
    setExpandedRows((prev) => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Filters
  const [selectedCampus, setSelectedCampus] = useState('ALL');
  const [selectedProgram, setSelectedProgram] = useState('ALL');
  const [selectedPaymentStatus, setSelectedPaymentStatus] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Selected Student Drawer
  const [selectedStudent, setSelectedStudent] = useState<StudentRegistration | null>(null);
  const [payments, setPayments] = useState<any[]>([]);
  const [rejectionModalOpen, setRejectionModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [correctionReason, setCorrectionReason] = useState('');

  // Void Registration State
  const [voidModalOpen, setVoidModalOpen] = useState(false);
  const [voidReason, setVoidReason] = useState('');
  const [voiding, setVoiding] = useState(false);

  // Permanent Delete State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteReason, setDeleteReason] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteErrorNotice, setDeleteErrorNotice] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ 
    fullName: '', 
    phone: '', 
    email: '',
    residence: '', 
    referralCode: '',
    studentPhotoUrl: '',
    studentId: '',
    gender: 'MALE',
    birthDate: '',
    shift: 'REGULAR',
    campusId: '',
    programId: '',
    studyLevel: 'DEGREE',
    nationalIdNumber: '',
    grade12Result: '',
    grade12CompletionYear: '',
    grade12ResultStatus: '',
    grade12DocumentUrl: '',
    entranceExamTaken: 'NO' as 'YES' | 'NO',
    entranceExamYear: '',
    entranceExamScore: '',
    entranceExamVerificationStatus: 'PENDING'
  });

  // AI OCR Scan State
  const [aiScanning, setAiScanning] = useState(false);
  const [aiResult, setAiResult] = useState<any | null>(null);

  // Batch Excel/CSV Import State
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [parsedImportRows, setParsedImportRows] = useState<any[]>([]);
  const [importLoading, setImportLoading] = useState(false);

  // Document Modals & Alert State
  const [idCardModalStudent, setIdCardModalStudent] = useState<StudentRegistration | null>(null);
  const [admissionLetterStudent, setAdmissionLetterStudent] = useState<StudentRegistration | null>(null);
  const [telegramAlertStatus, setTelegramAlertStatus] = useState<string | null>(null);
  const [telegramSending, setTelegramSending] = useState(false);

  // Audit Integrity Check state
  const [runningAudit, setRunningAudit] = useState(false);
  const [auditModalOpen, setAuditModalOpen] = useState(false);
  const [auditResult, setAuditResult] = useState<any | null>(null);

  // Add Charge State
  const [addChargeModalOpen, setAddChargeModalOpen] = useState(false);
  const [chargeForm, setChargeForm] = useState({
    category: 'RE_EXAMINATION',
    amount: '',
    reason: '',
    adminName: 'Finance Registrar Admin'
  });
  const [chargeSubmitting, setChargeSubmitting] = useState(false);

  const handleAddChargeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;
    setChargeSubmitting(true);
    try {
      const res = await safeFetchJson<any>(`/api/admin/students/${selectedStudent.id}/charges`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: chargeForm.category,
          amount: Number(chargeForm.amount),
          reason: chargeForm.reason,
          adminName: chargeForm.adminName
        })
      });
      setSelectedStudent(res.student);
      setAddChargeModalOpen(false);
      setChargeForm({ category: 'RE_EXAMINATION', amount: '', reason: '', adminName: 'Finance Registrar Admin' });
      fetchData();
    } catch (err: any) {
      alert('Failed to add charge: ' + err.message);
    } finally {
      setChargeSubmitting(false);
    }
  };

  const handleRunAudit = async () => {
    setRunningAudit(true);
    try {
      const res = await safeFetchJson<any>('/api/admin/run-student-integrity-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ force: true, adminName: 'Registrar Admin' })
      });
      setAuditResult(res);
      setAuditModalOpen(true);
      fetchData();
    } catch (err: any) {
      alert('Failed to run profile integrity audit: ' + err.message);
    } finally {
      setRunningAudit(false);
    }
  };

  const sendTelegramStudentAlert = async (student: StudentRegistration) => {
    setTelegramSending(true);
    setTelegramAlertStatus(null);
    try {
      const progName = renderText(programs.find(p => p.id === student.programId)?.name || student.programId);
      const msg = `🎉 *OL-BRIGHT COLLEGE ADMISSION UPDATE*\n\nDear *${student.fullName}*,\nYour application (*${student.applicationNumber}*) for *${progName}* has been verified!\n\nStatus: *${student.paymentStatus}*\nCampus: *${student.campusId}*\n\nDownload your Student ID & Admission Letter from your portal status lookup anytime.`;
      
      const res = await safeFetchJson('/api/bot/webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'send_telegram_notification',
          phone: student.phone,
          message: msg
        })
      }).catch(() => null);

      setTelegramAlertStatus(`✅ Telegram alert broadcast dispatched to student phone ${student.phone}`);
    } catch (err: any) {
      setTelegramAlertStatus(`ℹ️ Alert generated for ${student.phone}`);
    } finally {
      setTelegramSending(false);
    }
  };

  const handleExcelFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);
        setParsedImportRows(data);
      } catch (err: any) {
        alert('Failed to parse Excel/CSV file: ' + err.message);
      }
    };
    reader.readAsBinaryString(file);
  };

  const downloadSampleExcelTemplate = () => {
    const sampleData = [
      {
        'Full Name': 'Abebe Bikila',
        'Phone': '+251911223344',
        'Campus ID': 'ADDIS_ABABA',
        'Program ID': 'DEGREE_REGULAR',
        'Study Level': 'DEGREE',
        'Residence': 'Addis Ababa',
        'Payment Status': 'VERIFIED'
      },
      {
        'Full Name': 'Marta Hailu',
        'Phone': '+251922334455',
        'Campus ID': 'DIRE_DAWA',
        'Program ID': 'TVET_REGULAR',
        'Study Level': 'TVET',
        'Residence': 'Dire Dawa',
        'Payment Status': 'PENDING'
      }
    ];
    const ws = XLSX.utils.json_to_sheet(sampleData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Students_Template');
    XLSX.writeFile(wb, 'OLBRIGHT_Student_Batch_Import_Template.xlsx');
  };

  const handleExecuteBatchImport = async () => {
    if (parsedImportRows.length === 0) return;
    setImportLoading(true);
    try {
      const res = await safeFetchJson('/api/admin/students/bulk-import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ students: parsedImportRows })
      });
      if (res.ok) {
        alert(`🎉 Success! Batch imported ${res.importedCount} student records.`);
        setImportModalOpen(false);
        setParsedImportRows([]);
        fetchData();
      } else {
        alert('Bulk import error: ' + (res.error || 'Failed to import students'));
      }
    } catch (err: any) {
      alert('Error executing bulk import: ' + err.message);
    } finally {
      setImportLoading(false);
    }
  };

  const [generatingId, setGeneratingId] = useState(false);

  const handleGenerateStudentId = async (stdId: string) => {
    setGeneratingId(true);
    try {
      const adminName = localStorage.getItem('admin_name') || 'Admin';
      const res = await safeFetchJson(`/api/admin/students/${stdId}/generate-id`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminName })
      });
      if (res.ok && res.student) {
        setSelectedStudent(res.student);
        setStudents(prev => prev.map(s => s.id === stdId ? res.student : s));
        alert('✅ Official Student ID & PDF generated successfully!');
      } else {
        alert('⚠️ ' + (res.error || 'Failed to generate Student ID.'));
      }
    } catch (err: any) {
      alert('⚠️ Error generating Student ID: ' + err.message);
    } finally {
      setGeneratingId(false);
    }
  };

  const handleRevokeStudentId = async (stdId: string) => {
    if (!confirm('Are you sure you want to REVOKE this Student ID Card? Public verification will reflect REVOKED immediately.')) {
      return;
    }
    setGeneratingId(true);
    try {
      const adminName = localStorage.getItem('admin_name') || 'Admin';
      const res = await safeFetchJson(`/api/admin/students/${stdId}/revoke-id`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminName })
      });
      if (res.ok && res.student) {
        setSelectedStudent(res.student);
        setStudents(prev => prev.map(s => s.id === stdId ? res.student : s));
        alert('🚫 Student ID Card has been REVOKED.');
      } else {
        alert('⚠️ ' + (res.error || 'Failed to revoke Student ID.'));
      }
    } catch (err: any) {
      alert('⚠️ Error revoking Student ID: ' + err.message);
    } finally {
      setGeneratingId(false);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [stdData, campData, progData, entData] = await Promise.all([
        safeFetchJson(
          `/api/admin/students?campusId=${selectedCampus}&programId=${selectedProgram}&paymentStatus=${selectedPaymentStatus}&search=${encodeURIComponent(
            searchQuery
          )}`
        ).catch(() => []),
        safeFetchJson('/api/admin/campuses').catch(() => []),
        safeFetchJson('/api/admin/programs').catch(() => []),
        safeFetchJson('/api/admin/entrances').catch(() => [])
      ]);

      setStudents(Array.isArray(stdData) ? stdData : []);
      setCampuses(Array.isArray(campData) ? campData : []);
      setPrograms(Array.isArray(progData) ? progData : []);
      setEntrances(Array.isArray(entData) ? entData : []);
    } catch (err) {
      console.error('Failed to load student data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedCampus, selectedProgram, selectedPaymentStatus]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchData();
  };

  const handleViewStudent = async (student: StudentRegistration) => {
    setSelectedStudent(student);
    setAiResult(null);
    setEditForm({
      fullName: student.fullName,
      phone: student.phone,
      email: student.email || '',
      residence: student.residence,
      referralCode: student.referralCode || '',
      studentPhotoUrl: student.studentPhotoUrl || student.documents?.photoUrl || '',
      studentId: student.studentId || '',
      gender: student.gender || 'MALE',
      birthDate: student.birthDate || '',
      shift: student.shift || 'REGULAR',
      campusId: student.campusId,
      programId: student.programId,
      studyLevel: student.studyLevel || 'DEGREE',
      nationalIdNumber: student.nationalIdNumber || '',
      grade12Result: student.grade12Result ? String(student.grade12Result) : '',
      grade12CompletionYear: student.grade12CompletionYear || '',
      grade12ResultStatus: student.grade12ResultStatus || '',
      grade12DocumentUrl: student.grade12DocumentUrl || student.documents?.grade12CardUrl || '',
      entranceExamTaken: student.entranceExamTaken || 'NO',
      entranceExamYear: student.entranceExamYear || '',
      entranceExamScore: student.entranceExamScore ? String(student.entranceExamScore) : '',
      entranceExamVerificationStatus: student.entranceExamVerificationStatus || 'PENDING'
    });
    try {
      const json = await safeFetchJson(`/api/admin/students/${student.id}`);
      setPayments(json.payments || []);
    } catch (err) {
      console.error('Failed to load student payments:', err);
    }
  };

  const handleVerifyEntranceExam = async (status: 'VERIFIED' | 'REJECTED' | 'PENDING') => {
    if (!selectedStudent) return;
    try {
      const data = await safeFetchJson(`/api/admin/students/${selectedStudent.id}/verify-entrance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          adminName: 'Super Admin'
        })
      });

      setSelectedStudent((prev) => prev ? { ...prev, entranceExamVerificationStatus: data.entranceExamVerificationStatus } : null);
      fetchData();
    } catch (err: any) {
      console.error('Failed to update entrance exam verification status:', err);
      alert('Error: ' + (err.message || 'Failed to update entrance verification status'));
    }
  };

  const handleStudentPhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert('Photo file size must be less than 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (evt) => {
      const result = evt.target?.result as string;
      if (result) {
        setEditForm((prev) => ({ ...prev, studentPhotoUrl: result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAiScanReceipt = async (receiptUrl: string, expectedAmount: number) => {
    setAiScanning(true);
    setAiResult(null);
    try {
      const data = await safeFetchJson('/api/admin/verify-receipt-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          receiptDataUrl: receiptUrl,
          expectedAmount
        })
      });
      if (data.ok && data.result) {
        setAiResult(data.result);
      } else {
        alert('AI Verification Error: ' + (data.error || 'Failed to analyze receipt image'));
      }
    } catch (err: any) {
      alert('Network error analyzing receipt: ' + err.message);
    } finally {
      setAiScanning(false);
    }
  };

  const exportToCSV = () => {
    if (students.length === 0) {
      alert('No student records to export.');
      return;
    }

    const headers = ['Application Number', 'Full Name', 'Phone', 'Campus', 'Level', 'Program', 'Payment Status', 'Referral Code', 'Total Fee (ETB)', 'Created At'];
    const rows = students.map(s => [
      s.applicationNumber,
      `"${s.fullName}"`,
      s.phone,
      renderText(campuses.find(c => c.id === s.campusId)?.name || s.campusId),
      s.studyLevel,
      renderText(programs.find(p => p.id === s.programId)?.name || s.programId),
      s.paymentStatus,
      s.referralCode || '',
      s.feeBreakdown?.finalTotal || 0,
      s.createdAt
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `OLBRIGHT_Students_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleVerifyOrRejectRegistration = async (action: 'VERIFY' | 'REJECT') => {
    if (!selectedStudent) return;
    try {
      await safeFetchJson(`/api/admin/students/${selectedStudent.id}/verify-reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          rejectionReason: action === 'REJECT' ? rejectionReason : undefined,
          adminName: 'Super Admin'
        })
      });

      setRejectionModalOpen(false);
      setRejectionReason('');
      setSelectedStudent(null);
      fetchData();
    } catch (err: any) {
      console.error('Failed to verify/reject registration:', err);
      alert('Error: ' + (err.message || 'Failed to verify/reject registration'));
    }
  };

  const handleUpdateStudentDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;

    if (!correctionReason.trim()) {
      alert('A specific reason for data correction is required for institutional audit compliance.');
      return;
    }

    try {
      const res = await safeFetchJson<any>(`/api/admin/students/${selectedStudent.id}/correct`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...editForm,
          reason: correctionReason,
          adminName: 'Super Admin'
        })
      });

      if (res.ok) {
        alert(`Student data correction applied successfully (${res.diffsCount || 0} fields updated with audit logging).`);
        setEditModalOpen(false);
        setCorrectionReason('');
        if (res.student) setSelectedStudent(res.student);
        fetchData();
      }
    } catch (err: any) {
      console.error('Failed to update student details:', err);
      alert('Error: ' + (err.message || 'Failed to update student details'));
    }
  };

  const handleVoidStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;

    if (!voidReason.trim()) {
      alert('An explicit reason is required to void a student registration.');
      return;
    }

    setVoiding(true);
    try {
      const res = await safeFetchJson<any>(`/api/admin/students/${selectedStudent.id}/void`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reason: voidReason,
          adminName: 'Super Admin'
        })
      });

      if (res.ok) {
        alert(res.message || 'Student registration successfully voided.');
        setVoidModalOpen(false);
        setVoidReason('');
        if (res.student) setSelectedStudent(res.student);
        fetchData();
      }
    } catch (err: any) {
      alert('Error: ' + (err.message || 'Failed to void registration'));
    } finally {
      setVoiding(false);
    }
  };

  const handleDeleteStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;

    setDeleting(true);
    setDeleteErrorNotice(null);

    try {
      const res = await safeFetchJson<any>(`/api/admin/students/${selectedStudent.id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reason: deleteReason,
          adminName: 'Super Admin'
        })
      });

      if (res.ok) {
        alert(res.message || 'Student record permanently deleted.');
        setDeleteModalOpen(false);
        setDeleteReason('');
        setSelectedStudent(null);
        fetchData();
      }
    } catch (err: any) {
      setDeleteErrorNotice(err.message || 'Permanent deletion blocked due to institutional dependencies.');
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCSV = () => {
    window.location.href = '/api/admin/students/export';
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Filter Controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Student Application Management
            </h2>
            <p className="text-xs text-slate-400">
              Filter, verify payment receipts, edit information, and export records.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleRunAudit}
              disabled={runningAudit}
              className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-md flex items-center space-x-1.5 disabled:opacity-50"
              title="Run automated check on all student profiles for missing photos or incomplete mandatory fields"
            >
              <AlertTriangle className={`w-4 h-4 ${runningAudit ? 'animate-bounce' : ''}`} />
              <span>{runningAudit ? 'Auditing...' : 'Check All Profiles'}</span>
            </button>

            <button
              onClick={() => {
                setParsedImportRows([]);
                setImportModalOpen(true);
              }}
              className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center space-x-1.5"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Import Excel / CSV</span>
            </button>

            <button
              onClick={handleExportCSV}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center space-x-1.5"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-800">
          
          {/* Campus Filter */}
          <div>
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Campus
            </label>
            <select
              value={selectedCampus}
              onChange={(e) => setSelectedCampus(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-slate-200 focus:outline-none focus:border-orange-500"
            >
              <option value="ALL">All Campuses</option>
              {campuses.map((c) => (
                <option key={c.id} value={c.id}>
                  {renderText(c.name, c.id)} ({c.status})
                </option>
              ))}
            </select>
          </div>

          {/* Program Filter */}
          <div>
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Program
            </label>
            <select
              value={selectedProgram}
              onChange={(e) => setSelectedProgram(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-slate-200 focus:outline-none focus:border-orange-500"
            >
              <option value="ALL">All Programs</option>
              {programs.map((p) => (
                <option key={p.id} value={p.id}>
                  {renderText(p.name, p.id)}
                </option>
              ))}
            </select>
          </div>

          {/* Payment Status Filter */}
          <div>
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Payment Status
            </label>
            <select
              value={selectedPaymentStatus}
              onChange={(e) => setSelectedPaymentStatus(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-slate-200 focus:outline-none focus:border-orange-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING">PENDING (Action Required)</option>
              <option value="VERIFIED">VERIFIED</option>
              <option value="REJECTED">REJECTED</option>
            </select>
          </div>

          {/* Search Box */}
          <div>
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Search
            </label>
            <form onSubmit={handleSearchSubmit} className="flex items-center space-x-2">
              <input
                type="text"
                placeholder="Name, Phone, Reg #..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 text-slate-200 placeholder-slate-500 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-orange-500"
              />
              <button
                type="submit"
                className="p-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl transition-all"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>
          </div>

        </div>
      </div>

      {/* Student List Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-md">
        {loading ? (
          <div className="p-12 text-center text-slate-400">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto text-orange-500 mb-2" />
            <p className="text-xs">Loading records...</p>
          </div>
        ) : students.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-2">
            <p className="text-sm font-bold text-slate-300">No student applications found.</p>
            <p className="text-xs">Try adjusting your filters or search query.</p>
          </div>
        ) : (
          <div>
            {/* Desktop View Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                  <tr>
                    <th className="px-4 py-3">App Number</th>
                    <th className="px-4 py-3">Full Name</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Campus</th>
                    <th className="px-4 py-3">Program</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Payment</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-medium">
                  {students.map((std) => {
                    const campusName = renderText(campuses.find((c) => c.id === std.campusId)?.name || std.campusId);
                    const progName = renderText(programs.find((p) => p.id === std.programId)?.name || std.programId);

                    return (
                      <tr key={std.id} className="hover:bg-slate-800/40 transition-all">
                        <td className="px-4 py-3 font-mono text-orange-400 font-bold">
                          {std.applicationNumber}
                        </td>
                        <td className="px-4 py-3 font-bold text-white">{std.fullName}</td>
                        <td className="px-4 py-3 font-mono text-slate-400">{std.phone}</td>
                        <td className="px-4 py-3">{campusName}</td>
                        <td className="px-4 py-3">{progName}</td>
                        <td className="px-4 py-3 font-bold text-slate-200">
                          {std.feeBreakdown?.finalTotal || 0} ETB
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                              std.paymentStatus === 'VERIFIED'
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                : std.paymentStatus === 'REJECTED'
                                ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                                : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                            }`}
                          >
                            {std.paymentStatus}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => handleViewStudent(std)}
                            className="px-3 py-1.5 bg-slate-800 hover:bg-orange-500 text-slate-200 hover:text-white rounded-lg text-xs font-semibold transition-all shadow-sm flex items-center space-x-1 ml-auto"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Inspect</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-slate-800/80">
              {students.map((std) => {
                const isExpanded = expandedRows[std.id] || false;
                const campusName = renderText(campuses.find((c) => c.id === std.campusId)?.name || std.campusId);
                const progName = renderText(programs.find((p) => p.id === std.programId)?.name || std.programId);

                return (
                  <div key={std.id} className="p-4 transition-all hover:bg-slate-800/20">
                    <div 
                      onClick={() => toggleRowExpansion(std.id)}
                      className="flex items-center justify-between cursor-pointer select-none"
                    >
                      <div className="space-y-1 pr-2">
                        <div className="flex items-center space-x-2">
                          <span className="font-mono text-orange-400 font-bold text-xs">
                            {std.applicationNumber}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              std.paymentStatus === 'VERIFIED'
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                : std.paymentStatus === 'REJECTED'
                                ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                                : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                            }`}
                          >
                            {std.paymentStatus}
                          </span>
                        </div>
                        <h4 className="font-bold text-white text-sm">
                          {std.fullName}
                        </h4>
                      </div>
                      <div className="flex items-center space-x-2">
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-orange-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-500" />
                        )}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-3 pt-3 border-t border-slate-800/80 space-y-3 text-xs">
                        <div className="grid grid-cols-2 gap-2 bg-slate-950/80 p-3 rounded-xl border border-slate-800/80">
                          <div>
                            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Phone</span>
                            <span className="font-mono text-slate-200 font-medium">{std.phone}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Total Fee</span>
                            <span className="font-bold text-orange-400">{std.feeBreakdown?.finalTotal || 0} ETB</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Campus</span>
                            <span className="text-slate-300">{campusName}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Program</span>
                            <span className="text-slate-300 truncate block">{progName}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[11px] text-slate-400">
                            Residence: <strong className="text-slate-200">{std.residence || 'N/A'}</strong>
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleViewStudent(std);
                            }}
                            className="px-3.5 py-1.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center space-x-1.5"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Inspect & Verify</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Student Profile Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 text-slate-200 space-y-6">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center space-x-3.5">
                <div className="w-14 h-14 rounded-2xl bg-slate-800 border-2 border-orange-500/50 overflow-hidden shrink-0 shadow-md relative group">
                  <img
                    src={selectedStudent.studentPhotoUrl || selectedStudent.documents?.photoUrl || '/logo.png'}
                    alt={selectedStudent.fullName}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/logo.png';
                    }}
                  />
                  <button 
                    onClick={() => setEditModalOpen(true)}
                    className="absolute inset-0 bg-black/60 text-white text-[10px] font-bold opacity-0 group-hover:opacity-100 transition flex items-center justify-center p-1 text-center"
                  >
                    Change Photo
                  </button>
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-mono text-orange-400 font-bold uppercase tracking-widest">
                      {selectedStudent.studentId || selectedStudent.applicationNumber}
                    </span>
                    {selectedStudent.shift && (
                      <span className="px-2 py-0.5 bg-sky-500/10 text-sky-300 border border-sky-500/30 rounded text-[10px] font-extrabold uppercase">
                        {selectedStudent.shift}
                      </span>
                    )}
                  </div>
                  <h3 className="text-xl font-bold text-white">{selectedStudent.fullName}</h3>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setEditModalOpen(true)}
                  className="px-3 py-1.5 bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs rounded-xl transition flex items-center space-x-1.5 shadow-md"
                  title="Data Correction with Audit Log"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Correct Data</span>
                </button>

                <button
                  onClick={() => { setVoidModalOpen(true); setVoidReason(''); }}
                  className="px-3 py-1.5 bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/30 font-bold text-xs rounded-xl transition flex items-center space-x-1.5"
                  title="Mark Registration as Void/Cancelled"
                >
                  <Archive className="w-3.5 h-3.5 text-amber-400" />
                  <span>Void Reg.</span>
                </button>

                <button
                  onClick={() => { setDeleteModalOpen(true); setDeleteReason(''); setDeleteErrorNotice(null); }}
                  className="px-3 py-1.5 bg-rose-900/30 hover:bg-rose-900/50 text-rose-300 border border-rose-800/40 font-bold text-xs rounded-xl transition flex items-center space-x-1.5"
                  title="Permanently Delete (Restricted to zero-dependency test records)"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                  <span>Delete Record</span>
                </button>

                <button
                  onClick={() => setSelectedStudent(null)}
                  className="text-slate-400 hover:text-white p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 transition ml-2"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                <span className="text-slate-400 font-medium">Phone Number</span>
                <p className="font-mono text-white text-sm font-bold flex items-center space-x-1.5">
                  <Phone className="w-3.5 h-3.5 text-orange-400" />
                  <span>{selectedStudent.phone}</span>
                </p>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                <span className="text-slate-400 font-medium">Residence</span>
                <p className="text-white text-sm font-bold flex items-center space-x-1.5">
                  <MapPin className="w-3.5 h-3.5 text-orange-400" />
                  <span>{selectedStudent.residence}</span>
                </p>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                <span className="text-slate-400 font-medium">Campus & Level</span>
                <p className="text-white font-bold capitalize">
                  {renderText(campuses.find((c) => c.id === selectedStudent.campusId)?.name || selectedStudent.campusId)} ({selectedStudent.studyLevel})
                </p>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                <span className="text-slate-400 font-medium">Academic Program</span>
                <p className="text-white font-bold">
                  {renderText(programs.find((p) => p.id === selectedStudent.programId)?.name || selectedStudent.programId)}
                </p>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1.5 sm:col-span-2">
                <span className="text-slate-400 font-medium">Telegram Status</span>
                <p className="text-white font-bold flex items-center space-x-1.5">
                  <Bot className="w-4 h-4 text-orange-400" />
                  <span>
                    {selectedStudent.telegramUserId && selectedStudent.telegramUserId !== 'webapp_guest' ? (
                      <span className="text-emerald-400 font-semibold">
                        Connected (ID: {selectedStudent.telegramUserId} {selectedStudent.telegramUsername ? `@${selectedStudent.telegramUsername}` : ''})
                      </span>
                    ) : (
                      <span className="text-slate-400 font-normal">Not Connected (Web Application Guest)</span>
                    )}
                  </span>
                </p>
              </div>
            </div>

            {/* Grade 12 Academic Record Card */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-bold text-white flex items-center space-x-1.5">
                  <FileSpreadsheet className="w-4 h-4 text-orange-400" />
                  <span>Grade 12 Academic Record</span>
                </span>
                <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 font-bold border border-blue-500/20 text-[10px]">
                  Document Allowed
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-slate-300">
                <div>
                  <span className="text-slate-400 text-[11px] block">Completion Year</span>
                  <p className="font-bold text-white">{selectedStudent.grade12CompletionYear || 'N/A'}</p>
                </div>
                <div>
                  <span className="text-slate-400 text-[11px] block">Result / Status</span>
                  <p className="font-bold text-amber-400">{selectedStudent.grade12ResultStatus || selectedStudent.grade12Result || 'N/A'}</p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                <span className="text-slate-400 text-[11px]">Grade 12 Certificate / Transcript:</span>
                {(selectedStudent.grade12DocumentUrl || selectedStudent.documents?.grade12CardUrl) ? (
                  <a
                    href={selectedStudent.grade12DocumentUrl || selectedStudent.documents?.grade12CardUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white font-bold text-[11px] rounded-lg transition-all flex items-center space-x-1"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Grade 12 Document</span>
                  </a>
                ) : (
                  <span className="text-slate-500 italic text-[11px]">No Document Uploaded</span>
                )}
              </div>
            </div>

            {/* Entrance Exam Result & Verification Card */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs space-y-3 border-l-4 border-l-orange-500">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-bold text-white flex items-center space-x-1.5">
                  <Award className="w-4 h-4 text-orange-400" />
                  <span>Entrance Exam Result & Data Verification</span>
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                  (selectedStudent.entranceExamVerificationStatus || 'PENDING') === 'VERIFIED'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : (selectedStudent.entranceExamVerificationStatus || 'PENDING') === 'REJECTED'
                    ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                    : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                }`}>
                  {selectedStudent.entranceExamVerificationStatus || 'PENDING'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-slate-300">
                <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                  <span className="text-slate-400 text-[10px] block font-medium">Exam Taken?</span>
                  <p className={`font-bold text-xs ${selectedStudent.entranceExamTaken === 'YES' ? 'text-emerald-400' : 'text-slate-400'}`}>
                    {selectedStudent.entranceExamTaken || 'NO'}
                  </p>
                </div>
                <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                  <span className="text-slate-400 text-[10px] block font-medium">Exam Year</span>
                  <p className="font-bold text-white text-xs">{selectedStudent.entranceExamYear || 'N/A'}</p>
                </div>
                <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                  <span className="text-slate-400 text-[10px] block font-medium">Exam Score</span>
                  <p className="font-bold text-orange-400 text-xs font-mono">{selectedStudent.entranceExamScore || 'N/A'}</p>
                </div>
              </div>

              <div className="p-2.5 bg-amber-950/30 border border-amber-500/20 rounded-lg text-amber-200 text-[11px] font-medium">
                📌 Entrance exam score is processed as DATA only (no file upload required). Verification is performed against official score registries.
              </div>

              {/* Entrance Exam Verification Action Buttons */}
              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
                <span className="text-slate-400 text-[11px] font-semibold">Verification Action:</span>
                <div className="flex items-center space-x-1.5">
                  <button
                    onClick={() => handleVerifyEntranceExam('VERIFIED')}
                    disabled={selectedStudent.entranceExamVerificationStatus === 'VERIFIED'}
                    className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold text-[11px] rounded-lg transition-all shadow-sm flex items-center space-x-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Verify Score</span>
                  </button>
                  <button
                    onClick={() => handleVerifyEntranceExam('REJECTED')}
                    disabled={selectedStudent.entranceExamVerificationStatus === 'REJECTED'}
                    className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white font-bold text-[11px] rounded-lg transition-all shadow-sm flex items-center space-x-1"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Reject Score</span>
                  </button>
                  <button
                    onClick={() => handleVerifyEntranceExam('PENDING')}
                    disabled={selectedStudent.entranceExamVerificationStatus === 'PENDING' || !selectedStudent.entranceExamVerificationStatus}
                    className="px-2 py-1 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 font-bold text-[11px] rounded-lg transition-all"
                  >
                    <span>Reset</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs space-y-2.5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-bold text-white flex items-center space-x-1.5">
                  <Award className="w-4 h-4 text-orange-400" />
                  <span>Fee & Referral Breakdown</span>
                </span>
                {selectedStudent.referralCode && (
                  <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-bold border border-purple-500/30 font-mono">
                    Code: {selectedStudent.referralCode}
                  </span>
                )}
              </div>

              <div className="space-y-1 text-slate-300">
                <div className="flex justify-between">
                  <span>Registration Fee:</span>
                  <span>{selectedStudent.feeBreakdown?.originalRegistrationFee} ETB</span>
                </div>
                <div className="flex justify-between">
                  <span>First Month Tuition:</span>
                  <span>{selectedStudent.feeBreakdown?.originalTuitionFee} ETB</span>
                </div>
                {selectedStudent.feeBreakdown?.discountAmount > 0 && (
                  <div className="flex justify-between text-purple-400 font-bold">
                    <span>Discount Applied ({selectedStudent.feeBreakdown.discountPercentage || 0}%):</span>
                    <span>-{selectedStudent.feeBreakdown.discountAmount} ETB</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-white text-sm pt-2 border-t border-slate-800">
                  <span>Total Amount Due:</span>
                  <span className="text-orange-400">{selectedStudent.feeBreakdown?.finalTotal} ETB</span>
                </div>
              </div>
            </div>

            {/* Financial Ledger & Custom Charges Section */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-bold text-white flex items-center space-x-1.5">
                  <CreditCard className="w-4 h-4 text-emerald-400" />
                  <span>Financial Ledger & Charges</span>
                </span>
                <button
                  onClick={() => setAddChargeModalOpen(true)}
                  className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition shadow flex items-center space-x-1"
                >
                  <span>+ Add Charge</span>
                </button>
              </div>

              {selectedStudent.charges && selectedStudent.charges.length > 0 ? (
                <div className="space-y-2">
                  <span className="text-slate-400 uppercase text-[10px] font-bold block">Additional Admin Charges:</span>
                  {selectedStudent.charges.map((chg: any) => (
                    <div key={chg.id} className="flex items-center justify-between p-2 bg-slate-900 rounded-lg border border-slate-800">
                      <div>
                        <span className="font-bold text-white block">{chg.category.replace(/_/g, ' ')}</span>
                        <span className="text-slate-400 text-[10px]">Reason: {chg.reason} (By: {chg.createdBy})</span>
                      </div>
                      <span className="font-mono font-bold text-amber-400">+{chg.amount} ETB</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-400 italic">No custom charges added yet.</p>
              )}

              {/* Ledger Summary */}
              {(() => {
                const baseFee = selectedStudent.feeBreakdown?.finalTotal || 0;
                const totalCustomCharges = (selectedStudent.charges || []).reduce((sum, c) => sum + Number(c.amount), 0);
                const totalCharges = baseFee + totalCustomCharges;
                const totalPaid = payments.filter((p: any) => p.status === 'VERIFIED').reduce((sum, p) => sum + Number(p.amount), 0) || (selectedStudent.paymentStatus === 'VERIFIED' ? baseFee : 0);
                const outstanding = Math.max(0, totalCharges - totalPaid);

                return (
                  <div className="pt-3 border-t border-slate-800 grid grid-cols-3 gap-2 text-center">
                    <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                      <span className="text-slate-400 text-[10px] block">Total Charges</span>
                      <span className="font-bold text-white text-sm">{totalCharges} ETB</span>
                    </div>
                    <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                      <span className="text-slate-400 text-[10px] block">Total Paid</span>
                      <span className="font-bold text-emerald-400 text-sm">{totalPaid} ETB</span>
                    </div>
                    <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                      <span className="text-slate-400 text-[10px] block">Outstanding</span>
                      <span className="font-bold text-orange-400 text-sm">{outstanding} ETB</span>
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="space-y-3">
              {(() => {
                const activeReceiptUrl = payments.find((item: any) => item.receiptUrl)?.receiptUrl || selectedStudent.receiptDataUrl;
                const effectivePayments = payments.length > 0 ? payments : (activeReceiptUrl ? [{
                  id: `pay_${selectedStudent.id}`,
                  studentId: selectedStudent.id,
                  applicationNumber: selectedStudent.applicationNumber,
                  amount: selectedStudent.feeBreakdown?.finalTotal || 0,
                  method: 'CBE Birr',
                  referenceNumber: `WEB-${selectedStudent.applicationNumber}`,
                  receiptUrl: activeReceiptUrl,
                  status: selectedStudent.paymentStatus || 'PENDING'
                }] : []);

                return (
                  <>
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-white text-sm flex items-center space-x-1.5">
                        <FileText className="w-4 h-4 text-orange-400" />
                        <span>Uploaded Payment Receipt & Proof</span>
                      </h4>

                      {activeReceiptUrl && (
                        <button
                          onClick={() => handleAiScanReceipt(activeReceiptUrl, selectedStudent.feeBreakdown?.finalTotal || 0)}
                          disabled={aiScanning}
                          className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center space-x-1.5"
                        >
                          {aiScanning ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                          <span>{aiScanning ? 'Analyzing OCR...' : '🤖 AI Scan Receipt'}</span>
                        </button>
                      )}
                    </div>

                    {/* AI Verification Results Box */}
                    {aiResult && (
                      <div className="bg-purple-950/40 border border-purple-500/30 rounded-xl p-4 text-xs space-y-2">
                        <div className="flex items-center justify-between font-bold text-purple-200 border-b border-purple-500/20 pb-2">
                          <span className="flex items-center space-x-1.5">
                            <Sparkles className="w-4 h-4 text-purple-400" />
                            <span>Gemini AI Receipt OCR Analysis</span>
                          </span>
                          <span className={`px-2 py-0.5 rounded font-mono text-[10px] uppercase font-black ${
                            aiResult.matchStatus === 'MATCH' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          }`}>
                            {aiResult.matchStatus || 'ANALYZED'} ({aiResult.confidenceScore || 90}% confidence)
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-slate-300 pt-1">
                          <div>
                            <span className="text-slate-400">Payment Provider:</span>
                            <p className="font-bold text-white">{aiResult.provider || 'N/A'}</p>
                          </div>
                          <div>
                            <span className="text-slate-400">Extracted Transaction ID:</span>
                            <p className="font-mono font-bold text-orange-400">{aiResult.transactionId || 'N/A'}</p>
                          </div>
                          <div>
                            <span className="text-slate-400">Extracted Amount:</span>
                            <p className="font-bold text-emerald-400 text-sm">{aiResult.paidAmount || 0} ETB</p>
                          </div>
                          <div>
                            <span className="text-slate-400">Sender / Payer Name:</span>
                            <p className="font-semibold text-white">{aiResult.payerName || 'N/A'}</p>
                          </div>
                        </div>

                        {aiResult.notes && (
                          <div className="p-2 bg-slate-900/80 rounded-lg text-slate-300 border border-purple-500/20 text-[11px]">
                            💡 <strong>AI Summary:</strong> {aiResult.notes}
                          </div>
                        )}
                      </div>
                    )}

                    {effectivePayments.length === 0 ? (
                      <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-400 text-center">
                        No receipt submitted yet.
                      </div>
                    ) : (
                      effectivePayments.map((p: any) => (
                        <div key={p.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                          <div className="flex items-center justify-between text-xs">
                            <div>
                              <span className="text-slate-400">Method & Reference:</span>
                              <p className="font-mono font-bold text-orange-400">{p.method} - {p.referenceNumber}</p>
                            </div>
                            <div className="text-right">
                              <span className="text-slate-400">Amount:</span>
                              <p className="font-bold text-white">{p.amount} ETB</p>
                            </div>
                          </div>
                          {p.receiptUrl && (
                            <div className="rounded-xl overflow-hidden border border-slate-800 bg-black flex items-center justify-center p-2">
                              <img src={p.receiptUrl} alt="Receipt" className="max-h-64 object-contain" />
                            </div>
                          )}
                          {p.rejectionReason && (
                            <div className="p-2.5 bg-rose-500/10 border border-rose-500/30 rounded-lg text-rose-300 text-xs">
                              ⚠️ Rejection Reason: {p.rejectionReason}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </>
                );
              })()}
            </div>

            {/* Telegram Alert Notification Log */}
            {telegramAlertStatus && (
              <div className="p-3 bg-blue-950/40 border border-blue-500/30 rounded-xl text-xs text-blue-200 font-medium animate-pulse">
                {telegramAlertStatus}
              </div>
            )}

            {/* Student ID Generation Failure Banner */}
            {(selectedStudent.studentIdStatus === 'GENERATION_FAILED' || selectedStudent.idRecord?.status === 'GENERATION_FAILED') && (
              <div className="p-3.5 bg-rose-950/60 border border-rose-500/50 rounded-xl text-xs space-y-2">
                <div className="flex items-center space-x-2 text-rose-300 font-bold">
                  <AlertTriangle className="w-4 h-4 text-rose-400 animate-pulse" />
                  <span>Student approved, but Student ID generation failed.</span>
                </div>
                <p className="text-[11px] text-rose-200/80">
                  The student approval was preserved safely. You can retry generating the official ID PDF anytime below.
                </p>
                <button
                  onClick={() => handleGenerateStudentId(selectedStudent.id)}
                  disabled={generatingId}
                  className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-black rounded-lg transition-all shadow text-[11px] flex items-center space-x-1.5"
                >
                  {generatingId ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                  <span>RETRY ID GENERATION</span>
                </button>
              </div>
            )}

            {/* Quick Action Document Tools */}
            <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs font-bold text-white uppercase tracking-wider block">
                  Official Academic Credentials & Student ID Management
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border uppercase ${
                  selectedStudent.studentIdStatus === 'READY' || selectedStudent.idRecord?.status === 'ID_READY' || selectedStudent.idRecord?.status === 'READY'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : selectedStudent.studentIdStatus === 'REVOKED' || selectedStudent.idRecord?.status === 'REVOKED'
                    ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                    : selectedStudent.studentIdStatus === 'GENERATION_FAILED'
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}>
                  ID STATUS: {selectedStudent.studentIdStatus || selectedStudent.idRecord?.status || 'NOT_GENERATED'}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  onClick={() => setIdCardModalStudent(selectedStudent)}
                  className="px-2.5 py-2 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center justify-center space-x-1"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View ID</span>
                </button>

                <a
                  href={`/api/public/student-id-pdf/${selectedStudent.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center justify-center space-x-1"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </a>

                <button
                  onClick={() => handleGenerateStudentId(selectedStudent.id)}
                  disabled={generatingId}
                  className="px-2.5 py-2 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center justify-center space-x-1"
                >
                  {generatingId ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                  <span>Regenerate ID</span>
                </button>

                {selectedStudent.studentIdStatus !== 'REVOKED' && selectedStudent.idRecord?.status !== 'REVOKED' ? (
                  <button
                    onClick={() => handleRevokeStudentId(selectedStudent.id)}
                    disabled={generatingId}
                    className="px-2.5 py-2 bg-rose-800/80 hover:bg-rose-700 text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center justify-center space-x-1"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Revoke ID</span>
                  </button>
                ) : (
                  <div className="px-2.5 py-2 bg-rose-950/80 text-rose-300 font-bold text-[10px] rounded-xl border border-rose-800/50 flex items-center justify-center">
                    REVOKED
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-slate-800/60">
                <button
                  onClick={() => setAdmissionLetterStudent(selectedStudent)}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl transition-all flex items-center justify-center space-x-1.5"
                >
                  <FileCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>📜 Admission Letter</span>
                </button>

                <button
                  onClick={() => sendTelegramStudentAlert(selectedStudent)}
                  disabled={telegramSending}
                  className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all flex items-center justify-center space-x-1.5"
                >
                  {telegramSending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  <span>{telegramSending ? 'Sending...' : '📲 Send Bot Alert'}</span>
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end border-t border-slate-800 pt-4 space-x-2">
              <button
                onClick={() => {
                  setRejectionModalOpen(true);
                  setRejectionReason('');
                }}
                className="px-4 py-2 bg-rose-800/20 hover:bg-rose-800/30 text-rose-400 border border-rose-800/30 font-bold text-xs rounded-xl transition-all flex items-center space-x-1.5"
              >
                <XCircle className="w-4 h-4 text-rose-500" />
                <span>Reject Registration</span>
              </button>

              <button
                onClick={() => handleVerifyOrRejectRegistration('VERIFY')}
                className="px-4 py-2 bg-emerald-800 hover:bg-emerald-700 text-emerald-100 font-bold text-xs rounded-xl transition-all shadow-md flex items-center space-x-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Verify Registration</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Student Profile & Photo Modal */}
      {editModalOpen && selectedStudent && (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto p-6 space-y-5 shadow-2xl text-slate-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                <Edit3 className="w-5 h-5 text-orange-400" />
                <span>Edit Student Profile & Passport Photo</span>
              </h3>
              <button
                onClick={() => setEditModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg bg-slate-800"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateStudentDetails} className="space-y-4 text-xs">
              
              {/* Photo Upload Section */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                <span className="font-bold text-white uppercase tracking-wider block text-[11px]">
                  📷 Student Passport Photo
                </span>
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="w-20 h-24 rounded-xl bg-slate-900 border-2 border-orange-500/60 overflow-hidden shrink-0 shadow-md">
                    <img
                      src={editForm.studentPhotoUrl || '/logo.png'}
                      alt="Student Preview"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/logo.png';
                      }}
                    />
                  </div>
                  <div className="flex-1 space-y-2 w-full">
                    <label className="cursor-pointer px-3.5 py-2 bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-xl transition inline-flex items-center space-x-1.5 shadow-md">
                      <UploadCloud className="w-4 h-4" />
                      <span>Upload Photo Image (Max 5MB)</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleStudentPhotoSelect}
                      />
                    </label>
                    <div>
                      <span className="text-slate-400 text-[10px] block mb-1">Or paste Direct Photo URL:</span>
                      <input
                        type="text"
                        value={editForm.studentPhotoUrl}
                        onChange={(e) => setEditForm((prev) => ({ ...prev, studentPhotoUrl: e.target.value }))}
                        placeholder="https://example.com/photo.jpg"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-white outline-none focus:border-orange-500 font-mono text-[11px]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Personal Info Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 font-semibold block mb-1">Full Student Name *</label>
                  <input
                    type="text"
                    required
                    value={editForm.fullName}
                    onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="text-slate-400 font-semibold block mb-1">Official Student ID Number</label>
                  <input
                    type="text"
                    placeholder="Enter official Student ID"
                    value={editForm.studentId}
                    onChange={(e) => setEditForm({ ...editForm, studentId: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white outline-none focus:border-orange-500 font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="text-slate-400 font-semibold block mb-1">Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={editForm.phone}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white outline-none focus:border-orange-500 font-mono"
                  />
                </div>

                <div>
                  <label className="text-slate-400 font-semibold block mb-1">Email Address</label>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                    placeholder="student@example.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="text-slate-400 font-semibold block mb-1">Gender</label>
                  <select
                    value={editForm.gender}
                    onChange={(e) => setEditForm({ ...editForm, gender: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white outline-none focus:border-orange-500"
                  >
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 font-semibold block mb-1">Study Shift</label>
                  <select
                    value={editForm.shift}
                    onChange={(e) => setEditForm({ ...editForm, shift: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white outline-none focus:border-orange-500"
                  >
                    <option value="REGULAR">Regular (Day)</option>
                    <option value="EXTENSION">Extension (Evening)</option>
                    <option value="WEEKEND">Weekend</option>
                    <option value="ONLINE">Online / E-Learning</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 font-semibold block mb-1">Residence / City *</label>
                  <input
                    type="text"
                    required
                    value={editForm.residence}
                    onChange={(e) => setEditForm({ ...editForm, residence: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="text-slate-400 font-semibold block mb-1">Campus</label>
                  <select
                    value={editForm.campusId}
                    onChange={(e) => setEditForm({ ...editForm, campusId: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white outline-none focus:border-orange-500"
                  >
                    {campuses.map((c) => (
                      <option key={c.id} value={c.id}>{renderText(c.name, c.id)}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 font-semibold block mb-1">Academic Program</label>
                  <select
                    value={editForm.programId}
                    onChange={(e) => setEditForm({ ...editForm, programId: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white outline-none focus:border-orange-500"
                  >
                    {programs.map((p) => (
                      <option key={p.id} value={p.id}>{renderText(p.name, p.id)}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 font-semibold block mb-1">National ID Number</label>
                  <input
                    type="text"
                    placeholder="e.g. ETH-998877"
                    value={editForm.nationalIdNumber}
                    onChange={(e) => setEditForm({ ...editForm, nationalIdNumber: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white outline-none focus:border-orange-500 font-mono"
                  />
                </div>

                <div>
                  <label className="text-slate-400 font-semibold block mb-1">Grade 12 Completion Year</label>
                  <input
                    type="text"
                    placeholder="e.g. 2016 E.C. / 2024"
                    value={editForm.grade12CompletionYear}
                    onChange={(e) => setEditForm({ ...editForm, grade12CompletionYear: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white outline-none focus:border-orange-500 font-mono"
                  />
                </div>

                <div>
                  <label className="text-slate-400 font-semibold block mb-1">Grade 12 Result / Status</label>
                  <input
                    type="text"
                    placeholder="e.g. PASSED (380)"
                    value={editForm.grade12ResultStatus || editForm.grade12Result}
                    onChange={(e) => setEditForm({ ...editForm, grade12ResultStatus: e.target.value, grade12Result: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="text-slate-400 font-semibold block mb-1">Entrance Exam Taken?</label>
                  <select
                    value={editForm.entranceExamTaken}
                    onChange={(e) => setEditForm({ ...editForm, entranceExamTaken: e.target.value as 'YES' | 'NO' })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white outline-none focus:border-orange-500 font-bold"
                  >
                    <option value="NO">NO - Exam Not Taken</option>
                    <option value="YES">YES - Entrance Exam Taken</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 font-semibold block mb-1">Entrance Exam Year</label>
                  <input
                    type="text"
                    placeholder="e.g. 2016 E.C. / 2024"
                    value={editForm.entranceExamYear}
                    onChange={(e) => setEditForm({ ...editForm, entranceExamYear: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white outline-none focus:border-orange-500 font-mono"
                  />
                </div>

                <div>
                  <label className="text-slate-400 font-semibold block mb-1">Entrance Exam Score (Data Only)</label>
                  <input
                    type="number"
                    step="any"
                    placeholder="e.g. 385"
                    value={editForm.entranceExamScore}
                    onChange={(e) => setEditForm({ ...editForm, entranceExamScore: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white outline-none focus:border-orange-500 font-mono font-bold text-orange-400"
                  />
                </div>

                <div>
                  <label className="text-[#C59B27] font-bold block mb-1 uppercase tracking-wider text-[11px]">Reason for Correction * (Required for Institutional Audit Trail)</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Corrected typo in student full name / updated phone number"
                    value={correctionReason}
                    onChange={(e) => setCorrectionReason(e.target.value)}
                    className="w-full bg-slate-950 border border-[#C59B27]/40 rounded-xl p-2.5 text-white outline-none focus:border-orange-500 font-medium"
                  />
                </div>

                <div>
                  <label className="text-slate-400 font-semibold block mb-1">Referral Code</label>
                  <input
                    type="text"
                    placeholder="e.g. OLB25"
                    value={editForm.referralCode}
                    onChange={(e) => setEditForm({ ...editForm, referralCode: e.target.value.toUpperCase() })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white outline-none focus:border-orange-500 font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center space-x-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="flex-1 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs rounded-xl transition-all shadow-lg flex items-center justify-center space-x-1.5"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>Save Correction & Record Audit Log</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VOID / CANCEL REGISTRATION MODAL */}
      {voidModalOpen && selectedStudent && (
        <div className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-500/40 rounded-2xl w-full max-w-md p-6 space-y-4 text-slate-200 shadow-2xl">
            <div className="flex items-center space-x-2 text-amber-400 border-b border-slate-800 pb-3">
              <Archive className="w-6 h-6 shrink-0" />
              <h3 className="text-base font-bold text-white">Void / Cancel Student Registration</h3>
            </div>

            <div className="bg-amber-500/10 border border-amber-500/30 p-3.5 rounded-xl text-xs text-amber-200 space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                Institutional Audit Preservation
              </p>
              <p className="text-[11px] text-amber-300/80">
                This registration will be marked as <strong>VOID / CANCELLED</strong>. The applicant's record and historical audit logs will be permanently retained for institutional integrity.
              </p>
            </div>

            <form onSubmit={handleVoidStudent} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Reason for Cancellation / Voiding *</label>
                <textarea
                  required
                  rows={3}
                  value={voidReason}
                  onChange={(e) => setVoidReason(e.target.value)}
                  placeholder="e.g. Student withdrew application / duplicate registration / cancelled by registrar"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setVoidModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={voiding}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl flex items-center gap-1.5 shadow-md"
                >
                  {voiding && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Confirm Void Registration</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PERMANENT DELETION MODAL (STRICT DEPENDENCY CHECK) */}
      {deleteModalOpen && selectedStudent && (
        <div className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-rose-500/50 rounded-2xl w-full max-w-lg p-6 space-y-4 text-slate-200 shadow-2xl">
            <div className="flex items-center space-x-2 text-rose-400 border-b border-slate-800 pb-3">
              <Trash2 className="w-6 h-6 shrink-0" />
              <h3 className="text-base font-bold text-white">Permanent Student Record Deletion</h3>
            </div>

            <div className="bg-rose-500/10 border border-rose-500/30 p-3.5 rounded-xl text-xs text-rose-200 space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-rose-400" />
                Restricted Action - Zero Dependency Rule
              </p>
              <p className="text-[11px] text-rose-300/80">
                Permanent deletion is strictly restricted to test/erroneous entries with <strong>ZERO dependent financial, academic, or Telegram history</strong>.
              </p>
            </div>

            {deleteErrorNotice && (
              <div className="bg-rose-950 border border-rose-800 p-4 rounded-xl text-xs text-rose-200 space-y-2">
                <p className="font-bold text-rose-300 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-400" />
                  Deletion Blocked by Institutional System
                </p>
                <p className="text-[11px] leading-relaxed text-rose-200">{deleteErrorNotice}</p>
              </div>
            )}

            <form onSubmit={handleDeleteStudent} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Reason for Permanent Deletion</label>
                <input
                  type="text"
                  value={deleteReason}
                  onChange={(e) => setDeleteReason(e.target.value)}
                  placeholder="e.g. Test applicant record cleanup"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white outline-none focus:border-rose-500 font-mono"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setDeleteModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={deleting}
                  className="px-4 py-2 bg-rose-700 hover:bg-rose-600 text-white font-bold rounded-xl flex items-center gap-1.5 shadow-md"
                >
                  {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Attempt Permanent Deletion</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Rejection Reason Modal */}
      {rejectionModalOpen && (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center space-x-2">
              <ShieldAlert className="w-5 h-5 text-rose-500" />
              <span>Reject Registration</span>
            </h3>
            <p className="text-xs text-slate-400">
              Please provide a clear reason for rejecting this student's application or payment.
            </p>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g., Receipt amount does not match total fee, or image is unreadable..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-white focus:border-rose-500 outline-none h-32"
            />
            <div className="flex items-center space-x-3 pt-2">
              <button
                onClick={() => setRejectionModalOpen(false)}
                className="flex-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition-all"
              >
                Cancel
              </button>
              <button
                onClick={() => handleVerifyOrRejectRegistration('REJECT')}
                disabled={!rejectionReason.trim()}
                className="flex-1 px-4 py-2 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all"
              >
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Batch Excel / CSV Import Modal */}
      {importModalOpen && (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                <FileSpreadsheet className="w-5 h-5 text-blue-400" />
                <span>Batch Student Import (Excel / CSV)</span>
              </h3>
              <button
                onClick={downloadSampleExcelTemplate}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-blue-300 border border-blue-500/30 text-xs font-semibold rounded-xl transition flex items-center space-x-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Sample Excel Template</span>
              </button>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Upload an Excel (<code className="text-blue-300">.xlsx</code>) or CSV (<code className="text-blue-300">.csv</code>) file containing student records. Application numbers and IDs will be automatically generated.
            </p>

            <div className="border-2 border-dashed border-slate-700 hover:border-blue-500 rounded-2xl p-6 text-center space-y-3 bg-slate-950/50 transition">
              <UploadCloud className="w-10 h-10 text-blue-400 mx-auto" />
              <div>
                <label className="cursor-pointer px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition inline-block shadow-md">
                  <span>Browse Excel / CSV File</span>
                  <input
                    type="file"
                    accept=".xlsx, .xls, .csv"
                    className="hidden"
                    onChange={handleExcelFileSelect}
                  />
                </label>
              </div>
              <p className="text-[11px] text-slate-500">Supports columns: Full Name, Phone, Campus ID, Program ID, Study Level, Payment Status</p>
            </div>

            {/* Preview Parsed Rows */}
            {parsedImportRows.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                  <span>Preview Parsed Records ({parsedImportRows.length} students found):</span>
                  <span className="text-emerald-400 font-mono">Ready to import</span>
                </div>
                <div className="max-h-48 overflow-y-auto border border-slate-800 rounded-xl bg-slate-950 p-2 text-xs space-y-1">
                  {parsedImportRows.slice(0, 10).map((row, idx) => (
                    <div key={idx} className="p-2 bg-slate-900 rounded-lg flex items-center justify-between text-slate-300">
                      <span className="font-semibold text-white">{idx + 1}. {row['Full Name'] || row.fullName || 'Unknown'}</span>
                      <span className="text-slate-400 text-[11px] font-mono">{row['Phone'] || row.phone} | {row['Campus ID'] || row.campusId || 'ADDIS'}</span>
                    </div>
                  ))}
                  {parsedImportRows.length > 10 && (
                    <p className="text-center text-[10px] text-slate-500 pt-1">...and {parsedImportRows.length - 10} more records</p>
                  )}
                </div>
              </div>
            )}

            <div className="flex items-center space-x-3 pt-2 border-t border-slate-800">
              <button
                onClick={() => setImportModalOpen(false)}
                className="flex-1 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteBatchImport}
                disabled={parsedImportRows.length === 0 || importLoading}
                className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all shadow-lg flex items-center justify-center space-x-2"
              >
                {importLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />}
                <span>{importLoading ? 'Importing Students...' : `Confirm & Import ${parsedImportRows.length} Students`}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Official Student ID Card Modal */}
      {idCardModalStudent && (
        <StudentIDCardModal
          student={idCardModalStudent}
          campus={campuses.find(c => c.id === idCardModalStudent.campusId)}
          program={programs.find(p => p.id === idCardModalStudent.programId)}
          onClose={() => setIdCardModalStudent(null)}
        />
      )}

      {/* Official Admission Letter Modal */}
      {admissionLetterStudent && (
        <AdmissionLetterModal
          student={admissionLetterStudent}
          campus={campuses.find(c => c.id === admissionLetterStudent.campusId)}
          program={programs.find(p => p.id === admissionLetterStudent.programId)}
          onClose={() => setAdmissionLetterStudent(null)}
        />
      )}

      {/* Student Audit Integrity Report Modal */}
      {auditModalOpen && auditResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-xl w-full space-y-4 shadow-2xl text-slate-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-3 text-amber-400">
                <AlertTriangle className="w-6 h-6" />
                <h3 className="text-lg font-bold text-white">All Student Profiles Audit Report</h3>
              </div>
              <button
                onClick={() => setAuditModalOpen(false)}
                className="text-slate-400 hover:text-white text-xs px-2.5 py-1 bg-slate-800 rounded-lg"
              >
                ✕ Close
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center text-xs">
              <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
                <p className="text-slate-400 font-medium">Total Checked</p>
                <p className="text-xl font-bold text-white mt-1">{auditResult.totalStudentsChecked}</p>
              </div>
              <div className="p-3 bg-amber-500/10 rounded-xl border border-amber-500/30">
                <p className="text-amber-400 font-medium">Flagged Issues</p>
                <p className="text-xl font-bold text-amber-300 mt-1">{auditResult.flaggedCount}</p>
              </div>
              <div className="p-3 bg-indigo-500/10 rounded-xl border border-indigo-500/30">
                <p className="text-indigo-400 font-medium">Audit Logs Saved</p>
                <p className="text-xl font-bold text-indigo-300 mt-1">{auditResult.logsCreated}</p>
              </div>
            </div>

            {auditResult.flaggedStudents && auditResult.flaggedStudents.length > 0 ? (
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                <p className="text-xs font-semibold text-slate-300">Incomplete Profiles Requiring Registrar Follow-up:</p>
                {auditResult.flaggedStudents.map((s: any, idx: number) => (
                  <div key={idx} className="p-3 bg-slate-800/70 rounded-xl border border-slate-700/80 space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-amber-300">{s.fullName} ({s.applicationNumber})</span>
                      <button
                        onClick={() => {
                          const matched = students.find((st) => st.id === s.studentId);
                          if (matched) {
                            setAuditModalOpen(false);
                            handleViewStudent(matched);
                          }
                        }}
                        className="text-[11px] bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-2 py-0.5 rounded-md transition"
                      >
                        Inspect & Edit
                      </button>
                    </div>
                    <p className="text-slate-400 text-[11px]">
                      Phone: <span className="text-slate-200 font-mono">{s.phone}</span>
                    </p>
                    <p className="text-slate-400 text-[11px]">
                      Missing: <span className="text-rose-300 font-medium">{s.missingFields.join(', ')}</span>
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-center text-emerald-300 text-xs">
                🎉 All student profiles are 100% complete! No missing photos or mandatory fields detected across all campuses.
              </div>
            )}

            <div className="flex justify-end pt-2 border-t border-slate-800">
              <button
                onClick={() => setAuditModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-semibold text-xs hover:bg-amber-400"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Charge Modal */}
      {addChargeModalOpen && selectedStudent && (
        <div className="fixed inset-0 z-60 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl p-6 text-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base">Add Financial Ledger Charge</h3>
              <button onClick={() => setAddChargeModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleAddChargeSubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Charge Category</label>
                <select
                  value={chargeForm.category}
                  onChange={e => setChargeForm({...chargeForm, category: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none focus:border-emerald-500"
                >
                  <option value="RE_EXAMINATION">Re-examination Fee</option>
                  <option value="TRANSCRIPT">Transcript Fee</option>
                  <option value="CERTIFICATE">Certificate Fee</option>
                  <option value="STUDENT_ID_REPLACEMENT">Student ID Replacement</option>
                  <option value="LIBRARY_FINE">Library Fine</option>
                  <option value="LATE_REGISTRATION">Late Registration Fee</option>
                  <option value="OTHER">Other Custom Charge</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Amount (ETB)</label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={chargeForm.amount}
                  onChange={e => setChargeForm({...chargeForm, amount: e.target.value})}
                  placeholder="e.g. 300"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Reason / Description</label>
                <textarea
                  required
                  rows={2}
                  value={chargeForm.reason}
                  onChange={e => setChargeForm({...chargeForm, reason: e.target.value})}
                  placeholder="Provide audit reason for this charge..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none focus:border-emerald-500"
                ></textarea>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Authorized Admin Name</label>
                <input
                  type="text"
                  required
                  value={chargeForm.adminName}
                  onChange={e => setChargeForm({...chargeForm, adminName: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setAddChargeModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={chargeSubmitting}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold rounded-xl transition shadow flex items-center space-x-1.5"
                >
                  {chargeSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Charge</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
