import React, { useState, useEffect } from 'react';
import {
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  GraduationCap,
  Phone,
  MapPin,
  Award,
  FileCheck,
  FileText,
  Download,
  Printer,
  ShieldCheck,
  User,
  Calendar,
  CreditCard,
  Bell,
  Sparkles,
  ChevronRight,
  QrCode,
  LogOut,
  Eye,
  BookOpen,
  UserCheck,
  Megaphone,
  RefreshCw
} from 'lucide-react';
import { safeFetchJson, matchEthiopianPhones, renderText } from '../lib/api';
import { CollegeLogo } from './CollegeLogo';
import { StudentIDCardModal } from './StudentIDCardModal';
import { AdmissionLetterModal } from './AdmissionLetterModal';
import { SISModule } from './SISModule';
import { LMSModule } from './LMSModule';
import { DigitalLibraryModule } from './DigitalLibraryModule';
import { AttendanceModule } from './AttendanceModule';
import { StudentAttendanceView } from './StudentAttendanceView';
import { DeveloperSDKHub } from './DeveloperSDKHub';
import { StudentTimetablePortal } from './StudentTimetablePortal';
import { StudentNotificationCenter } from './StudentNotificationCenter';
import { StudentFinancialPortal } from './StudentFinancialPortal';

export const StudentStatusPortal: React.FC = () => {
  const [appOrStudentId, setAppOrStudentId] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [result, setResult] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'PROFILE' | 'FINANCIALS' | 'DOCUMENTS' | 'NOTIFICATIONS' | 'SIS' | 'LMS' | 'LIBRARY' | 'ATTENDANCE' | 'TIMETABLE' | 'SDK'>('PROFILE');
  const [selectedDocPreview, setSelectedDocPreview] = useState<'ADMISSION' | 'REGISTRATION' | 'RECEIPT' | null>(null);
  const [showIDCardModal, setShowIDCardModal] = useState(false);
  const [showAdmissionLetterModal, setShowAdmissionLetterModal] = useState(false);
  const [settings, setSettings] = useState<any | null>(null);

  useEffect(() => {
    safeFetchJson('/api/public/settings')
      .then((data) => {
        if (data) setSettings(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (tabParam) {
      const upper = tabParam.toUpperCase();
      if (['PROFILE', 'FINANCIALS', 'DOCUMENTS', 'NOTIFICATIONS', 'SIS', 'LMS', 'LIBRARY', 'ATTENDANCE', 'TIMETABLE', 'SDK'].includes(upper)) {
        setActiveTab(upper as any);
      }
    }
    const appParam = params.get('app') || params.get('appNum') || params.get('query');
    if (appParam) {
      setAppOrStudentId(appParam);
    }
    const phoneParam = params.get('phone');
    if (phoneParam) {
      setPhoneNumber(phoneParam);
    }
  }, []);

  const [refreshing, setRefreshing] = useState(false);

  const refreshStudentData = async () => {
    if (!result?.student) return;
    setRefreshing(true);
    try {
      const query = result.student.applicationNumber || result.student.studentId || result.student.id;
      const phoneClean = result.student.phone || phoneNumber;
      const json = await safeFetchJson(
        `/api/student/lookup?query=${encodeURIComponent(query)}&phone=${encodeURIComponent(phoneClean)}`
      );
      if (json && json.student) {
        setResult(json);
      }
    } catch (err) {
      console.error('Failed to refresh student record:', err);
    } finally {
      setRefreshing(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appOrStudentId.trim() || !phoneNumber.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const query = appOrStudentId.trim();
      const phoneClean = phoneNumber.trim();
      const json = await safeFetchJson(
        `/api/student/lookup?query=${encodeURIComponent(query)}&phone=${encodeURIComponent(phoneClean)}`
      );

      // Verify phone matches if student returned
      if (json && json.student) {
        if (!matchEthiopianPhones(json.student.phone, phoneClean)) {
          throw new Error('Phone number does not match registration record.');
        }
        setResult(json);
      } else {
        throw new Error('Student record not found.');
      }
    } catch (err: any) {
      setError(err.message || 'Invalid Student ID or Phone number.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setResult(null);
    setAppOrStudentId('');
    setPhoneNumber('');
    setSelectedDocPreview(null);
  };

  const printDocument = () => {
    window.print();
  };

  return (
    <div className="py-8 px-4 max-w-4xl mx-auto space-y-6">
      
      {/* HEADER BANNER */}
      {!result ? (
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-5 shadow-2xl">
          <div className="flex justify-center">
            <CollegeLogo size="lg" showText={false} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">
              OL-BRIGHT Student Portal Login
            </h1>
            <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
              Log in using your <span className="text-[#C59B27] font-bold">Student ID / Application Number</span> and <span className="text-[#C59B27] font-bold">Phone Number</span> to view your profile, payment status, official documents, and notifications.
            </p>
          </div>

          {/* LOGIN FORM */}
          <form onSubmit={handleLogin} className="max-w-md mx-auto space-y-3 pt-2">
            <div>
              <label className="text-[11px] font-semibold text-slate-400 block text-left mb-1">
                Student ID or Application Number
              </label>
              <div className="relative">
                <GraduationCap className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="Enter Student ID or Application Number"
                  value={appOrStudentId}
                  onChange={(e) => setAppOrStudentId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 text-white placeholder-slate-500 rounded-xl pl-10 pr-4 py-3 text-xs focus:outline-none focus:border-[#C59B27] shadow-inner font-mono"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-400 block text-left mb-1">
                Registered Phone Number
              </label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="tel"
                  placeholder="Enter registered phone number (+251...)"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 text-white placeholder-slate-500 rounded-xl pl-10 pr-4 py-3 text-xs focus:outline-none focus:border-[#C59B27] shadow-inner font-mono"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3 text-center text-rose-300 text-xs font-semibold flex items-center justify-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-[#C59B27] hover:bg-amber-500 text-slate-950 font-black text-xs rounded-xl transition shadow-lg flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-slate-950 border-t-transparent" />
              ) : (
                <ShieldCheck className="w-4 h-4" />
              )}
              <span>Log In to Student Portal</span>
            </button>
          </form>
        </div>
      ) : (
        /* LOGGED IN STUDENT DASHBOARD */
        <div className="space-y-6">
          
          {/* TOP PROFILE CARD */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              
              <div className="flex items-center space-x-4">
                <div className="w-14 h-14 bg-[#C59B27]/20 border border-[#C59B27]/30 text-[#C59B27] rounded-2xl flex items-center justify-center font-black text-xl shrink-0 shadow-inner">
                  {result.student.fullName.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h2 className="text-xl font-black text-white">{result.student.fullName}</h2>
                    {result.student.studentId && (
                      <span className="bg-[#C59B27]/20 text-[#C59B27] border border-[#C59B27]/30 text-[10px] font-mono font-bold px-2 py-0.5 rounded-md">
                        ID: {result.student.studentId}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5 font-mono">
                    Application #: <span className="text-slate-200 font-semibold">{result.student.applicationNumber}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <span
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border flex items-center space-x-1.5 ${
                    result.student.paymentStatus === 'VERIFIED'
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      : result.student.paymentStatus === 'REJECTED'
                      ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                      : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                  }`}
                >
                  {result.student.paymentStatus === 'VERIFIED' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Clock className="w-4 h-4 text-amber-400" />
                  )}
                  <span>Status: {result.student.paymentStatus}</span>
                </span>

                <button
                  onClick={refreshStudentData}
                  disabled={refreshing}
                  className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition disabled:opacity-50"
                  title="Sync / Refresh profile & payment status"
                >
                  <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-[#C59B27]' : ''}`} />
                </button>

                <button
                  onClick={handleLogout}
                  className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition"
                  title="Log out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>

            </div>

            {/* ADMISSION STEPPER PROGRESS */}
            <div className="grid grid-cols-4 gap-2 pt-2">
              <div className="space-y-1">
                <div className="h-1.5 bg-emerald-500 rounded-full" />
                <span className="text-[10px] font-bold text-emerald-400 block">1. Applied</span>
              </div>
              <div className="space-y-1">
                <div
                  className={`h-1.5 rounded-full ${
                    result.student.paymentStatus !== 'PENDING' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'
                  }`}
                />
                <span className="text-[10px] font-bold text-slate-300 block">2. Receipt Submitted</span>
              </div>
              <div className="space-y-1">
                <div
                  className={`h-1.5 rounded-full ${
                    result.student.paymentStatus === 'VERIFIED' ? 'bg-emerald-500' : 'bg-slate-800'
                  }`}
                />
                <span className="text-[10px] font-bold text-slate-300 block">3. Admin Verified</span>
              </div>
              <div className="space-y-1">
                <div
                  className={`h-1.5 rounded-full ${
                    result.student.studentId ? 'bg-emerald-500' : 'bg-slate-800'
                  }`}
                />
                <span className="text-[10px] font-bold text-slate-300 block">4. Student ID Issued</span>
              </div>
            </div>

            {/* SUB TAB NAVIGATION */}
            <div className="flex items-center space-x-2 border-t border-slate-800 pt-3">
              <button
                onClick={() => setActiveTab('PROFILE')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
                  activeTab === 'PROFILE'
                    ? 'bg-[#C59B27] text-slate-950 font-black'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>Personal Profile</span>
              </button>

              <button
                onClick={() => setActiveTab('FINANCIALS')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
                  activeTab === 'FINANCIALS'
                    ? 'bg-[#C59B27] text-slate-950 font-black'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Payments & Fees</span>
              </button>

              <button
                onClick={() => setActiveTab('DOCUMENTS')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
                  activeTab === 'DOCUMENTS'
                    ? 'bg-[#C59B27] text-slate-950 font-black'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <FileCheck className="w-3.5 h-3.5" />
                <span>Official Documents</span>
              </button>

              <button
                onClick={() => setActiveTab('NOTIFICATIONS')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
                  activeTab === 'NOTIFICATIONS'
                    ? 'bg-[#C59B27] text-slate-950 font-black'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <Bell className="w-3.5 h-3.5" />
                <span>Notifications</span>
              </button>

              <button
                onClick={() => setActiveTab('SIS')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
                  activeTab === 'SIS'
                    ? 'bg-[#C59B27] text-slate-950 font-black shadow-md'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <Award className="w-3.5 h-3.5 text-amber-400" />
                <span>MY ACADEMIC RECORD</span>
              </button>

              <button
                onClick={() => setActiveTab('LMS')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
                  activeTab === 'LMS'
                    ? 'bg-[#C59B27] text-slate-950 font-black'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 text-sky-400" />
                <span>LMS Courses &amp; Quizzes</span>
              </button>

              <button
                onClick={() => setActiveTab('LIBRARY')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
                  activeTab === 'LIBRARY'
                    ? 'bg-[#C59B27] text-slate-950 font-black'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 text-purple-400" />
                <span>Digital Library</span>
              </button>

              <button
                onClick={() => setActiveTab('ATTENDANCE')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
                  activeTab === 'ATTENDANCE'
                    ? 'bg-[#C59B27] text-slate-950 font-black'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Class Attendance</span>
              </button>

              <button
                onClick={() => setActiveTab('TIMETABLE')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
                  activeTab === 'TIMETABLE'
                    ? 'bg-[#C59B27] text-slate-950 font-black'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <Calendar className="w-3.5 h-3.5 text-[#C59B27]" />
                <span>Class Schedule</span>
              </button>

              <button
                onClick={() => setActiveTab('SDK')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
                  activeTab === 'SDK'
                    ? 'bg-[#C59B27] text-slate-950 font-black'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                <span>Mobile & AI SDKs</span>
              </button>
            </div>

          </div>

          {/* TAB 1: PERSONAL PROFILE */}
          {activeTab === 'PROFILE' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                  <User className="w-4 h-4 text-[#C59B27]" />
                  <span>Student Academic Profile & Enrolment Details</span>
                </h3>
                <button
                  onClick={printDocument}
                  className="px-3 py-1.5 bg-[#C59B27] hover:bg-[#b0881e] text-slate-950 font-black text-xs rounded-xl transition flex items-center space-x-1.5 shadow-sm"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print ID Card</span>
                </button>
              </div>

              {/* DIGITAL STUDENT ID CARD CARD */}
              <div className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-amber-950/30 border-2 border-[#C59B27]/50 rounded-2xl p-6 shadow-2xl text-white space-y-4">
                <div className="flex justify-between items-start border-b border-[#C59B27]/30 pb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-[#C59B27] rounded-xl flex items-center justify-center font-black text-slate-950 text-xl shadow-lg">
                      OL
                    </div>
                    <div>
                      <h4 className="font-black text-lg tracking-tight text-white">OL-BRIGHT INTERNATIONAL COLLEGE</h4>
                      <p className="text-[10px] text-[#C59B27] uppercase tracking-widest font-bold">Official Digital Student ID Card</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold rounded-lg uppercase tracking-wider">
                    {result.student.paymentStatus === 'VERIFIED' ? 'ACTIVE STUDENT' : 'REGISTRATION PENDING'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                  <div className="sm:col-span-2 space-y-2">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Student Full Name</span>
                      <p className="text-lg font-black text-white">{result.student.fullName}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-[10px] text-slate-400 block">Student ID Number</span>
                        <p className="font-mono font-bold text-[#C59B27]">{result.student.studentId || result.student.applicationNumber}</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Campus</span>
                        <p className="font-bold text-slate-200">{result.campusName?.en || result.student.campusId}</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Program & Track</span>
                        <p className="font-semibold text-slate-200">{result.programName?.en || result.student.programId}</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Academic Year</span>
                        <p className="font-semibold text-slate-200">2026 / 2027</p>
                      </div>
                    </div>
                  </div>

                  {/* QR Verification Badge & Quick Document Triggers */}
                  <div className="bg-white p-3 rounded-xl flex flex-col items-center justify-center text-slate-950 space-y-1.5 shadow-md">
                    <QrCode className="w-14 h-14 text-slate-950" />
                    <span className="text-[9px] font-mono font-black tracking-tighter text-slate-700 uppercase">
                      VERIFY: {result.student.applicationNumber}
                    </span>

                    {(result.student.paymentStatus === 'VERIFIED' || result.student.status === 'REGISTRATION_CONFIRMED') && (
                      <div className="w-full pt-1 flex flex-col space-y-1 text-center">
                        <button
                          onClick={() => setShowIDCardModal(true)}
                          className="w-full px-2 py-1 bg-sky-700 hover:bg-sky-600 text-white font-bold text-[10px] rounded-lg transition shadow flex items-center justify-center space-x-1"
                        >
                          <span>🆔 VIEW STUDENT ID</span>
                        </button>
                        <a
                          href={`/api/public/student-id-pdf/${result.student.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full px-2 py-1 bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-[10px] rounded-lg transition shadow flex items-center justify-center space-x-1"
                        >
                          <span>📄 DOWNLOAD PDF</span>
                        </a>
                        <button
                          onClick={() => setShowIDCardModal(true)}
                          className="w-full px-2 py-1 bg-amber-700 hover:bg-amber-600 text-white font-bold text-[10px] rounded-lg transition shadow flex items-center justify-center space-x-1"
                        >
                          <span>🖨️ PRINT ID</span>
                        </button>
                        <button
                          onClick={() => setShowAdmissionLetterModal(true)}
                          className="w-full px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-[10px] rounded-lg transition"
                        >
                          <span>📜 Admission Letter</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-slate-400">Assigned Student ID</span>
                  <p className="font-mono font-bold text-[#C59B27] text-base">
                    {result.student.studentId || 'Pending Approval'}
                  </p>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-slate-400">Full Name</span>
                  <p className="font-bold text-white text-base">{result.student.fullName}</p>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-slate-400">Enrolled Campus</span>
                  <p className="font-bold text-white text-sm">{result.campusName?.en || result.student.campusId}</p>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-slate-400">Academic Program</span>
                  <p className="font-bold text-white text-sm">{result.programName?.en || result.student.programId}</p>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-slate-400">Study Level</span>
                  <p className="font-bold text-white text-sm">{result.student.studyLevel}</p>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-slate-400">Contact Phone</span>
                  <p className="font-mono font-bold text-slate-200 text-sm">{result.student.phone}</p>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-slate-400">Residence Address</span>
                  <p className="font-semibold text-slate-200 text-xs">{result.student.residence || 'Not specified'}</p>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-slate-400">Application Date</span>
                  <p className="font-mono text-slate-200 text-xs">
                    {new Date(result.student.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: FINANCIALS & PAYMENTS */}
          {activeTab === 'FINANCIALS' && (
            <div className="space-y-6">
              <StudentFinancialPortal initialPhone={result.student.phone} initialAppNumber={result.student.applicationNumber || result.student.id} />
            </div>
          )}

          {/* TAB 3: OFFICIAL DOCUMENTS */}
          {activeTab === 'DOCUMENTS' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
              <div className="border-b border-slate-800 pb-3 flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                    <FileCheck className="w-4 h-4 text-[#C59B27]" />
                    <span>Official College Enrolment Documents</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    View, print, and download official college admission letters, certificates, and verified receipts.
                  </p>
                </div>
              </div>

              {result.student.paymentStatus !== 'VERIFIED' ? (
                <div className="p-8 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-center space-y-2">
                  <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto" />
                  <p className="text-sm font-bold text-amber-300">Documents Pending Payment Verification</p>
                  <p className="text-xs text-slate-400 max-w-md mx-auto">
                    Your official admission letter and registration certificate will become available for download once college administration completes payment verification.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  
                  {/* Document Card 1: Admission Letter */}
                  <div className="bg-slate-950 border border-slate-800 hover:border-[#C59B27]/50 rounded-2xl p-5 space-y-4 transition flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="p-3 bg-[#C59B27]/10 text-[#C59B27] rounded-xl w-fit border border-[#C59B27]/20">
                        <FileText className="w-6 h-6" />
                      </div>
                      <h4 className="font-bold text-white text-sm">Official Admission Letter</h4>
                      <p className="text-xs text-slate-400">
                        Formal acceptance letter issued by OL-BRIGHT International College Academic Registrar.
                      </p>
                    </div>

                    <button
                      onClick={() => setSelectedDocPreview('ADMISSION')}
                      className="w-full py-2 bg-[#C59B27] hover:bg-amber-500 text-slate-950 font-bold text-xs rounded-xl transition flex items-center justify-center space-x-1.5"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View & Print Letter</span>
                    </button>
                  </div>

                  {/* Document Card 2: Registration Certificate */}
                  <div className="bg-slate-950 border border-slate-800 hover:border-[#C59B27]/50 rounded-2xl p-5 space-y-4 transition flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl w-fit border border-emerald-500/20">
                        <Award className="w-6 h-6" />
                      </div>
                      <h4 className="font-bold text-white text-sm">Registration Certificate</h4>
                      <p className="text-xs text-slate-400">
                        Official enrolment certificate with assigned Student ID and QR verification code.
                      </p>
                    </div>

                    <button
                      onClick={() => setSelectedDocPreview('REGISTRATION')}
                      className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition flex items-center justify-center space-x-1.5"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Certificate</span>
                    </button>
                  </div>

                  {/* Document Card 3: Payment Receipt */}
                  <div className="bg-slate-950 border border-slate-800 hover:border-[#C59B27]/50 rounded-2xl p-5 space-y-4 transition flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="p-3 bg-sky-500/10 text-sky-400 rounded-xl w-fit border border-sky-500/20">
                        <CreditCard className="w-6 h-6" />
                      </div>
                      <h4 className="font-bold text-white text-sm">Official Payment Receipt</h4>
                      <p className="text-xs text-slate-400">
                        Stamped tuition payment receipt with financial breakdown and reference number.
                      </p>
                    </div>

                    <button
                      onClick={() => setSelectedDocPreview('RECEIPT')}
                      className="w-full py-2 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-xl transition flex items-center justify-center space-x-1.5"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Receipt</span>
                    </button>
                  </div>

                </div>
              )}

              {/* PRINTABLE DOCUMENT PREVIEW MODAL */}
              {selectedDocPreview && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
                  <div className="bg-white text-slate-900 rounded-2xl p-8 max-w-2xl w-full space-y-6 shadow-2xl relative my-8 print:m-0 print:p-6 print:shadow-none">
                    
                    {/* Header Controls (Hidden on Print) */}
                    <div className="flex justify-between items-center border-b border-slate-200 pb-4 print:hidden">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                        Document Print & Download Preview
                      </span>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={printDocument}
                          className="px-3.5 py-1.5 bg-[#C59B27] text-slate-950 font-bold text-xs rounded-xl hover:bg-amber-500 transition flex items-center space-x-1"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Print Document</span>
                        </button>
                        <button
                          onClick={() => setSelectedDocPreview(null)}
                          className="px-3.5 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs rounded-xl transition"
                        >
                          Close
                        </button>
                      </div>
                    </div>

                    {/* OFFICIAL COLLEGE LETTERHEAD */}
                    <div className="text-center space-y-2 border-b-2 border-slate-900 pb-4">
                      <div className="inline-block p-2 bg-slate-900 text-[#C59B27] rounded-xl font-black text-xl mb-1">
                        OL-BRIGHT
                      </div>
                      <h2 className="text-xl font-black text-slate-900 tracking-tight">
                        OL-BRIGHT INTERNATIONAL COLLEGE
                      </h2>
                      <p className="text-[11px] text-slate-600 font-semibold">
                        Office of the Academic Registrar • Dire Dawa & Nekemte Campuses, Ethiopia
                      </p>
                      <p className="text-[10px] text-slate-500">
                        Email: olbrightcollege@gmail.com • Web: www.olbright.edu.et
                      </p>
                    </div>

                    {/* PREVIEW CONTENT TYPE 1: ADMISSION LETTER */}
                    {selectedDocPreview === 'ADMISSION' && (
                      <div className="space-y-4 text-xs leading-relaxed text-slate-800">
                        <div className="flex justify-between items-center font-mono font-bold text-[11px]">
                          <span>Ref: OLB/ADM/2026/001</span>
                          <span>Date: {new Date().toLocaleDateString()}</span>
                        </div>

                        <div className="text-center pt-2">
                          <h3 className="text-base font-black text-slate-900 uppercase underline tracking-wider">
                            OFFICIAL LETTER OF ADMISSION
                          </h3>
                        </div>

                        <p className="pt-2">
                          Dear <strong className="text-slate-900">{result.student.fullName}</strong>,
                        </p>

                        <p>
                          We are pleased to inform you that following the review of your academic application, you have been officially accepted for enrolment at <strong className="text-slate-900">OL-BRIGHT International College</strong> for the academic year 2026.
                        </p>

                        <div className="bg-slate-50 border border-slate-300 p-4 rounded-xl space-y-1.5 font-mono text-[11px]">
                          <div><strong>Assigned Student ID:</strong> {result.student.studentId || result.student.applicationNumber}</div>
                          <div><strong>Enrolled Program:</strong> {result.programName?.en || result.student.programId}</div>
                          <div><strong>Study Level:</strong> {result.student.studyLevel}</div>
                          <div><strong>Assigned Campus:</strong> {result.campusName?.en || result.student.campusId}</div>
                        </div>

                        <p>
                          Please present this official admission letter to the campus registrar office along with two passport-sized photographs prior to orientation.
                        </p>

                        <div className="pt-6 flex justify-between items-end border-t border-slate-200">
                          <div>
                            <div className="w-28 border-b border-slate-900 mb-1" />
                            <p className="font-bold text-slate-900">Dr. Kebede Worku</p>
                            <p className="text-[10px] text-slate-500">Academic Registrar</p>
                          </div>

                          <div className="text-center">
                            <div className="w-16 h-16 border-2 border-slate-900 rounded-full flex items-center justify-center font-bold text-[9px] text-slate-900 p-1 mx-auto">
                              [OFFICIAL STAMP]
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* PREVIEW CONTENT TYPE 2: REGISTRATION CERTIFICATE */}
                    {selectedDocPreview === 'REGISTRATION' && (
                      <div className="space-y-4 text-xs leading-relaxed text-slate-800 text-center border-4 border-double border-slate-900 p-6 rounded-xl">
                        <h3 className="text-lg font-black text-slate-900 uppercase tracking-wider">
                          CERTIFICATE OF REGISTRATION
                        </h3>
                        <p className="text-slate-600">This is to certify that</p>
                        <p className="text-lg font-black text-slate-900">{result.student.fullName}</p>
                        <p className="text-slate-600">has officially registered as a student under Student ID:</p>
                        <p className="text-xl font-mono font-black text-[#C59B27] bg-slate-900 px-4 py-2 rounded-xl text-white inline-block">
                          {result.student.studentId || result.student.applicationNumber}
                        </p>
                        <div className="pt-2 text-left font-mono text-[11px] bg-slate-50 p-3 rounded-lg border border-slate-200">
                          <div>Program: {renderText(result.programName, result.student?.programId)}</div>
                          <div>Campus: {renderText(result.campusName, result.student?.campusId)}</div>
                          <div>Registration Status: VERIFIED & CONFIRMED</div>
                        </div>
                      </div>
                    )}

                    {/* PREVIEW CONTENT TYPE 3: PAYMENT RECEIPT */}
                    {selectedDocPreview === 'RECEIPT' && (
                      <div className="space-y-4 text-xs leading-relaxed text-slate-800">
                        <h3 className="text-base font-black text-slate-900 uppercase text-center underline">
                          OFFICIAL PAYMENT RECEIPT
                        </h3>
                        <div className="bg-slate-50 border border-slate-300 p-4 rounded-xl space-y-2 font-mono text-[11px]">
                          <div className="flex justify-between"><span>Student Name:</span> <strong>{result.student.fullName}</strong></div>
                          <div className="flex justify-between"><span>Student ID:</span> <strong>{result.student.studentId}</strong></div>
                          <div className="flex justify-between"><span>Application #:</span> <strong>{result.student.applicationNumber}</strong></div>
                          <div className="flex justify-between"><span>Amount Received:</span> <strong>{result.student.feeBreakdown?.finalTotal} ETB</strong></div>
                          <div className="flex justify-between"><span>Verification Status:</span> <strong className="text-emerald-700">VERIFIED</strong></div>
                        </div>
                      </div>
                    )}

                  </div>
                </div>
              )}

            </div>
          )}

          {/* TAB 4: NOTIFICATIONS */}
          {activeTab === 'NOTIFICATIONS' && (
            <StudentNotificationCenter
              studentId={result.student.id}
              phone={result.student.phone}
              studentName={result.student.fullName}
            />
          )}

          {/* TAB 5: SIS ACADEMIC TRANSCRIPT & GPA */}
          {activeTab === 'SIS' && <SISModule studentId={result.student.id} phone={result.student.phone} />}

          {/* TAB 6: LMS COURSES & QUIZZES */}
          {activeTab === 'LMS' && <LMSModule />}

          {/* TAB 7: DIGITAL LIBRARY */}
          {activeTab === 'LIBRARY' && <DigitalLibraryModule />}

          {/* TAB 8: ATTENDANCE */}
          {activeTab === 'ATTENDANCE' && (
            <StudentAttendanceView
              studentId={result.student.id}
              phone={result.student.phone}
              studentName={result.student.fullName}
              applicationNumber={result.student.applicationNumber}
            />
          )}

          {/* TAB 9: TIMETABLE / CLASS SCHEDULE */}
          {activeTab === 'TIMETABLE' && (
            <StudentTimetablePortal
              studentId={result.student.id}
              phone={result.student.phone}
              studentName={result.student.fullName}
            />
          )}

          {/* TAB 10: MOBILE & AI SDK INTEGRATION HUB */}
          {activeTab === 'SDK' && <DeveloperSDKHub />}

        </div>
      )}

      {/* Official Student ID Card Modal */}
      {showIDCardModal && result?.student && (
        <StudentIDCardModal
          student={result.student}
          campus={result.campusName}
          program={result.programName}
          onClose={() => setShowIDCardModal(false)}
        />
      )}

      {/* Official Admission Letter Modal */}
      {showAdmissionLetterModal && result?.student && (
        <AdmissionLetterModal
          student={result.student}
          campus={result.campusName}
          program={result.programName}
          onClose={() => setShowAdmissionLetterModal(false)}
        />
      )}

    </div>
  );
};
