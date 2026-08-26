import React, { useState, useEffect } from 'react';
import { 
  FileSpreadsheet, 
  Mail, 
  CheckCircle, 
  AlertCircle, 
  ExternalLink, 
  RefreshCw, 
  UploadCloud, 
  Send, 
  Users, 
  FileText, 
  Loader2, 
  CheckCircle2, 
  Sparkles,
  Inbox,
  Lock,
  Globe,
  Share2
} from 'lucide-react';
import { safeFetchJson } from '../lib/api';
import { StudentRegistration } from '../types';

declare global {
  interface Window {
    google?: any;
  }
}

export const GoogleWorkspaceAdmin: React.FC = () => {
  const [accessToken, setAccessToken] = useState<string>(() => {
    return localStorage.getItem('olbright_workspace_token') || '';
  });
  const [activeTab, setActiveTab] = useState<'SHEETS' | 'GMAIL'>('SHEETS');

  // Google Sheets state
  const [sheetTitle, setSheetTitle] = useState('OL-BRIGHT_College_Students_2026');
  const [paymentSheetTitle, setPaymentSheetTitle] = useState('OL-BRIGHT_Financial_Ledger_2026');
  const [exportLoading, setExportLoading] = useState(false);
  const [paymentExportLoading, setPaymentExportLoading] = useState(false);
  const [lastExportResult, setLastExportResult] = useState<{ spreadsheetUrl?: string; spreadsheetId?: string; exportedCount?: number } | null>(null);
  const [lastPaymentExportResult, setLastPaymentExportResult] = useState<{ spreadsheetUrl?: string; spreadsheetId?: string; exportedCount?: number } | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Import state
  const [importSheetUrl, setImportSheetUrl] = useState('');
  const [importLoading, setImportLoading] = useState(false);
  const [importResult, setImportResult] = useState<{ importedCount: number } | null>(null);

  // Gmail Single Email state
  const [students, setStudents] = useState<StudentRegistration[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [emailSubject, setEmailSubject] = useState('Official Admission & Registration Status - OL-BRIGHT College');
  const [emailTemplate, setEmailTemplate] = useState<'ADMISSION' | 'PAYMENT' | 'EXAM' | 'CUSTOM'>('ADMISSION');
  const [emailBodyHtml, setEmailBodyHtml] = useState('');
  const [sendLoading, setSendLoading] = useState(false);
  const [sendSuccess, setSendSuccess] = useState<string | null>(null);

  // Gmail Broadcast state
  const [broadcastAudience, setBroadcastAudience] = useState<'ALL' | 'VERIFIED' | 'PENDING' | 'DIRE_DAWA' | 'NEKEMTE'>('ALL');
  const [broadcastSubject, setBroadcastSubject] = useState('Important Announcement from OL-BRIGHT International College');
  const [broadcastBody, setBroadcastBody] = useState('<p>Dear Student,</p><p>We are pleased to inform you that classes and orientation for the 2026 Academic Year will commence as scheduled.</p><p>Regards,<br>Office of the Registrar<br>OL-BRIGHT International College</p>');
  const [broadcastLoading, setBroadcastLoading] = useState(false);
  const [broadcastResult, setBroadcastResult] = useState<{ totalTargeted: number; successCount: number; failCount: number } | null>(null);

  // Gmail Inbox state
  const [inboxMessages, setInboxMessages] = useState<any[]>([]);
  const [inboxLoading, setInboxLoading] = useState(false);

  useEffect(() => {
    // Fetch students list for dropdowns
    safeFetchJson('/api/admin/students')
      .then((data) => {
        if (Array.isArray(data)) setStudents(data);
      })
      .catch(() => {});
  }, []);

  // Update email template contents
  useEffect(() => {
    const student = students.find((s) => s.id === selectedStudentId);
    const name = student ? student.fullName : 'Student Name';
    const appNum = student ? student.applicationNumber : 'App #';
    const stdId = student?.studentId || student?.applicationNumber || 'N/A';

    if (student?.email) {
      setRecipientEmail(student.email);
    }

    if (emailTemplate === 'ADMISSION') {
      setEmailSubject(`Official Admission Letter - ${name} (${appNum})`);
      setEmailBodyHtml(`
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #1e293b; padding: 24px; border-radius: 12px; background-color: #ffffff; color: #0f172a;">
          <div style="text-align: center; border-bottom: 2px solid #C59B27; padding-bottom: 16px; margin-bottom: 20px;">
            <h2 style="color: #0f2d59; margin: 0;">OL-BRIGHT INTERNATIONAL COLLEGE</h2>
            <p style="color: #C59B27; font-weight: bold; margin: 4px 0 0 0; font-size: 14px;">OFFICE OF THE REGISTRAR & ADMISSIONS</p>
          </div>
          <p>Dear <strong>${name}</strong>,</p>
          <p>We are delighted to confirm that your application (<strong>App #: ${appNum}</strong>) for enrollment at OL-BRIGHT International College has been <strong>APPROVED</strong>.</p>
          <div style="background-color: #f8fafc; border-left: 4px solid #C59B27; padding: 12px 16px; margin: 16px 0;">
            <p style="margin: 0;"><strong>Student ID:</strong> ${stdId}</p>
            <p style="margin: 4px 0 0 0;"><strong>Registration Status:</strong> Verified & Confirmed</p>
          </div>
          <p>Please log in to your digital student portal or Telegram bot anytime to access your official Student Digital ID Card and Admission Documentation.</p>
          <p style="margin-top: 24px;">Welcome to OL-BRIGHT International College family!</p>
          <p style="color: #64748b; font-size: 13px; margin-top: 24px; border-top: 1px solid #e2e8f0; padding-top: 12px;">
            OL-BRIGHT International College | Dire Dawa & Nekemte Campuses, Ethiopia<br>
            Website: <a href="https://olbright.edu.et" style="color: #0f2d59;">www.olbright.edu.et</a>
          </p>
        </div>
      `);
    } else if (emailTemplate === 'PAYMENT') {
      setEmailSubject(`Tuition Fee Receipt Confirmation - ${name} (${appNum})`);
      setEmailBodyHtml(`
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #1e293b; padding: 24px; border-radius: 12px; background-color: #ffffff; color: #0f172a;">
          <h2 style="color: #0f2d59; margin-top: 0;">Tuition Fee Payment Received</h2>
          <p>Dear <strong>${name}</strong>,</p>
          <p>Your payment for application <strong>${appNum}</strong> has been successfully verified by our finance department.</p>
          <p>Thank you for choosing OL-BRIGHT International College!</p>
        </div>
      `);
    } else if (emailTemplate === 'EXAM') {
      setEmailSubject(`Entrance Exam Schedule Notification - ${name}`);
      setEmailBodyHtml(`
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #1e293b; padding: 24px; border-radius: 12px; background-color: #ffffff; color: #0f172a;">
          <h2 style="color: #0f2d59; margin-top: 0;">Entrance Examination Notification</h2>
          <p>Dear <strong>${name}</strong>,</p>
          <p>Your entrance examination for entry into OL-BRIGHT International College is scheduled. Please bring your national photo ID or grade 12 admission card.</p>
        </div>
      `);
    }
  }, [selectedStudentId, emailTemplate, students]);

  // Handle Google OAuth Connect via Google Identity Services script
  const handleConnectGoogle = () => {
    if (typeof window !== 'undefined' && window.google?.accounts?.oauth2) {
      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: '', // Handled by platform OAuth environment / backend
        scope: [
          'https://www.googleapis.com/auth/gmail.readonly',
          'https://www.googleapis.com/auth/gmail.send',
          'https://www.googleapis.com/auth/spreadsheets',
          'https://www.googleapis.com/auth/drive.file'
        ].join(' '),
        callback: (response: any) => {
          if (response.access_token) {
            setAccessToken(response.access_token);
            localStorage.setItem('olbright_workspace_token', response.access_token);
            setStatusMessage({ type: 'success', text: 'Google Workspace Account Connected Successfully!' });
          } else {
            setStatusMessage({ type: 'error', text: 'Failed to obtain Google access token.' });
          }
        }
      });
      client.requestAccessToken();
    } else {
      // Fallback prompt if GIS script not yet loaded or running in sandbox
      const token = prompt('Enter or paste your Google OAuth Access Token for Google Workspace API calls:');
      if (token && token.trim()) {
        const clean = token.trim();
        setAccessToken(clean);
        localStorage.setItem('olbright_workspace_token', clean);
        setStatusMessage({ type: 'success', text: 'Google OAuth Token Saved!' });
      }
    }
  };

  const handleDisconnectGoogle = () => {
    setAccessToken('');
    localStorage.removeItem('olbright_workspace_token');
    setStatusMessage({ type: 'success', text: 'Disconnected Google Workspace session.' });
  };

  // Export Students to Google Sheet
  const handleExportStudents = async () => {
    if (!accessToken) {
      handleConnectGoogle();
      return;
    }
    setExportLoading(true);
    setStatusMessage(null);
    try {
      const res = await safeFetchJson('/api/workspace/sheets/export-students', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({ title: sheetTitle })
      });
      setLastExportResult(res);
      setStatusMessage({ type: 'success', text: `Successfully exported ${res.exportedCount} student records to Google Sheet in Google Drive!` });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Export to Google Sheets failed' });
    } finally {
      setExportLoading(false);
    }
  };

  // Export Financial Ledger to Google Sheet
  const handleExportPayments = async () => {
    if (!accessToken) {
      handleConnectGoogle();
      return;
    }
    setPaymentExportLoading(true);
    setStatusMessage(null);
    try {
      const res = await safeFetchJson('/api/workspace/sheets/export-payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({ title: paymentSheetTitle })
      });
      setLastPaymentExportResult(res);
      setStatusMessage({ type: 'success', text: `Successfully exported ${res.exportedCount} payment transactions to Google Sheet!` });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Export financial ledger failed' });
    } finally {
      setPaymentExportLoading(false);
    }
  };

  // Import Students from Google Sheet
  const handleImportSheet = async () => {
    if (!accessToken) {
      handleConnectGoogle();
      return;
    }
    if (!importSheetUrl.trim()) {
      setStatusMessage({ type: 'error', text: 'Please enter a Google Sheet URL or ID' });
      return;
    }
    setImportLoading(true);
    setStatusMessage(null);
    try {
      const res = await safeFetchJson('/api/workspace/sheets/import-students', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({ spreadsheetId: importSheetUrl })
      });
      setImportResult(res);
      setStatusMessage({ type: 'success', text: `Successfully imported ${res.importedCount} student records from Google Sheet into College Database!` });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to import from Google Sheet' });
    } finally {
      setImportLoading(false);
    }
  };

  // Send Single Email via Gmail
  const handleSendSingleEmail = async () => {
    if (!accessToken) {
      handleConnectGoogle();
      return;
    }
    if (!recipientEmail || !emailSubject) {
      setStatusMessage({ type: 'error', text: 'Recipient email and subject are required' });
      return;
    }
    setSendLoading(true);
    setSendSuccess(null);
    setStatusMessage(null);
    try {
      const res = await safeFetchJson('/api/workspace/gmail/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          to: recipientEmail,
          subject: emailSubject,
          bodyHtml: emailBodyHtml
        })
      });
      setSendSuccess(`Email successfully dispatched to ${recipientEmail} via Gmail API (Message ID: ${res.id})`);
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to send email via Gmail API' });
    } finally {
      setSendLoading(false);
    }
  };

  // Broadcast Email via Gmail
  const handleBroadcastEmail = async () => {
    if (!accessToken) {
      handleConnectGoogle();
      return;
    }
    let targetStudents = [...students];
    if (broadcastAudience === 'VERIFIED') {
      targetStudents = targetStudents.filter((s) => s.paymentStatus === 'VERIFIED');
    } else if (broadcastAudience === 'PENDING') {
      targetStudents = targetStudents.filter((s) => s.paymentStatus === 'PENDING');
    } else if (broadcastAudience === 'DIRE_DAWA') {
      targetStudents = targetStudents.filter((s) => s.campusId === 'dire_dawa');
    } else if (broadcastAudience === 'NEKEMTE') {
      targetStudents = targetStudents.filter((s) => s.campusId === 'nekemte');
    }

    const recipients = targetStudents.map((s) => s.email).filter((e): e is string => Boolean(e && e.includes('@')));

    if (recipients.length === 0) {
      setStatusMessage({ type: 'error', text: 'No student email addresses found in the selected target group' });
      return;
    }

    setBroadcastLoading(true);
    setBroadcastResult(null);
    setStatusMessage(null);

    try {
      const res = await safeFetchJson('/api/workspace/gmail/broadcast', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          recipients,
          subject: broadcastSubject,
          bodyHtml: broadcastBody
        })
      });
      setBroadcastResult(res);
      setStatusMessage({ type: 'success', text: `Broadcast completed: ${res.successCount} sent successfully via Gmail API` });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to broadcast emails' });
    } finally {
      setBroadcastLoading(false);
    }
  };

  // Fetch Inbox Messages
  const handleFetchInbox = async () => {
    if (!accessToken) {
      handleConnectGoogle();
      return;
    }
    setInboxLoading(true);
    try {
      const res = await safeFetchJson('/api/workspace/gmail/inbox', {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      if (res.ok) {
        setInboxMessages(res.messages || []);
      }
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to load Gmail inbox' });
    } finally {
      setInboxLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 p-6 rounded-2xl border border-blue-900/60 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold text-emerald-400 uppercase tracking-widest mb-1">
              <Globe className="w-4 h-4" />
              <span>Google Workspace Cloud Integration</span>
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              Google Sheets & Gmail Hub
            </h1>
            <p className="text-slate-300 text-sm mt-1 max-w-2xl">
              Seamlessly export student rosters & financial ledgers to Google Sheets, import spreadsheet registrations, and send official admission letters via Gmail API.
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end space-y-2">
            {accessToken ? (
              <div className="flex items-center space-x-3 bg-emerald-950/80 border border-emerald-800/80 px-4 py-2 rounded-xl text-emerald-300 text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Google Account Connected</span>
                <button
                  onClick={handleDisconnectGoogle}
                  className="text-xs text-slate-400 hover:text-white underline ml-2"
                >
                  Disconnect
                </button>
              </div>
            ) : (
              <button
                onClick={handleConnectGoogle}
                className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-5 py-2.5 rounded-xl font-bold text-xs shadow-lg transition active:scale-95"
              >
                <Lock className="w-4 h-4" />
                <span>Connect Google Workspace</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Global Status Banner */}
      {statusMessage && (
        <div
          className={`p-4 rounded-xl border flex items-center justify-between text-xs font-semibold ${
            statusMessage.type === 'success'
              ? 'bg-emerald-950/70 border-emerald-800 text-emerald-300'
              : 'bg-red-950/70 border-red-800 text-red-300'
          }`}
        >
          <div className="flex items-center space-x-2">
            {statusMessage.type === 'success' ? <CheckCircle className="w-4 h-4 text-emerald-400" /> : <AlertCircle className="w-4 h-4 text-red-400" />}
            <span>{statusMessage.text}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-slate-400 hover:text-white">✕</button>
        </div>
      )}

      {/* Tab Selector */}
      <div className="flex items-center space-x-2 bg-slate-900/90 p-1.5 rounded-2xl border border-slate-800">
        <button
          onClick={() => setActiveTab('SHEETS')}
          className={`flex-1 flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'SHEETS'
              ? 'bg-emerald-600 text-white shadow-lg'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Google Sheets Hub</span>
        </button>

        <button
          onClick={() => setActiveTab('GMAIL')}
          className={`flex-1 flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'GMAIL'
              ? 'bg-blue-600 text-white shadow-lg'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Mail className="w-4 h-4" />
          <span>Gmail Official Communications</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* 1. GOOGLE SHEETS HUB */}
      {/* ========================================================================= */}
      {activeTab === 'SHEETS' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Export Students Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl relative">
            <div className="flex items-center space-x-3 border-b border-slate-800 pb-4">
              <div className="p-2.5 bg-emerald-950/80 border border-emerald-800/80 rounded-xl text-emerald-400">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">Export Students Roster to Google Sheets</h2>
                <p className="text-xs text-slate-400">Generate a Google Sheet in Google Drive with all student records.</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Spreadsheet Title</label>
                <input
                  type="text"
                  value={sheetTitle}
                  onChange={(e) => setSheetTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  placeholder="OL-BRIGHT_College_Students_2026"
                />
              </div>

              <button
                onClick={handleExportStudents}
                disabled={exportLoading}
                className="w-full flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl font-bold text-xs shadow-lg transition active:scale-95 disabled:opacity-50"
              >
                {exportLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Exporting to Google Drive...</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4" />
                    <span>Export Student Records to Google Sheet</span>
                  </>
                )}
              </button>

              {lastExportResult && (
                <div className="p-4 bg-slate-950 border border-emerald-900/60 rounded-xl space-y-2">
                  <div className="flex items-center justify-between text-xs text-emerald-400 font-bold">
                    <span>Export Completed</span>
                    <span>{lastExportResult.exportedCount} Records</span>
                  </div>
                  {lastExportResult.spreadsheetUrl && (
                    <a
                      href={lastExportResult.spreadsheetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-2 text-xs font-bold text-blue-400 hover:text-blue-300 underline"
                    >
                      <span>Open Sheet in Google Drive</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Export Financial Ledger Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center space-x-3 border-b border-slate-800 pb-4">
              <div className="p-2.5 bg-amber-950/80 border border-amber-800/80 rounded-xl text-amber-400">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">Export Financial Ledger to Google Sheets</h2>
                <p className="text-xs text-slate-400">Export tuition & registration fee transaction logs.</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Spreadsheet Title</label>
                <input
                  type="text"
                  value={paymentSheetTitle}
                  onChange={(e) => setPaymentSheetTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  placeholder="OL-BRIGHT_Financial_Ledger_2026"
                />
              </div>

              <button
                onClick={handleExportPayments}
                disabled={paymentExportLoading}
                className="w-full flex items-center justify-center space-x-2 bg-amber-600 hover:bg-amber-500 text-white py-2.5 rounded-xl font-bold text-xs shadow-lg transition active:scale-95 disabled:opacity-50"
              >
                {paymentExportLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Exporting Ledger...</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4" />
                    <span>Export Financial Ledger to Google Sheet</span>
                  </>
                )}
              </button>

              {lastPaymentExportResult && (
                <div className="p-4 bg-slate-950 border border-amber-900/60 rounded-xl space-y-2">
                  <div className="flex items-center justify-between text-xs text-amber-400 font-bold">
                    <span>Ledger Export Completed</span>
                    <span>{lastPaymentExportResult.exportedCount} Transactions</span>
                  </div>
                  {lastPaymentExportResult.spreadsheetUrl && (
                    <a
                      href={lastPaymentExportResult.spreadsheetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-2 text-xs font-bold text-blue-400 hover:text-blue-300 underline"
                    >
                      <span>Open Ledger in Google Drive</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Import Students from Google Sheet Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl lg:col-span-2">
            <div className="flex items-center space-x-3 border-b border-slate-800 pb-4">
              <div className="p-2.5 bg-blue-950/80 border border-blue-800/80 rounded-xl text-blue-400">
                <UploadCloud className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">Import Students from Google Sheet</h2>
                <p className="text-xs text-slate-400">Paste Google Sheet link or Spreadsheet ID to sync student data into the system.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-300 mb-1">Google Sheet URL or Spreadsheet ID</label>
                <input
                  type="text"
                  value={importSheetUrl}
                  onChange={(e) => setImportSheetUrl(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  placeholder="https://docs.google.com/spreadsheets/d/1234567890abcdef... or spreadsheet ID"
                />
              </div>

              <div className="flex items-end">
                <button
                  onClick={handleImportSheet}
                  disabled={importLoading}
                  className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-500 text-white py-2 rounded-xl font-bold text-xs shadow-lg transition active:scale-95 disabled:opacity-50 h-[38px]"
                >
                  {importLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Reading Sheet...</span>
                    </>
                  ) : (
                    <>
                      <UploadCloud className="w-4 h-4" />
                      <span>Import Students</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {importResult && (
              <div className="p-4 bg-slate-950 border border-blue-900/60 rounded-xl flex items-center justify-between text-xs text-blue-300 font-bold">
                <span>Import Operation Completed</span>
                <span>{importResult.importedCount} Student Records Imported</span>
              </div>
            )}
          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. GMAIL OFFICIAL COMMUNICATIONS */}
      {/* ========================================================================= */}
      {activeTab === 'GMAIL' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Send Individual Official Email */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center space-x-3 border-b border-slate-800 pb-4">
              <div className="p-2.5 bg-blue-950/80 border border-blue-800/80 rounded-xl text-blue-400">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">Send Official Email via Gmail API</h2>
                <p className="text-xs text-slate-400">Dispatch official admission letters, fee receipts, and notices via Gmail API.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Select Student Record</label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="">-- Select Student from Database --</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.fullName} ({s.applicationNumber}) - {s.campusId}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Recipient Email Address</label>
                <input
                  type="email"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  placeholder="student@gmail.com"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Email Template</label>
                <select
                  value={emailTemplate}
                  onChange={(e) => setEmailTemplate(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="ADMISSION">🎓 Official Admission Letter</option>
                  <option value="PAYMENT">💳 Tuition Fee Receipt Confirmation</option>
                  <option value="EXAM">📅 Entrance Exam Schedule Notification</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Email Subject Line</label>
                <input
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">HTML Message Content Preview</label>
              <textarea
                value={emailBodyHtml}
                onChange={(e) => setEmailBodyHtml(e.target.value)}
                rows={8}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-mono text-slate-200 focus:outline-none focus:border-blue-500"
              />
            </div>

            <button
              onClick={handleSendSingleEmail}
              disabled={sendLoading}
              className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-500 text-white py-2.5 rounded-xl font-bold text-xs shadow-lg transition active:scale-95 disabled:opacity-50"
            >
              {sendLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Sending via Gmail API...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Send Email via Gmail API</span>
                </>
              )}
            </button>

            {sendSuccess && (
              <div className="p-3 bg-emerald-950/80 border border-emerald-800 text-emerald-300 rounded-xl text-xs font-semibold flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{sendSuccess}</span>
              </div>
            )}
          </div>

          {/* Gmail Broadcast Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center space-x-3 border-b border-slate-800 pb-4">
              <div className="p-2.5 bg-indigo-950/80 border border-indigo-800/80 rounded-xl text-indigo-400">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">Mass Gmail Broadcast</h2>
                <p className="text-xs text-slate-400">Broadcast emails to student cohorts.</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Target Student Cohort</label>
                <select
                  value={broadcastAudience}
                  onChange={(e) => setBroadcastAudience(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="ALL">All Enrolled & Applicant Students</option>
                  <option value="VERIFIED">Verified Registrations Only</option>
                  <option value="PENDING">Pending Fee Verification</option>
                  <option value="DIRE_DAWA">Dire Dawa Campus Students</option>
                  <option value="NEKEMTE">Nekemte Campus Students</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Broadcast Subject</label>
                <input
                  type="text"
                  value={broadcastSubject}
                  onChange={(e) => setBroadcastSubject(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Message Body</label>
                <textarea
                  value={broadcastBody}
                  onChange={(e) => setBroadcastBody(e.target.value)}
                  rows={5}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                onClick={handleBroadcastEmail}
                disabled={broadcastLoading}
                className="w-full flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-bold text-xs shadow-lg transition active:scale-95 disabled:opacity-50"
              >
                {broadcastLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Broadcasting via Gmail...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Dispatch Mass Broadcast</span>
                  </>
                )}
              </button>

              {broadcastResult && (
                <div className="p-3 bg-slate-950 border border-indigo-800/60 rounded-xl text-xs space-y-1">
                  <p className="font-bold text-indigo-300">Broadcast Summary:</p>
                  <p className="text-slate-300">Total Targeted: {broadcastResult.totalTargeted}</p>
                  <p className="text-emerald-400 font-semibold">Sent Successfully: {broadcastResult.successCount}</p>
                  {broadcastResult.failCount > 0 && (
                    <p className="text-red-400 font-semibold">Failed: {broadcastResult.failCount}</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Inbox Preview Card */}
          <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-purple-950/80 border border-purple-800/80 rounded-xl text-purple-400">
                  <Inbox className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Gmail Support Inbox</h2>
                  <p className="text-xs text-slate-400">Recent incoming messages sent to college support email address.</p>
                </div>
              </div>

              <button
                onClick={handleFetchInbox}
                disabled={inboxLoading}
                className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold transition"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${inboxLoading ? 'animate-spin' : ''}`} />
                <span>Fetch Latest Emails</span>
              </button>
            </div>

            {inboxMessages.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-xs">
                Click "Fetch Latest Emails" to load incoming support messages from Gmail.
              </div>
            ) : (
              <div className="space-y-3">
                {inboxMessages.map((msg) => (
                  <div key={msg.id} className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <strong className="text-white">{msg.from}</strong>
                      <span className="text-slate-500 text-[11px]">{msg.date}</span>
                    </div>
                    <p className="text-blue-300 font-semibold">{msg.subject}</p>
                    <p className="text-slate-400 line-clamp-2 text-[11px]">{msg.snippet}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
};
