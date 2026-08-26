import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Search, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  Printer, 
  User, 
  Award, 
  Building2, 
  BookOpen, 
  Clock, 
  Calendar, 
  Check, 
  XCircle, 
  QrCode, 
  KeyRound, 
  Fingerprint, 
  ShieldAlert, 
  Hash, 
  ExternalLink 
} from 'lucide-react';
import { safeFetchJson, renderText } from '../../lib/api';

const BRAND_NAVY = '#002244';
const BRAND_GOLD = '#C59B27';

export const VerifyDocumentPage: React.FC = () => {
  const [verificationCode, setVerificationCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // State for student or document verification
  const [verifiedStudent, setVerifiedStudent] = useState<any | null>(null);
  const [verifiedDoc, setVerifiedDoc] = useState<any | null>(null);

  const runVerification = async (codeOrId: string) => {
    if (!codeOrId.trim()) return;

    setLoading(true);
    setErrorMsg(null);
    setVerifiedStudent(null);
    setVerifiedDoc(null);

    const cleanInput = codeOrId.trim();

    try {
      // 1. Try verifying as Academic Document code or Document ID first
      const docRes = await safeFetchJson(`/api/public/verify-document?code=${encodeURIComponent(cleanInput)}`).catch(() => null);
      if (docRes && (docRes.verified || docRes.verificationStatus)) {
        setVerifiedDoc(docRes);
        return;
      }

      // 2. Try verifying as Student ID / Application Number
      const studentRes = await safeFetchJson(`/api/public/verify-student?id=${encodeURIComponent(cleanInput)}`).catch(() => null);
      if (studentRes && studentRes.verified) {
        setVerifiedStudent(studentRes);
        return;
      }

      setErrorMsg(`No authentic student ID or academic credential matched "${cleanInput}".`);
    } catch (err: any) {
      setErrorMsg(err.message || 'Verification request failed. Please check the ID or token and try again.');
    } finally {
      setLoading(false);
    }
  };

  // Auto-verify URL parameters on page load (e.g. from QR scan /verify?code=VRF-XXXX or ?id=OLB-2026-001001)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlId = params.get('code') || params.get('id') || params.get('studentId') || params.get('ref');
    
    if (urlId) {
      setVerificationCode(urlId);
      runVerification(urlId);
    } else {
      // Check path (e.g. /verify/student/OLB-2026-001001)
      const pathSegments = window.location.pathname.split('/').filter(Boolean);
      if (pathSegments.length >= 2 && pathSegments[0].toLowerCase() === 'verify') {
        const targetId = pathSegments[pathSegments.length - 1];
        if (targetId && targetId.toLowerCase() !== 'verify') {
          setVerificationCode(targetId);
          runVerification(targetId);
        }
      }
    }
  }, []);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runVerification(verificationCode);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4 font-sans text-left" id="public-verification-view">
      
      {/* Visual Header */}
      <div className="bg-gradient-to-r from-[#002244] via-[#0B2347] to-[#002244] text-white p-8 rounded-2xl border border-[#0B2347] relative overflow-hidden shadow-lg">
        <div className="absolute right-0 top-0 w-64 h-64 bg-[#C59B27]/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C59B27]/20 border border-[#C59B27]/30 text-[#C59B27] text-xs font-bold uppercase tracking-wider">
            <Fingerprint className="h-3.5 w-3.5" />
            SHA-256 Cryptographic Credential Ledger
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight font-serif">Public Document & Student Verification</h2>
          <p className="text-slate-300 text-sm max-w-2xl">
            Third-party institutions, employers, ministries, and embassy officials can verify the authentic status, cryptographic seal, and academic standing of OL-BRIGHT International College credentials in real time.
          </p>
        </div>
      </div>

      {/* Verification Code Input Box */}
      <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
            <Search className="h-4 w-4 text-[#002244]" />
            Enter Verification Code or Document Reference
          </h3>
          <span className="text-[11px] font-mono text-slate-400 font-semibold">Anti-Fraud Engine v4F</span>
        </div>
        <p className="text-xs text-slate-500">
          Enter the 8-character Verification Code (e.g. <strong className="font-mono text-slate-700">VRF8K9X2</strong>), Document ID (e.g. <strong className="font-mono text-slate-700">DOC-2026-CERT-8F32</strong>), or Student ID (e.g. <strong className="font-mono text-slate-700">OLB-2026-001001</strong>).
        </p>

        <form onSubmit={handleFormSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              required
              placeholder="e.g. VRF8K9X2 or DOC-2026-CERT-XXXX"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-400 font-mono font-bold uppercase tracking-wider"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 text-xs font-bold text-white rounded-xl hover:opacity-95 transition flex items-center justify-center gap-1.5 disabled:opacity-50 shrink-0"
            style={{ backgroundColor: BRAND_NAVY }}
          >
            {loading ? 'Verifying Ledger...' : 'Validate Credential'}
          </button>
        </form>

        {errorMsg && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-850 text-xs flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Credential Verification Failed</p>
              <p className="text-red-700 mt-0.5">{errorMsg}</p>
            </div>
          </div>
        )}
      </div>

      {/* Verified Academic Document Results */}
      {verifiedDoc && (
        <div className={`bg-white border rounded-2xl overflow-hidden shadow-lg space-y-6 p-6 sm:p-8 animate-fade-in relative ${
          verifiedDoc.verificationStatus === 'TAMPERED' 
            ? 'border-red-400 bg-red-50/20' 
            : verifiedDoc.verificationStatus === 'REVOKED'
            ? 'border-amber-300'
            : 'border-slate-200'
        }`}>
          
          {/* Watermark Status Seal */}
          <div className="absolute right-6 top-6 hidden sm:flex flex-col items-center justify-center p-3 rounded-full border-2 transform rotate-12 select-none pointer-events-none">
            {verifiedDoc.verificationStatus === 'VALID' && (
              <div className="text-emerald-600/30 border-emerald-500/20 flex flex-col items-center">
                <CheckCircle2 className="h-10 w-10" />
                <span className="text-[9px] font-black tracking-widest uppercase mt-1">OFFICIALLY VERIFIED</span>
              </div>
            )}
            {verifiedDoc.verificationStatus === 'REVOKED' && (
              <div className="text-amber-600/40 flex flex-col items-center">
                <XCircle className="h-10 w-10 text-amber-600/40" />
                <span className="text-[9px] font-black tracking-widest uppercase mt-1">OFFICIALLY REVOKED</span>
              </div>
            )}
            {verifiedDoc.verificationStatus === 'TAMPERED' && (
              <div className="text-red-600/40 flex flex-col items-center">
                <ShieldAlert className="h-10 w-10 text-red-600/40" />
                <span className="text-[9px] font-black tracking-widest uppercase mt-1">TAMPER DETECTED</span>
              </div>
            )}
            {verifiedDoc.verificationStatus === 'SUPERSEDED' && (
              <div className="text-slate-400/40 flex flex-col items-center">
                <Clock className="h-10 w-10 text-slate-400/40" />
                <span className="text-[9px] font-black tracking-widest uppercase mt-1">SUPERSEDED VERSION</span>
              </div>
            )}
          </div>

          {/* Status Alert Banner */}
          {verifiedDoc.verificationStatus === 'TAMPERED' ? (
            <div className="p-4 bg-red-100 border border-red-300 rounded-xl text-red-900 text-xs flex items-start gap-3">
              <ShieldAlert className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <h5 className="font-bold text-sm">SECURITY WARNING: Cryptographic Signature Mismatch</h5>
                <p className="mt-1">
                  The digital fingerprint of this document does not match the canonical records on the OL-BRIGHT College anti-fraud ledger. This document may have been altered or forged. Do not accept this physical or digital record.
                </p>
              </div>
            </div>
          ) : verifiedDoc.verificationStatus === 'REVOKED' ? (
            <div className="p-4 bg-amber-50 border border-amber-300 rounded-xl text-amber-900 text-xs flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h5 className="font-bold text-sm">NOTICE: Academic Credential Has Been Officially Revoked</h5>
                <p className="mt-1">
                  This document was revoked by the Office of the Registrar on {verifiedDoc.revokedAt ? new Date(verifiedDoc.revokedAt).toLocaleDateString() : 'Record'}.
                </p>
                {verifiedDoc.revocationReason && (
                  <p className="mt-1 font-semibold text-amber-800">
                    Reason: {verifiedDoc.revocationReason}
                  </p>
                )}
              </div>
            </div>
          ) : verifiedDoc.verificationStatus === 'SUPERSEDED' ? (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl text-blue-900 text-xs flex items-start gap-3">
              <Clock className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <h5 className="font-bold text-sm">Historical Record (Superseded Version)</h5>
                <p className="mt-1">
                  This version (v{verifiedDoc.version}) was historically authentic but has been superseded by a newer official revision issued by the Registrar.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-xs flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0" />
                <span className="font-bold">
                  Cryptographically Verified & Active on Canonical Ledger
                </span>
              </div>
              <span className="font-mono text-[10px] font-bold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded">
                SHA-256 MATCHED
              </span>
            </div>
          )}

          {/* Document Header */}
          <div className="border-b border-slate-100 pb-5 flex flex-col sm:flex-row justify-between gap-4">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                <Award className="h-3.5 w-3.5 text-[#C59B27]" />
                {verifiedDoc.documentType?.replace(/_/g, ' ')} (Version {verifiedDoc.version})
              </span>
              <h4 className="text-2xl font-extrabold text-[#002244] font-serif uppercase tracking-tight">
                {verifiedDoc.studentName}
              </h4>
              <p className="text-xs text-slate-500 font-mono">
                Document Ref: <strong className="text-slate-800">{verifiedDoc.documentNumber}</strong> • Verification Code: <strong className="text-[#002244] font-bold">{verifiedDoc.verificationCode}</strong>
              </p>
            </div>

            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 rounded-xl hover:bg-slate-50 transition text-xs font-bold text-slate-700 self-start sm:self-auto shadow-sm"
            >
              <Printer className="h-4 w-4 text-slate-500" />
              Print Certificate of Verification
            </button>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
              <span className="text-slate-400 block uppercase font-bold text-[9px] tracking-wider">Academic Program Major</span>
              <span className="font-extrabold text-sm text-[#002244] mt-0.5 block">{renderText(verifiedDoc.programName)}</span>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
              <span className="text-slate-400 block uppercase font-bold text-[9px] tracking-wider">Study Level / Campus</span>
              <span className="font-extrabold text-sm text-slate-800 mt-0.5 block">
                {verifiedDoc.studyLevel} • {renderText(verifiedDoc.issuingCampusName)}
              </span>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
              <span className="text-slate-400 block uppercase font-bold text-[9px] tracking-wider">Academic Term / Year</span>
              <span className="font-extrabold text-sm text-slate-800 mt-0.5 block">
                {verifiedDoc.academicYear} (Semester {verifiedDoc.semester})
              </span>
            </div>

            {verifiedDoc.cgpa !== undefined && verifiedDoc.cgpa > 0 && (
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
                <span className="text-slate-400 block uppercase font-bold text-[9px] tracking-wider">Cumulative GPA / Standing</span>
                <span className="font-extrabold text-sm text-emerald-700 mt-0.5 block">
                  CGPA: {Number(verifiedDoc.cgpa).toFixed(2)} ({verifiedDoc.academicStatus || 'Good Standing'})
                </span>
              </div>
            )}

            {verifiedDoc.degreeClass && (
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
                <span className="text-slate-400 block uppercase font-bold text-[9px] tracking-wider">Degree Classification</span>
                <span className="font-extrabold text-sm text-[#C59B27] mt-0.5 block">{verifiedDoc.degreeClass}</span>
              </div>
            )}

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
              <span className="text-slate-400 block uppercase font-bold text-[9px] tracking-wider">Issuance Date & Authority</span>
              <span className="font-extrabold text-xs text-slate-800 mt-0.5 block">
                {new Date(verifiedDoc.generatedAt).toLocaleDateString()} by {verifiedDoc.approvedBy}
              </span>
            </div>
          </div>

          {/* Cryptographic Hash Ledger Stamp */}
          <div className="bg-slate-900 text-slate-200 p-4 rounded-xl space-y-2 border border-slate-800">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-bold text-[#C59B27]">
                <Fingerprint className="h-4 w-4" />
                Immutable SHA-256 Hash Digest
              </span>
              <span className="font-mono text-[10px] text-slate-400">HERQA / MoE Compliant Anti-Fraud Spec</span>
            </div>
            <div className="bg-black/60 p-2.5 rounded-lg border border-slate-700/60 font-mono text-[11px] text-emerald-400 break-all select-all">
              {verifiedDoc.documentHash || 'HASH-NOT-FOUND'}
            </div>
            <p className="text-[10px] text-slate-400">
              This hexadecimal hash is deterministically computed from the student identity, program curriculum, credit weights, and registrar approval parameters.
            </p>
          </div>

          {/* Legal Certification Footer */}
          <div className="border-t border-slate-100 pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-[#002244] shrink-0" />
              <div>
                <p className="font-bold text-slate-800">OL-BRIGHT International College — Office of the Registrar</p>
                <p className="text-[11px]">Accredited by Higher Education Relevance and Quality Agency (HERQA), Ethiopia</p>
              </div>
            </div>
            <div className="text-[10px] text-slate-400 font-mono">
              Timestamp: {new Date().toISOString()}
            </div>
          </div>
        </div>
      )}

      {/* Verified Student Result (Fallback when searching by Student ID) */}
      {verifiedStudent && !verifiedDoc && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-lg space-y-6 p-6 sm:p-8 animate-fade-in relative">
          
          {/* Status Watermark Badge */}
          <div className="absolute right-6 top-6 hidden sm:flex flex-col items-center justify-center p-3 rounded-full border-2 border-emerald-500/20 text-emerald-600/30 font-black tracking-widest uppercase text-[10px] transform rotate-12 select-none pointer-events-none">
            <CheckCircle2 className="h-8 w-8 mb-0.5" />
            <span>VERIFIED STUDENT</span>
          </div>

          <div className="border-b border-slate-100 pb-5 flex flex-col sm:flex-row justify-between gap-4">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1 text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full text-xs font-bold">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                <span>Authentic OL-BRIGHT Student Record</span>
              </span>
              <h4 className="text-2xl font-extrabold text-[#002244] font-serif uppercase tracking-tight">
                {verifiedStudent.fullName}
              </h4>
              <p className="text-xs text-slate-500 font-mono">
                Student ID: <strong className="text-[#002244] font-extrabold">{verifiedStudent.studentId}</strong> • Application Ref: {verifiedStudent.applicationNumber}
              </p>
            </div>

            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 rounded-xl hover:bg-slate-50 transition text-xs font-bold text-slate-700 self-start sm:self-auto shadow-sm"
            >
              <Printer className="h-4 w-4 text-slate-500" />
              Print Verification
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Student Photo Frame */}
            <div className="flex flex-col items-center justify-center bg-slate-50 border border-slate-200 p-4 rounded-2xl">
              <div className="w-32 h-40 bg-white border-2 border-[#C59B27] rounded-xl overflow-hidden shadow-md flex items-center justify-center mb-3">
                {verifiedStudent.photoUrl ? (
                  <img src={verifiedStudent.photoUrl} alt={verifiedStudent.fullName} className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center p-3 text-slate-400">
                    <User className="h-12 w-12 mx-auto text-[#C59B27] opacity-60" />
                    <span className="text-[10px] uppercase font-bold block mt-1">Photo On File</span>
                  </div>
                )}
              </div>
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">{verifiedStudent.shift} Shift</span>
              <span className="text-[10px] text-slate-400">Valid Until: {verifiedStudent.validUntil}</span>
            </div>

            {/* Academic Meta Grid */}
            <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
                <span className="text-slate-400 block uppercase font-bold text-[9px] tracking-wider">Program Major</span>
                <span className="font-extrabold text-sm text-[#002244] mt-0.5 block">{renderText(verifiedStudent.programName)}</span>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
                <span className="text-slate-400 block uppercase font-bold text-[9px] tracking-wider">Study Level</span>
                <span className="font-extrabold text-sm text-slate-800 mt-0.5 block uppercase">{renderText(verifiedStudent.studyLevel)}</span>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
                <span className="text-slate-400 block uppercase font-bold text-[9px] tracking-wider">Campus Branch</span>
                <span className="font-extrabold text-sm text-slate-800 mt-0.5 block uppercase">{renderText(verifiedStudent.campusName)}</span>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
                <span className="text-slate-400 block uppercase font-bold text-[9px] tracking-wider">Academic Status</span>
                <span className={`inline-block mt-1 px-2.5 py-0.5 rounded text-xs font-extrabold uppercase ${
                  verifiedStudent.status === 'VALID' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-rose-100 text-rose-800 border border-rose-300'
                }`}>
                  {renderText(verifiedStudent.status)}
                </span>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
                <span className="text-slate-400 block uppercase font-bold text-[9px] tracking-wider">Enrolment Year</span>
                <span className="font-extrabold text-sm text-slate-800 mt-0.5 block">{renderText(verifiedStudent.academicYear)}</span>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
                <span className="text-slate-400 block uppercase font-bold text-[9px] tracking-wider">Issued By</span>
                <span className="font-extrabold text-xs text-slate-800 mt-0.5 block">{renderText(verifiedStudent.collegeName, 'OL-BRIGHT INTERNATIONAL COLLEGE')}</span>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 flex items-center gap-3 text-xs text-slate-500">
            <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0" />
            <p>
              This is an official verification report pulled live from OL-BRIGHT International College central student database. Information matches master records exactly.
            </p>
          </div>
        </div>
      )}

    </div>
  );
};
