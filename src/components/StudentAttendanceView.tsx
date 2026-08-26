import React, { useState, useEffect } from 'react';
import { 
  UserCheck, 
  Calendar, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Clock3, 
  QrCode, 
  RefreshCw, 
  BookOpen, 
  Award,
  ShieldCheck,
  Send
} from 'lucide-react';
import { safeFetchJson } from '../lib/api';
import { StudentAttendanceSummary, AttendanceRecord } from '../types';

interface StudentAttendanceViewProps {
  studentId: string;
  phone: string;
  studentName?: string;
  applicationNumber?: string;
}

export const StudentAttendanceView: React.FC<StudentAttendanceViewProps> = ({
  studentId,
  phone,
  studentName,
  applicationNumber
}) => {
  const [loading, setLoading] = useState<boolean>(true);
  const [summary, setSummary] = useState<StudentAttendanceSummary | null>(null);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [qrTokenInput, setQrTokenInput] = useState<string>('');
  const [checkingIn, setCheckingIn] = useState<boolean>(false);
  const [checkInMessage, setCheckInMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchAttendance = async () => {
    setLoading(true);
    setCheckInMessage(null);
    try {
      const data = await safeFetchJson<any>(
        `/api/student/attendance?studentId=${encodeURIComponent(studentId)}&phone=${encodeURIComponent(phone)}`
      );

      if (data) {
        const stats = data.stats || data.summary || null;
        if (stats) {
          setSummary({
            studentId: data.student?.id || studentId,
            studentName: data.student?.fullName || studentName || 'Student',
            studentAppNumber: data.student?.studentId || applicationNumber,
            campusId: data.student?.campusId || 'dire_dawa',
            totalSessions: stats.totalSessions || 0,
            presentSessions: stats.presentCount || stats.presentSessions || 0,
            absentSessions: stats.absentCount || stats.absentSessions || 0,
            lateSessions: stats.lateCount || stats.lateSessions || 0,
            excusedSessions: stats.excusedCount || stats.excusedSessions || 0,
            attendancePercentage: stats.attendancePercentage || 0,
            statusTier: stats.tier || stats.statusTier || 'OPTIMAL'
          });
        }
        setRecords(data.history || data.records || []);
      }
    } catch (err: any) {
      console.error('Failed to load student attendance:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (studentId || phone) {
      fetchAttendance();
    }
  }, [studentId, phone]);

  const handleManualQRCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qrTokenInput.trim()) return;

    setCheckingIn(true);
    setCheckInMessage(null);

    try {
      const res = await safeFetchJson<{
        success: boolean;
        message: string;
        sessionInfo?: { courseName: string; sessionDate: string };
      }>('/api/public/attendance/qr-checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          qrToken: qrTokenInput.trim(),
          phone: phone,
          studentQuery: applicationNumber || studentId
        })
      });

      if (res.success) {
        setCheckInMessage({
          type: 'success',
          text: res.message || `Successfully checked into ${res.sessionInfo?.courseName || 'Lecture'}!`
        });
        setQrTokenInput('');
        fetchAttendance(); // refresh attendance records
      } else {
        setCheckInMessage({
          type: 'error',
          text: res.message || 'Check-in failed. Please verify the code.'
        });
      }
    } catch (err: any) {
      setCheckInMessage({
        type: 'error',
        text: err.message || 'QR Check-in code is invalid or expired.'
      });
    } finally {
      setCheckingIn(false);
    }
  };

  return (
    <div className="space-y-6 text-slate-100">
      
      {/* Top Banner */}
      <div className="p-6 bg-gradient-to-r from-slate-900 via-[#0B3C4A] to-slate-900 border border-slate-800 rounded-2xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 rounded-2xl shadow-inner">
            <UserCheck className="w-8 h-8 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold text-white">Student Lecture Attendance Record</h3>
            <p className="text-xs text-slate-300 mt-1">
              Official institutional attendance records and live session check-ins for {studentName || 'Student'}.
            </p>
          </div>
        </div>

        <button
          onClick={fetchAttendance}
          disabled={loading}
          className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold rounded-xl transition flex items-center space-x-1.5 self-start md:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Record</span>
        </button>
      </div>

      {/* KPI Overview Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        
        {/* Total Attendance Rate */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-1">
          <span className="text-xs text-slate-400 font-bold uppercase">Overall Attendance</span>
          <div className="text-3xl font-black font-mono">
            <span className={
              (summary?.attendancePercentage || 0) >= 75 ? 'text-emerald-400' :
              (summary?.attendancePercentage || 0) >= 60 ? 'text-amber-400' : 'text-rose-400'
            }>
              {summary?.attendancePercentage || 0}%
            </span>
          </div>
          <p className="text-[11px] text-slate-500">MOE Requirement: 75%</p>
        </div>

        {/* Total Sessions */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-1">
          <span className="text-xs text-slate-400 font-bold uppercase">Lectures Held</span>
          <div className="text-3xl font-black text-white font-mono">
            {summary?.totalSessions || records.length || 0}
          </div>
          <p className="text-[11px] text-slate-500">Total course sessions</p>
        </div>

        {/* Present Sessions */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-1">
          <span className="text-xs text-emerald-400 font-bold uppercase">Attended & On-Time</span>
          <div className="text-3xl font-black text-emerald-400 font-mono">
            {summary?.presentSessions || records.filter(r => r.status === 'PRESENT').length || 0}
          </div>
          <p className="text-[11px] text-emerald-500/80">Verified lecture presences</p>
        </div>

        {/* Standing / Badge */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-1">
          <span className="text-xs text-slate-400 font-bold uppercase">MOE Exam Eligibility</span>
          <div>
            <span className={`inline-block px-2.5 py-1 rounded text-xs font-mono font-bold uppercase ${
              (summary?.attendancePercentage || 0) >= 75 ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
              (summary?.attendancePercentage || 0) >= 60 ? 'bg-amber-950 text-amber-400 border border-amber-800' :
              'bg-rose-950 text-rose-400 border border-rose-800'
            }`}>
              {(summary?.attendancePercentage || 0) >= 75 ? '✓ QUALIFIED' : '⚠️ AT RISK'}
            </span>
          </div>
          <p className="text-[11px] text-slate-500">
            {(summary?.attendancePercentage || 0) >= 75 ? 'Eligible for Final Exam' : 'Below standard threshold'}
          </p>
        </div>

      </div>

      {/* Live QR Self Check-In Form */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-emerald-500/20 border border-emerald-500/40 rounded-xl">
            <QrCode className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h4 className="font-bold text-white text-sm">Classroom QR / Session Check-In</h4>
            <p className="text-xs text-slate-400">
              Enter the 8-character session check-in code displayed on the classroom screen by your instructor.
            </p>
          </div>
        </div>

        <form onSubmit={handleManualQRCheckIn} className="flex flex-col sm:flex-row items-center gap-3">
          <input
            type="text"
            value={qrTokenInput}
            onChange={(e) => setQrTokenInput(e.target.value.toUpperCase())}
            placeholder="e.g. OLB-78A29F"
            className="w-full sm:flex-1 bg-slate-950 border border-slate-700 text-white rounded-xl px-4 py-2.5 text-xs font-mono font-bold uppercase focus:border-emerald-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={checkingIn || !qrTokenInput.trim()}
            className="w-full sm:w-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition shadow-lg flex items-center justify-center space-x-1.5 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>{checkingIn ? 'Verifying...' : 'Submit Check-In'}</span>
          </button>
        </form>

        {checkInMessage && (
          <div className={`p-3 rounded-xl text-xs font-medium border flex items-center space-x-2 ${
            checkInMessage.type === 'success'
              ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-200'
              : 'bg-rose-950/80 border-rose-500/40 text-rose-200'
          }`}>
            {checkInMessage.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <XCircle className="w-4 h-4 text-rose-400" />}
            <span>{checkInMessage.text}</span>
          </div>
        )}
      </div>

      {/* Attendance History Timeline / Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
        <h4 className="font-bold text-white text-sm flex items-center space-x-2 border-b border-slate-800 pb-3">
          <Calendar className="w-4 h-4 text-emerald-400" />
          <span>Detailed Lecture Attendance History</span>
        </h4>

        <div className="overflow-x-auto border border-slate-800 rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 font-bold border-b border-slate-800 uppercase text-[10px]">
              <tr>
                <th className="p-3">Session Date</th>
                <th className="p-3">Check-In Time</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-center">Marked Method</th>
                <th className="p-3 text-right">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {records.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-slate-500">
                    No attendance logs recorded for your registered courses yet.
                  </td>
                </tr>
              ) : (
                records.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-950/40">
                    <td className="p-3 font-medium text-white font-mono text-[11px]">{rec.sessionDate || '—'}</td>
                    <td className="p-3 font-mono text-slate-400 text-[11px]">{rec.checkInTime || '—'}</td>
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
                    <td className="p-3 text-center font-mono text-[10px] text-slate-400">
                      {rec.markedBy === 'QR_CODE' ? '📱 QR Code' : '👨‍🏫 Instructor'}
                    </td>
                    <td className="p-3 text-right text-slate-400 text-[11px]">
                      {rec.remarks || '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
