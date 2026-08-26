import React, { useState, useEffect } from 'react';
import { 
  Award, 
  BookOpen, 
  Calculator, 
  CheckCircle2, 
  AlertTriangle, 
  Printer, 
  ShieldCheck, 
  FileText, 
  Search, 
  Download, 
  GraduationCap,
  Calendar,
  Layers,
  ChevronRight,
  TrendingUp,
  Clock,
  ExternalLink,
  Megaphone,
  QrCode,
  X,
  User,
  Building2,
  FileCheck,
  History,
  Sparkles,
  Info,
  Fingerprint,
  Plus,
  Send
} from 'lucide-react';
import { CollegeLogo } from './CollegeLogo';
import { safeFetchJson, renderText } from '../lib/api';

interface SISModuleProps {
  studentId?: string;
  phone?: string;
}

export const SISModule: React.FC<SISModuleProps> = ({ studentId, phone }) => {
  // Navigation tabs within My Academic Record
  const [activeSubTab, setActiveSubTab] = useState<
    'CURRENT_SEMESTER' | 'SEMESTER_RESULTS' | 'ACADEMIC_HISTORY' | 'COURSES' | 'DOCUMENTS' | 'ANNOUNCEMENTS' | 'GPA_CALCULATOR' | 'PROGRESSION_GRADUATION'
  >('CURRENT_SEMESTER');
  
  // Real database states
  const [studentProfile, setStudentProfile] = useState<any | null>(null);
  const [programInfo, setProgramInfo] = useState<any | null>(null);
  const [campusInfo, setCampusInfo] = useState<any | null>(null);
  const [calculationType, setCalculationType] = useState<'DEGREE_CREDIT_BASED' | 'TVET_TIME_BASED'>('DEGREE_CREDIT_BASED');
  const [degreeResults, setDegreeResults] = useState<any[]>([]);
  const [tvetResults, setTvetResults] = useState<any[]>([]);
  const [semesterRecords, setSemesterRecords] = useState<any[]>([]);
  const [cumulativeRecord, setCumulativeRecord] = useState<any | null>(null);
  const [academicDocuments, setAcademicDocuments] = useState<any[]>([]);
  const [documentRequests, setDocumentRequests] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [progressData, setProgressData] = useState<any | null>(null);

  // Document Request Modal State
  const [showRequestDocModal, setShowRequestDocModal] = useState(false);
  const [requestDocForm, setRequestDocForm] = useState({
    documentType: 'GRADUATION_CERTIFICATE',
    purpose: ''
  });
  const [requestingDoc, setRequestingDoc] = useState(false);
  const [docRequestSuccess, setDocRequestSuccess] = useState<string | null>(null);
  
  // Interactive Filter States for Semester Results
  const [selectedAcademicYear, setSelectedAcademicYear] = useState<string>('ALL');
  const [selectedSemester, setSelectedSemester] = useState<string>('ALL');
  
  // Document Viewer Modal State
  const [selectedDocForPreview, setSelectedDocForPreview] = useState<any | null>(null);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Admin Fallback Viewer states (if accessed standalone)
  const [searchQuery, setSearchQuery] = useState('');
  const [allStudents, setAllStudents] = useState<any[]>([]);
  const [selectedAdminStudentId, setSelectedAdminStudentId] = useState<string>('');

  // GPA Simulator state
  const [calcCourses, setCalcCourses] = useState<{ id: string; title: string; credit: number; gradePoint: number }[]>([
    { id: '1', title: 'Database Systems', credit: 3, gradePoint: 4.0 },
    { id: '2', title: 'Software Engineering', credit: 4, gradePoint: 3.75 },
    { id: '3', title: 'Computer Networks', credit: 3, gradePoint: 3.5 },
  ]);

  // Load student records
  useEffect(() => {
    if (studentId && phone) {
      void fetchStudentRecord(studentId, phone);
    } else {
      void fetchAllStudentsForAdminSelector();
    }
  }, [studentId, phone]);

  const fetchAllStudentsForAdminSelector = async () => {
    setLoading(true);
    try {
      const resp = await safeFetchJson('/api/admin/students');
      const list = Array.isArray(resp) ? resp : resp.students ?? [];
      setAllStudents(list);
      if (list.length > 0) {
        setSelectedAdminStudentId(list[0].id);
        void fetchStudentRecord(list[0].id, list[0].phone);
      }
    } catch (err: any) {
      setErrorMsg('Failed to load student list: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudentRecord = async (sId: string, phoneNum: string) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const cleanPhone = encodeURIComponent(String(phoneNum).trim());
      const cleanId = encodeURIComponent(String(sId).trim());
      const resp = await safeFetchJson(`/api/student/academic-record?studentId=${cleanId}&phone=${cleanPhone}`);
      
      setStudentProfile(resp.student);
      setProgramInfo(resp.program || null);
      setCampusInfo(resp.campus || null);
      setCalculationType(resp.calculationType || (resp.student?.studyLevel === 'DIPLOMA' ? 'TVET_TIME_BASED' : 'DEGREE_CREDIT_BASED'));
      setDegreeResults(resp.degreeResults || []);
      setTvetResults(resp.tvetResults || []);
      setSemesterRecords(resp.semesterRecords || []);
      setCumulativeRecord(resp.cumulative || null);
      setAcademicDocuments(resp.documents || []);
      setAnnouncements(resp.announcements || []);

      // Fetch Phase 4E Academic Progression & Clearance Data
      try {
        const progResp = await safeFetchJson(`/api/student/academic-progress?studentId=${cleanId}&phone=${cleanPhone}`);
        if (progResp && progResp.ok) {
          setProgressData(progResp);
        }
      } catch (pErr) {
        console.error('Failed to fetch academic progression details:', pErr);
      }

      // Fetch Phase 4F Student Document Requests
      try {
        const reqResp = await safeFetchJson(`/api/student/document-requests?studentId=${cleanId}&phone=${cleanPhone}`);
        if (reqResp && reqResp.requests) {
          setDocumentRequests(reqResp.requests);
        }
      } catch (rErr) {
        console.error('Failed to fetch student document requests:', rErr);
      }

      // Auto set default filters if records exist
      if (resp.semesterRecords && resp.semesterRecords.length > 0) {
        const latest = resp.semesterRecords[resp.semesterRecords.length - 1];
        setSelectedAcademicYear(latest.academicYear || 'ALL');
        setSelectedSemester(latest.semester || 'ALL');
      }
    } catch (err: any) {
      setErrorMsg('Could not fetch academic ledger: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Calculations for current semester / overall
  const isTVET = calculationType === 'TVET_TIME_BASED' || studentProfile?.studyLevel === 'DIPLOMA';

  // Extract unique academic years & semesters for filter
  const allYears = Array.from(new Set([
    ...degreeResults.map(r => r.academicYear),
    ...tvetResults.map(r => r.academicYear),
    ...semesterRecords.map(s => s.academicYear)
  ].filter(Boolean)));

  const allSemesters = Array.from(new Set([
    ...degreeResults.map(r => r.semester),
    ...tvetResults.map(r => r.semesterOrPeriod || r.semester),
    ...semesterRecords.map(s => s.semester)
  ].filter(Boolean)));

  // Filtered results for "Semester Results" view
  const filteredDegreeResults = degreeResults.filter(r => {
    const yearMatch = selectedAcademicYear === 'ALL' || r.academicYear === selectedAcademicYear;
    const semMatch = selectedSemester === 'ALL' || r.semester === selectedSemester;
    return yearMatch && semMatch;
  });

  const filteredTvetResults = tvetResults.filter(r => {
    const yearMatch = selectedAcademicYear === 'ALL' || r.academicYear === selectedAcademicYear;
    const semMatch = selectedSemester === 'ALL' || (r.semesterOrPeriod === selectedSemester || r.semester === selectedSemester);
    return yearMatch && semMatch;
  });

  // Calculate SGPA for current filtered view (Degree)
  const filteredCredits = filteredDegreeResults.reduce((acc, r) => acc + (Number(r.creditHours) || 0), 0);
  const filteredWeightedPoints = filteredDegreeResults.reduce((acc, r) => acc + (Number(r.weightedGradePoint) || (Number(r.gradePoint || 0) * Number(r.creditHours || 0))), 0);
  const currentViewSGPA = filteredCredits > 0 ? (filteredWeightedPoints / filteredCredits).toFixed(2) : '0.00';

  // TVET Hours calculation for filtered view
  const filteredTvetTotalHours = filteredTvetResults.reduce((acc, r) => acc + (Number(r.totalHours) || 60), 0);
  const filteredTvetCompetentCount = filteredTvetResults.filter(r => r.resultStatus === 'COMPETENT' || r.resultStatus === 'PASS').length;
  const filteredTvetCompetencyRate = filteredTvetResults.length > 0 ? Math.round((filteredTvetCompetentCount / filteredTvetResults.length) * 100) : 0;

  // Cumulative stats from server or fallback computed
  const totalApprovedDegreeCredits = degreeResults.reduce((acc, r) => acc + (Number(r.creditHours) || 0), 0);
  const totalApprovedDegreePoints = degreeResults.reduce((acc, r) => acc + (Number(r.weightedGradePoint) || (Number(r.gradePoint || 0) * Number(r.creditHours || 0))), 0);
  const computedCGPA = cumulativeRecord?.cgpa !== undefined 
    ? Number(cumulativeRecord.cgpa).toFixed(2)
    : (totalApprovedDegreeCredits > 0 ? (totalApprovedDegreePoints / totalApprovedDegreeCredits).toFixed(2) : '0.00');

  const totalTvetHours = tvetResults.reduce((acc, r) => acc + (Number(r.totalHours) || 60), 0);
  const totalTvetCompetent = tvetResults.filter(r => r.resultStatus === 'COMPETENT' || r.resultStatus === 'PASS').length;
  const overallTvetCompetencyRate = tvetResults.length > 0 ? Math.round((totalTvetCompetent / tvetResults.length) * 100) : 0;

  // Academic Standing determination
  const getAcademicStatusBadge = (cgpaNum: number, isTvet: boolean) => {
    if (isTvet) {
      if (tvetResults.length === 0) return { label: 'ENROLLED', color: 'bg-slate-700 text-slate-200 border-slate-600' };
      return overallTvetCompetencyRate >= 50 
        ? { label: 'COMPETENT & COMPLIANT', color: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' }
        : { label: 'TRAINING IN PROGRESS', color: 'bg-amber-500/15 text-amber-300 border-amber-500/30' };
    }
    if (degreeResults.length === 0) return { label: 'ENROLLED', color: 'bg-slate-700 text-slate-200 border-slate-600' };
    if (cgpaNum >= 3.50) return { label: 'DISTINCTION (VERY GREAT)', color: 'bg-amber-500/20 text-[#C59B27] border-[#C59B27]/40' };
    if (cgpaNum >= 3.00) return { label: 'GREAT DISTINCTION', color: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' };
    if (cgpaNum >= 2.00) return { label: 'GOOD STANDING (SATISFACTORY)', color: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' };
    return { label: 'ACADEMIC WARNING / PROBATION', color: 'bg-rose-500/20 text-rose-400 border-rose-500/40' };
  };

  const standingBadge = getAcademicStatusBadge(Number(computedCGPA), isTVET);

  // Group Chronological Academic History
  const historySemesters = Array.from(new Set(
    semesterRecords.map(s => `${s.academicYear}___${s.semester}`)
  ));

  // Document Request Submission Handler
  const handleCreateDocumentRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentProfile) return;

    setRequestingDoc(true);
    setErrorMsg(null);
    setDocRequestSuccess(null);
    try {
      const res = await safeFetchJson('/api/student/document-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: studentProfile.id,
          phone: studentProfile.phone,
          documentType: requestDocForm.documentType,
          purpose: requestDocForm.purpose
        })
      });

      if (res && res.ok) {
        setDocRequestSuccess('Document request submitted successfully to the Registrar Office.');
        setShowRequestDocModal(false);
        setRequestDocForm({
          documentType: 'GRADUATION_CERTIFICATE',
          purpose: ''
        });
        // Refetch requests
        const reqResp = await safeFetchJson(`/api/student/document-requests?studentId=${studentProfile.id}&phone=${studentProfile.phone}`);
        if (reqResp && reqResp.requests) {
          setDocumentRequests(reqResp.requests);
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to submit document request.');
    } finally {
      setRequestingDoc(false);
    }
  };

  // Simulator handlers
  const addCalcCourse = () => {
    setCalcCourses([
      ...calcCourses,
      { id: Date.now().toString(), title: `Custom Course ${calcCourses.length + 1}`, credit: 3, gradePoint: 3.0 }
    ]);
  };

  const removeCalcCourse = (id: string) => {
    setCalcCourses(calcCourses.filter(c => c.id !== id));
  };

  const simulatedTotalCredits = calcCourses.reduce((acc, c) => acc + Number(c.credit), 0);
  const simulatedTotalGradePoints = calcCourses.reduce((acc, c) => acc + (Number(c.credit) * Number(c.gradePoint)), 0);
  const simulatedGPA = simulatedTotalCredits > 0 ? (simulatedTotalGradePoints / simulatedTotalCredits).toFixed(2) : '0.00';

  const filteredStudents = allStudents.filter(s => 
    s.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (s.studentId && s.studentId.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-6 text-slate-100 font-sans" id="my-academic-record-module">
      
      {/* 1. TOP HEADER BANNER (OL-BRIGHT Brand Navy & Gold) */}
      <div className="p-6 bg-gradient-to-r from-[#002244] via-[#082e54] to-[#002244] border border-[#C59B27]/30 rounded-2xl shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-[#C59B27]/15 border border-[#C59B27]/30 rounded-2xl shadow-inner flex items-center justify-center shrink-0">
            <GraduationCap className="w-8 h-8 text-[#C59B27]" />
          </div>
          <div>
            <div className="flex items-center space-x-2 flex-wrap gap-y-1">
              <h2 className="text-xl md:text-2xl font-black text-white tracking-tight">MY ACADEMIC RECORD</h2>
              <span className="px-2.5 py-0.5 bg-[#C59B27] text-slate-950 text-[10px] font-black rounded-full uppercase tracking-wider">
                {isTVET ? 'TVET OCCUPATIONAL LEDGER' : 'OFFICIAL DEGREE SIS'}
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              Official verified registrar grades, semester performance metrics, frozen grade reports, and curriculum records.
            </p>
          </div>
        </div>

        {/* Top Summary Badges */}
        <div className="flex items-center space-x-2 self-start md:self-auto flex-wrap gap-2">
          {!isTVET ? (
            <>
              <div className="bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800 text-center">
                <span className="text-[9px] text-slate-400 uppercase font-bold block">CGPA</span>
                <span className="text-sm font-black font-mono text-[#C59B27]">{computedCGPA} / 4.00</span>
              </div>
              <div className="bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800 text-center">
                <span className="text-[9px] text-slate-400 uppercase font-bold block">Total Credits</span>
                <span className="text-sm font-black font-mono text-white">{totalApprovedDegreeCredits} Cr.</span>
              </div>
            </>
          ) : (
            <>
              <div className="bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800 text-center">
                <span className="text-[9px] text-slate-400 uppercase font-bold block">Competency</span>
                <span className="text-sm font-black font-mono text-emerald-400">{overallTvetCompetencyRate}% ({totalTvetCompetent}/{tvetResults.length})</span>
              </div>
              <div className="bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800 text-center">
                <span className="text-[9px] text-slate-400 uppercase font-bold block">Training Hours</span>
                <span className="text-sm font-black font-mono text-white">{totalTvetHours} Hrs</span>
              </div>
            </>
          )}

          <div className={`px-3 py-1.5 rounded-xl border text-center text-xs font-bold ${standingBadge.color}`}>
            <span className="text-[9px] opacity-75 uppercase font-bold block">Academic Standing</span>
            <span>{standingBadge.label}</span>
          </div>
        </div>
      </div>

      {/* 2. SUB-SECTION NAVIGATION TABS (Strictly mapped to R9 requirements) */}
      <div className="flex items-center space-x-1.5 overflow-x-auto pb-2 border-b border-slate-800 scrollbar-thin">
        
        <button
          onClick={() => setActiveSubTab('CURRENT_SEMESTER')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center space-x-2 ${
            activeSubTab === 'CURRENT_SEMESTER'
              ? 'bg-[#C59B27] text-slate-950 font-black shadow-lg shadow-[#C59B27]/20'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          <span>1. Current Semester</span>
        </button>

        <button
          onClick={() => setActiveSubTab('SEMESTER_RESULTS')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center space-x-2 ${
            activeSubTab === 'SEMESTER_RESULTS'
              ? 'bg-[#C59B27] text-slate-950 font-black shadow-lg shadow-[#C59B27]/20'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          <span>2. Semester Results</span>
        </button>

        <button
          onClick={() => setActiveSubTab('ACADEMIC_HISTORY')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center space-x-2 ${
            activeSubTab === 'ACADEMIC_HISTORY'
              ? 'bg-[#C59B27] text-slate-950 font-black shadow-lg shadow-[#C59B27]/20'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>3. Academic History</span>
        </button>

        <button
          onClick={() => setActiveSubTab('COURSES')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center space-x-2 ${
            activeSubTab === 'COURSES'
              ? 'bg-[#C59B27] text-slate-950 font-black shadow-lg shadow-[#C59B27]/20'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>4. Enrolled Courses</span>
        </button>

        <button
          onClick={() => setActiveSubTab('DOCUMENTS')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center space-x-2 ${
            activeSubTab === 'DOCUMENTS'
              ? 'bg-[#C59B27] text-slate-950 font-black shadow-lg shadow-[#C59B27]/20'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
          }`}
        >
          <FileCheck className="w-3.5 h-3.5" />
          <span>5. Academic Documents ({academicDocuments.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('ANNOUNCEMENTS')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center space-x-2 ${
            activeSubTab === 'ANNOUNCEMENTS'
              ? 'bg-[#C59B27] text-slate-950 font-black shadow-lg shadow-[#C59B27]/20'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
          }`}
        >
          <Megaphone className="w-3.5 h-3.5 text-amber-400" />
          <span>6. Announcements ({announcements.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('GPA_CALCULATOR')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center space-x-2 ${
            activeSubTab === 'GPA_CALCULATOR'
              ? 'bg-[#C59B27] text-slate-950 font-black shadow-lg shadow-[#C59B27]/20'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
          }`}
        >
          <Calculator className="w-3.5 h-3.5" />
          <span>7. GPA Simulator</span>
        </button>

        <button
          onClick={() => setActiveSubTab('PROGRESSION_GRADUATION')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center space-x-2 ${
            activeSubTab === 'PROGRESSION_GRADUATION'
              ? 'bg-[#C59B27] text-slate-950 font-black shadow-lg shadow-[#C59B27]/20'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5 text-amber-400" />
          <span>8. Progression &amp; Graduation</span>
        </button>

      </div>

      {errorMsg && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {loading && (
        <div className="p-12 text-center bg-slate-900/50 rounded-2xl border border-slate-800">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-[#C59B27] border-t-transparent mx-auto mb-3" />
          <p className="text-xs text-slate-400 font-bold tracking-wide uppercase">Connecting to Official Registrar Academic Ledger...</p>
        </div>
      )}

      {/* Admin Student Selector (shown only if accessed outside student portal) */}
      {!studentId && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center space-x-3">
            <User className="w-4 h-4 text-[#C59B27]" />
            <span className="text-xs font-bold text-white uppercase">Registrar Admin Profile Selector:</span>
          </div>
          <div className="flex items-center space-x-2 flex-1 max-w-md">
            <select
              value={selectedAdminStudentId}
              onChange={(e) => {
                const s = allStudents.find(st => st.id === e.target.value);
                if (s) {
                  setSelectedAdminStudentId(s.id);
                  void fetchStudentRecord(s.id, s.phone);
                }
              }}
              className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl px-3 py-1.5 text-xs focus:border-[#C59B27] outline-none"
            >
              {allStudents.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.fullName} — {st.studentId || st.applicationNumber} ({st.studyLevel})
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* 3. SUB-SECTION 1: CURRENT SEMESTER */}
      {activeSubTab === 'CURRENT_SEMESTER' && !loading && (
        <div className="space-y-6">
          
          {/* Student Profile Quick Banner */}
          {studentProfile && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Student Name</span>
                <span className="font-bold text-white text-sm">{studentProfile.fullName}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Student ID / Application</span>
                <span className="font-mono font-bold text-[#C59B27] text-sm">{studentProfile.studentId || studentProfile.applicationNumber}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Program &amp; Department</span>
                <span className="font-bold text-slate-200">{renderText(programInfo?.name || studentProfile.programId, 'Academic Program')}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Campus &amp; Stream</span>
                <span className="font-bold text-slate-200">{renderText(campusInfo?.name || studentProfile.campusId, 'Dire Dawa Campus')} ({studentProfile.studyLevel})</span>
              </div>
            </div>
          )}

          {/* Current Academic Standing & Highlights Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {!isTVET ? (
              <>
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-1 shadow-lg">
                  <div className="flex justify-between items-center text-slate-400">
                    <span className="text-[10px] font-bold uppercase tracking-wider">Current SGPA</span>
                    <TrendingUp className="w-4 h-4 text-[#C59B27]" />
                  </div>
                  <div className="text-2xl font-black font-mono text-[#C59B27]">
                    {currentViewSGPA} <span className="text-xs text-slate-500 font-sans font-normal">/ 4.00</span>
                  </div>
                  <p className="text-[10px] text-slate-400">Active semester grade point average</p>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-1 shadow-lg">
                  <div className="flex justify-between items-center text-slate-400">
                    <span className="text-[10px] font-bold uppercase tracking-wider">Cumulative CGPA</span>
                    <Award className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-2xl font-black font-mono text-emerald-400">
                    {computedCGPA} <span className="text-xs text-slate-500 font-sans font-normal">/ 4.00</span>
                  </div>
                  <p className="text-[10px] text-slate-400">Official weighted cumulative index</p>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-1 shadow-lg">
                  <div className="flex justify-between items-center text-slate-400">
                    <span className="text-[10px] font-bold uppercase tracking-wider">Total Credits Earned</span>
                    <BookOpen className="w-4 h-4 text-sky-400" />
                  </div>
                  <div className="text-2xl font-black font-mono text-white">
                    {totalApprovedDegreeCredits} <span className="text-xs text-slate-500 font-sans font-normal">Credit Hours</span>
                  </div>
                  <p className="text-[10px] text-slate-400">Total approved curriculum credits</p>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-1 shadow-lg">
                  <div className="flex justify-between items-center text-slate-400">
                    <span className="text-[10px] font-bold uppercase tracking-wider">Academic Standing</span>
                    <ShieldCheck className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="text-sm font-black font-mono uppercase text-white mt-1">
                    {standingBadge.label}
                  </div>
                  <p className="text-[10px] text-slate-400">Status determined by Registrar policy</p>
                </div>
              </>
            ) : (
              <>
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-1 shadow-lg">
                  <div className="flex justify-between items-center text-slate-400">
                    <span className="text-[10px] font-bold uppercase tracking-wider">Competency Rate</span>
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-2xl font-black font-mono text-emerald-400">
                    {overallTvetCompetencyRate}%
                  </div>
                  <p className="text-[10px] text-slate-400">{totalTvetCompetent} of {tvetResults.length} modules assessed competent</p>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-1 shadow-lg">
                  <div className="flex justify-between items-center text-slate-400">
                    <span className="text-[10px] font-bold uppercase tracking-wider">Occupational Hours</span>
                    <Clock className="w-4 h-4 text-[#C59B27]" />
                  </div>
                  <div className="text-2xl font-black font-mono text-white">
                    {totalTvetHours} <span className="text-xs text-slate-500 font-sans font-normal">Hours</span>
                  </div>
                  <p className="text-[10px] text-slate-400">Theory, Practical &amp; OJT combined</p>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-1 shadow-lg">
                  <div className="flex justify-between items-center text-slate-400">
                    <span className="text-[10px] font-bold uppercase tracking-wider">Pass / Fail Status</span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-xl font-black font-mono text-emerald-400 uppercase">
                    {overallTvetCompetencyRate >= 50 ? 'PASS / QUALIFIED' : 'PENDING EVALUATION'}
                  </div>
                  <p className="text-[10px] text-slate-400">National TVET qualification benchmark</p>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-1 shadow-lg">
                  <div className="flex justify-between items-center text-slate-400">
                    <span className="text-[10px] font-bold uppercase tracking-wider">TVET Standing</span>
                    <ShieldCheck className="w-4 h-4 text-[#C59B27]" />
                  </div>
                  <div className="text-sm font-black font-mono uppercase text-white mt-1">
                    {standingBadge.label}
                  </div>
                  <p className="text-[10px] text-slate-400">Compliant with occupational standards</p>
                </div>
              </>
            )}

          </div>

          {/* Current Semester Courses / Modules Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                  <Award className="w-4 h-4 text-[#C59B27]" />
                  <span>Approved Semester Results &amp; Continuous Assessment</span>
                </h3>
                <p className="text-xs text-slate-400">
                  {isTVET ? 'National Occupational Standard modules with verified competency evaluation.' : 'Courses verified and signed off by the College Registrar.'}
                </p>
              </div>
              <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold rounded-lg self-start sm:self-auto">
                ✓ Approved &amp; Officially Published
              </span>
            </div>

            {!isTVET ? (
              /* DEGREE CURRENT SEMESTER TABLE */
              <div className="overflow-x-auto border border-slate-800 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-400 font-bold border-b border-slate-800 uppercase text-[10px]">
                    <tr>
                      <th className="p-3">Course Code</th>
                      <th className="p-3">Course Title</th>
                      <th className="p-3 text-center">Credit Hours</th>
                      <th className="p-3 text-center">Raw Mark</th>
                      <th className="p-3 text-center">Letter Grade</th>
                      <th className="p-3 text-center">Grade Point</th>
                      <th className="p-3 text-center">Weighted Point</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-slate-200">
                    {degreeResults.map((c, i) => (
                      <tr key={c.id || i} className="hover:bg-slate-850/50 transition">
                        <td className="p-3 font-mono font-bold text-[#C59B27]">{c.courseCode}</td>
                        <td className="p-3 font-medium text-white">{c.courseName}</td>
                        <td className="p-3 text-center font-bold">{c.creditHours}</td>
                        <td className="p-3 text-center font-semibold text-slate-300">{c.mark}%</td>
                        <td className="p-3 text-center">
                          <span className={`px-2.5 py-0.5 rounded text-[11px] font-black ${
                            c.letterGrade?.startsWith('A')
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : c.letterGrade?.startsWith('B')
                              ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                              : c.letterGrade?.startsWith('C')
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          }`}>
                            {c.letterGrade}
                          </span>
                        </td>
                        <td className="p-3 text-center font-mono font-bold">{Number(c.gradePoint).toFixed(2)}</td>
                        <td className="p-3 text-center font-mono font-bold text-[#C59B27]">{Number(c.weightedGradePoint || (c.gradePoint * c.creditHours)).toFixed(2)}</td>
                      </tr>
                    ))}
                    {degreeResults.length === 0 && (
                      <tr>
                        <td colSpan={7} className="text-center py-8 text-slate-500 text-xs">
                          No approved course grades currently published for this student.
                        </td>
                      </tr>
                    )}
                  </tbody>
                  {degreeResults.length > 0 && (
                    <tfoot className="bg-slate-950 font-bold border-t border-slate-800 text-white text-xs">
                      <tr>
                        <td colSpan={2} className="p-3 text-right uppercase text-[10px] text-slate-400">Total / Calculated Semester Outcomes:</td>
                        <td className="p-3 text-center text-[#C59B27] font-mono font-bold">{filteredCredits} Cr.</td>
                        <td className="p-3 text-center text-slate-400">—</td>
                        <td className="p-3 text-center text-slate-400">—</td>
                        <td className="p-3 text-center text-slate-400">—</td>
                        <td className="p-3 text-center text-[#C59B27] font-mono font-bold">{Number(filteredWeightedPoints).toFixed(2)}</td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            ) : (
              /* TVET CURRENT LEVEL MODULES TABLE */
              <div className="overflow-x-auto border border-slate-800 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-400 font-bold border-b border-slate-800 uppercase text-[10px]">
                    <tr>
                      <th className="p-3">Module Code</th>
                      <th className="p-3">Occupational Module Title</th>
                      <th className="p-3 text-center">Theory Hrs</th>
                      <th className="p-3 text-center">Practical Hrs</th>
                      <th className="p-3 text-center">OJT Hrs</th>
                      <th className="p-3 text-center">Total Training Hrs</th>
                      <th className="p-3 text-center">Assessment Score</th>
                      <th className="p-3 text-center">Competency Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-slate-200">
                    {tvetResults.map((m, i) => {
                      const isComp = m.resultStatus === 'COMPETENT' || m.resultStatus === 'PASS';
                      return (
                        <tr key={m.id || i} className="hover:bg-slate-850/50 transition">
                          <td className="p-3 font-mono font-bold text-[#C59B27]">{m.moduleCode}</td>
                          <td className="p-3 font-medium text-white">{m.moduleName}</td>
                          <td className="p-3 text-center text-slate-300 font-mono">{m.theoryHours || 20}</td>
                          <td className="p-3 text-center text-slate-300 font-mono">{m.practicalHours || 30}</td>
                          <td className="p-3 text-center text-slate-300 font-mono">{m.ojtHours || 10}</td>
                          <td className="p-3 text-center font-bold text-white font-mono">{m.totalHours || 60} Hrs</td>
                          <td className="p-3 text-center font-bold text-slate-200 font-mono">{m.competencyScore}%</td>
                          <td className="p-3 text-center">
                            <span className={`px-2.5 py-1 rounded text-[10px] font-black inline-flex items-center space-x-1 ${
                              isComp
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            }`}>
                              {isComp ? <CheckCircle2 className="w-3 h-3 text-emerald-400" /> : <AlertTriangle className="w-3 h-3 text-rose-400" />}
                              <span>{isComp ? 'COMPETENT' : 'NOT YET COMPETENT'}</span>
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                    {tvetResults.length === 0 && (
                      <tr>
                        <td colSpan={8} className="text-center py-8 text-slate-500 text-xs">
                          No TVET occupational module results published for this trainee yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                  {tvetResults.length > 0 && (
                    <tfoot className="bg-slate-950 font-bold border-t border-slate-800 text-white text-xs">
                      <tr>
                        <td colSpan={5} className="p-3 text-right uppercase text-[10px] text-slate-400">Total Occupational Training Hours:</td>
                        <td className="p-3 text-center text-[#C59B27] font-mono font-bold">{filteredTvetTotalHours} Hrs</td>
                        <td className="p-3 text-center text-emerald-400 font-mono">{filteredTvetCompetencyRate}% Competency</td>
                        <td className="p-3 text-center text-emerald-400 text-[10px] uppercase font-mono">
                          {filteredTvetCompetentCount} of {filteredTvetResults.length} Competent
                        </td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            )}

          </div>

        </div>
      )}

      {/* 4. SUB-SECTION 2: SEMESTER RESULTS (With Academic Year -> Semester Filter) */}
      {activeSubTab === 'SEMESTER_RESULTS' && !loading && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <TrendingUp className="w-4 h-4 text-[#C59B27]" />
                <span>Semester Results Query &amp; Calculation Breakdown</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Select an Academic Year and Semester to view the official course grade matrix, credits, and GPA points.
              </p>
            </div>

            {/* Filter Dropdowns */}
            <div className="flex items-center space-x-2 flex-wrap gap-2">
              <div>
                <label className="text-[9px] text-slate-400 font-bold uppercase block mb-1">Academic Year</label>
                <select
                  value={selectedAcademicYear}
                  onChange={(e) => setSelectedAcademicYear(e.target.value)}
                  className="bg-slate-950 border border-slate-700 text-white text-xs font-mono rounded-xl px-3 py-1.5 focus:border-[#C59B27] outline-none"
                >
                  <option value="ALL">All Academic Years</option>
                  {allYears.map(y => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                  {!allYears.includes('2025/2026') && <option value="2025/2026">2025/2026</option>}
                  {!allYears.includes('2026/2027') && <option value="2026/2027">2026/2027</option>}
                </select>
              </div>

              <div>
                <label className="text-[9px] text-slate-400 font-bold uppercase block mb-1">Semester / Period</label>
                <select
                  value={selectedSemester}
                  onChange={(e) => setSelectedSemester(e.target.value)}
                  className="bg-slate-950 border border-slate-700 text-white text-xs font-mono rounded-xl px-3 py-1.5 focus:border-[#C59B27] outline-none"
                >
                  <option value="ALL">All Semesters</option>
                  {allSemesters.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                  {!allSemesters.includes('Semester 1') && <option value="Semester 1">Semester 1</option>}
                  {!allSemesters.includes('Semester 2') && <option value="Semester 2">Semester 2</option>}
                </select>
              </div>
            </div>
          </div>

          {/* DEGREE SEMESTER RESULTS VIEW */}
          {!isTVET ? (
            <div className="space-y-4">
              
              <div className="overflow-x-auto border border-slate-800 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-400 font-bold border-b border-slate-800 uppercase text-[10px]">
                    <tr>
                      <th className="p-3">Course Code</th>
                      <th className="p-3">Course Name</th>
                      <th className="p-3 text-center">Credit Hour</th>
                      <th className="p-3 text-center">Mark</th>
                      <th className="p-3 text-center">Letter Grade</th>
                      <th className="p-3 text-center">Grade Point</th>
                      <th className="p-3 text-center">Weighted Point</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-slate-200">
                    {filteredDegreeResults.map((r, i) => (
                      <tr key={r.id || i} className="hover:bg-slate-850/50">
                        <td className="p-3 font-mono font-bold text-[#C59B27]">{r.courseCode}</td>
                        <td className="p-3 font-medium text-white">{r.courseName}</td>
                        <td className="p-3 text-center font-bold text-slate-100">{r.creditHours}</td>
                        <td className="p-3 text-center font-semibold text-slate-300">{r.mark}%</td>
                        <td className="p-3 text-center">
                          <span className="px-2.5 py-0.5 bg-slate-800 border border-slate-700 text-white rounded font-bold text-xs">
                            {r.letterGrade}
                          </span>
                        </td>
                        <td className="p-3 text-center font-mono font-bold text-slate-200">{Number(r.gradePoint).toFixed(2)}</td>
                        <td className="p-3 text-center font-mono font-bold text-[#C59B27]">{Number(r.weightedGradePoint || (r.gradePoint * r.creditHours)).toFixed(2)}</td>
                      </tr>
                    ))}
                    {filteredDegreeResults.length === 0 && (
                      <tr>
                        <td colSpan={7} className="text-center py-8 text-slate-500 text-xs">
                          No results found matching selected criteria.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Semester Summary Cards as explicitly specified in R9 */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl text-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Semester GPA / SGPA</span>
                  <span className="text-xl font-black font-mono text-[#C59B27]">{currentViewSGPA}</span>
                </div>
                <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl text-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Cumulative GPA / CGPA</span>
                  <span className="text-xl font-black font-mono text-emerald-400">{computedCGPA}</span>
                </div>
                <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl text-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Total Credit Hours</span>
                  <span className="text-xl font-black font-mono text-white">{filteredCredits} Cr.</span>
                </div>
                <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl text-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Academic Status</span>
                  <span className="text-xs font-black font-mono text-white inline-block mt-1">{standingBadge.label}</span>
                </div>
              </div>

            </div>
          ) : (
            /* TVET SEMESTER RESULTS VIEW (NO DEGREE GPA CALCULATION DISPLAYED) */
            <div className="space-y-4">
              
              <div className="overflow-x-auto border border-slate-800 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-400 font-bold border-b border-slate-800 uppercase text-[10px]">
                    <tr>
                      <th className="p-3">Module Code</th>
                      <th className="p-3">Occupational Module Name</th>
                      <th className="p-3 text-center">Theory Hours</th>
                      <th className="p-3 text-center">Practical Hours</th>
                      <th className="p-3 text-center">OJT Hours</th>
                      <th className="p-3 text-center">Total Training Hours</th>
                      <th className="p-3 text-center">Assessment Result</th>
                      <th className="p-3 text-center">Competency Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-slate-200">
                    {filteredTvetResults.map((m, i) => {
                      const isComp = m.resultStatus === 'COMPETENT' || m.resultStatus === 'PASS';
                      return (
                        <tr key={m.id || i} className="hover:bg-slate-850/50">
                          <td className="p-3 font-mono font-bold text-[#C59B27]">{m.moduleCode}</td>
                          <td className="p-3 font-medium text-white">{m.moduleName}</td>
                          <td className="p-3 text-center font-mono">{m.theoryHours || 20}</td>
                          <td className="p-3 text-center font-mono">{m.practicalHours || 30}</td>
                          <td className="p-3 text-center font-mono">{m.ojtHours || 10}</td>
                          <td className="p-3 text-center font-bold text-white font-mono">{m.totalHours || 60}</td>
                          <td className="p-3 text-center font-bold text-slate-300 font-mono">{m.competencyScore}%</td>
                          <td className="p-3 text-center">
                            <span className={`px-2.5 py-1 rounded text-[10px] font-black ${
                              isComp ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            }`}>
                              {isComp ? 'COMPETENT' : 'NOT YET COMPETENT'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                    {filteredTvetResults.length === 0 && (
                      <tr>
                        <td colSpan={8} className="text-center py-8 text-slate-500 text-xs">
                          No TVET modules found for selected period.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* TVET Summary Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl text-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Total Training Hours</span>
                  <span className="text-xl font-black font-mono text-white">{filteredTvetTotalHours} Hrs</span>
                </div>
                <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl text-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Competencies Assessed</span>
                  <span className="text-xl font-black font-mono text-emerald-400">{filteredTvetCompetentCount} / {filteredTvetResults.length}</span>
                </div>
                <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl text-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Completion Rate</span>
                  <span className="text-xl font-black font-mono text-emerald-400">{filteredTvetCompetencyRate}%</span>
                </div>
                <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl text-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Pass / Fail Standing</span>
                  <span className="text-xs font-black font-mono text-white inline-block mt-1">
                    {filteredTvetCompetencyRate >= 50 ? 'PASS (QUALIFIED)' : 'PENDING'}
                  </span>
                </div>
              </div>

            </div>
          )}

        </div>
      )}

      {/* 5. SUB-SECTION 3: ACADEMIC HISTORY (Chronological Progression) */}
      {activeSubTab === 'ACADEMIC_HISTORY' && !loading && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <History className="w-4 h-4 text-[#C59B27]" />
                <span>Chronological Academic Progression &amp; Term History</span>
              </h3>
              <p className="text-xs text-slate-400">
                Official historical ledger showing semester-by-semester course performance, SGPA, cumulative CGPA progression, and academic status.
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
              {semesterRecords.length} Completed Term(s)
            </span>
          </div>

          {semesterRecords.length === 0 ? (
            <div className="p-8 text-center bg-slate-950 rounded-xl border border-slate-800 space-y-2">
              <History className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-xs text-slate-400 font-medium">No archived historical semesters on record yet.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {semesterRecords.map((sem, sIdx) => {
                // Find courses belonging to this semester
                const semCourses = degreeResults.filter(r => r.academicYear === sem.academicYear && r.semester === sem.semester);
                const semModules = tvetResults.filter(r => r.academicYear === sem.academicYear && (r.semesterOrPeriod === sem.semester || r.semester === sem.semester));

                return (
                  <div key={sem.id || sIdx} className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                      <div className="flex items-center space-x-3">
                        <span className="w-7 h-7 bg-[#C59B27] text-slate-950 rounded-full flex items-center justify-center font-black text-xs">
                          {sIdx + 1}
                        </span>
                        <div>
                          <h4 className="font-bold text-white text-sm">{sem.academicYear} • {sem.semester}</h4>
                          <p className="text-[10px] text-slate-400">Approved by Registrar General on {new Date(sem.generatedAt || Date.now()).toLocaleDateString()}</p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        {!isTVET ? (
                          <>
                            <span className="text-xs text-slate-300 font-mono">
                              SGPA: <strong className="text-[#C59B27]">{Number(sem.gpa).toFixed(2)}</strong>
                            </span>
                            <span className="text-xs text-slate-300 font-mono">
                              CGPA: <strong className="text-emerald-400">{Number(sem.cgpa).toFixed(2)}</strong>
                            </span>
                            <span className="text-xs text-slate-300 font-mono">
                              Credits: <strong className="text-white">{sem.totalCredits}</strong>
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="text-xs text-slate-300 font-mono">
                              Completion: <strong className="text-emerald-400">{sem.gpa}%</strong>
                            </span>
                            <span className="text-xs text-slate-300 font-mono">
                              Hours: <strong className="text-white">{sem.totalCredits} Hrs</strong>
                            </span>
                          </>
                        )}
                        <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold rounded uppercase">
                          {sem.academicStatus || 'APPROVED'}
                        </span>
                      </div>
                    </div>

                    {/* Courses in this semester */}
                    {!isTVET && semCourses.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-xs">
                        {semCourses.map((c, ci) => (
                          <div key={ci} className="p-3 bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-between">
                            <div>
                              <span className="font-mono text-[#C59B27] font-bold text-[10px] block">{c.courseCode}</span>
                              <span className="text-slate-200 font-medium truncate block max-w-[150px]">{c.courseName}</span>
                            </div>
                            <div className="text-right">
                              <span className="font-bold text-white font-mono">{c.letterGrade}</span>
                              <span className="text-[10px] text-slate-400 block font-mono">{c.creditHours} Cr.</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {isTVET && semModules.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-xs">
                        {semModules.map((m, mi) => (
                          <div key={mi} className="p-3 bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-between">
                            <div>
                              <span className="font-mono text-[#C59B27] font-bold text-[10px] block">{m.moduleCode}</span>
                              <span className="text-slate-200 font-medium truncate block max-w-[150px]">{m.moduleName}</span>
                            </div>
                            <div className="text-right">
                              <span className={`text-[10px] font-bold ${m.resultStatus === 'COMPETENT' ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {m.resultStatus}
                              </span>
                              <span className="text-[10px] text-slate-400 block font-mono">{m.totalHours || 60} Hrs</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                  </div>
                );
              })}
            </div>
          )}

        </div>
      )}

      {/* 6. SUB-SECTION 4: ENROLLED COURSES / SYLLABUS SLIPS */}
      {activeSubTab === 'COURSES' && !loading && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <BookOpen className="w-4 h-4 text-[#C59B27]" />
                <span>Enrolled Curriculum Syllabus &amp; Course Slips</span>
              </h3>
              <p className="text-xs text-slate-400">All registered curriculum subjects and occupational modules for your program.</p>
            </div>
            <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold rounded-lg uppercase">
              Registration Status: Active
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {!isTVET ? (
              <>
                {degreeResults.map((c, i) => (
                  <div key={i} className="p-4 bg-slate-950 border border-slate-800 hover:border-[#C59B27]/40 rounded-xl space-y-2 transition">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-[#C59B27] font-mono">{c.courseCode}</span>
                      <span className="text-[10px] bg-slate-800 text-slate-300 font-bold px-2 py-0.5 rounded">{c.creditHours} Credit Hours</span>
                    </div>
                    <h4 className="text-sm font-bold text-white">{c.courseName}</h4>
                    <p className="text-[11px] text-slate-400">{renderText(c.department || programInfo?.name, 'College Department')}</p>
                    <div className="flex justify-between items-center text-[10px] text-slate-500 pt-2 border-t border-slate-850">
                      <span>Academic Year: {c.academicYear || '2025/2026'}</span>
                      <span className="text-emerald-400 font-semibold">✓ Officially Recorded</span>
                    </div>
                  </div>
                ))}
                {degreeResults.length === 0 && (
                  <p className="text-xs text-slate-400 text-center py-8 col-span-2">No degree curriculum courses registered yet.</p>
                )}
              </>
            ) : (
              <>
                {tvetResults.map((m, i) => (
                  <div key={i} className="p-4 bg-slate-950 border border-slate-800 hover:border-[#C59B27]/40 rounded-xl space-y-2 transition">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-[#C59B27] font-mono">{m.moduleCode}</span>
                      <span className="text-[10px] bg-slate-800 text-slate-300 font-bold px-2 py-0.5 rounded">{m.totalHours || 60} Total Hours</span>
                    </div>
                    <h4 className="text-sm font-bold text-white">{m.moduleName}</h4>
                    <p className="text-[11px] text-slate-400">TVET Occupational Training • Level {m.yearLevel || 1}</p>
                    <div className="grid grid-cols-3 gap-2 text-[10px] text-slate-400 pt-2 border-t border-slate-850">
                      <span>Theory: {m.theoryHours || 20}h</span>
                      <span>Practical: {m.practicalHours || 30}h</span>
                      <span>OJT: {m.ojtHours || 10}h</span>
                    </div>
                  </div>
                ))}
                {tvetResults.length === 0 && (
                  <p className="text-xs text-slate-400 text-center py-8 col-span-2">No TVET modules registered yet.</p>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* 7. SUB-SECTION 5: ACADEMIC DOCUMENTS */}
      {activeSubTab === 'DOCUMENTS' && !loading && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6 text-left">
          <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-[#C59B27]" />
                <h3 className="text-base font-bold text-white">
                  Official Academic Credentials &amp; Tamper-Evident Ledger
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Official certificates, transcripts, and reports backed by cryptographic SHA-256 integrity checks and instant verification.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setShowRequestDocModal(true)}
                className="px-3.5 py-2 bg-[#C59B27] hover:bg-[#b0881e] text-white text-xs font-bold rounded-xl transition shadow flex items-center gap-1.5"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Request Document</span>
              </button>

              <a
                href="/verify"
                target="_blank"
                rel="noreferrer"
                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl border border-slate-700 transition flex items-center gap-1.5"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#C59B27]" />
                <span>Public Verification</span>
              </a>
            </div>
          </div>

          {docRequestSuccess && (
            <div className="p-4 bg-emerald-950/60 border border-emerald-500/40 rounded-xl text-emerald-300 text-xs flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                <span>{docRequestSuccess}</span>
              </div>
              <button onClick={() => setDocRequestSuccess(null)} className="text-emerald-400 hover:text-emerald-200">
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Student Document Requests Queue */}
          {documentRequests.length > 0 && (
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#C59B27]" />
                  Your Document Requests History ({documentRequests.length})
                </span>
              </div>

              <div className="space-y-2">
                {documentRequests.map((req) => (
                  <div key={req.id} className="p-3 bg-slate-900 border border-slate-800/80 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">{req.documentType?.replace(/_/g, ' ')}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                          req.status === 'ISSUED'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : req.status === 'APPROVED'
                            ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                            : req.status === 'REJECTED'
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}>
                          {req.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Purpose: {req.purpose || 'Institutional copy'} • Requested on {new Date(req.requestedAt).toLocaleDateString()}
                      </p>
                      {req.rejectionReason && (
                        <p className="text-[11px] text-rose-400">Decline reason: {req.rejectionReason}</p>
                      )}
                    </div>
                    {req.status === 'ISSUED' && req.issuedDocumentId && (
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-1 rounded border border-emerald-800 self-start sm:self-auto">
                        Issued Doc: {req.issuedDocumentId}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Academic Documents Grid */}
          {academicDocuments.length === 0 ? (
            <div className="p-8 text-center bg-slate-950 rounded-xl border border-slate-800 space-y-2">
              <FileText className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-xs text-slate-400 font-medium">
                No official academic credentials issued yet. You can submit a request above or await Registrar end-of-term conferral.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {academicDocuments.map((doc, idx) => (
                <div
                  key={doc.id || idx}
                  className="bg-slate-950 border border-slate-800 hover:border-[#C59B27]/50 rounded-2xl p-5 space-y-4 transition flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] font-mono font-bold bg-[#002244] text-[#C59B27] px-2.5 py-1 rounded-lg border border-[#C59B27]/30">
                        {doc.documentType?.replace(/_/g, ' ') || 'SEMESTER_GRADE_REPORT'}
                      </span>
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                        doc.status === 'ACTIVE'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                      }`}>
                        v{doc.version || 1} • {doc.status || 'ACTIVE'}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-white">
                      {doc.documentType === 'GRADUATION_CERTIFICATE'
                        ? 'Official Degree Graduation Certificate'
                        : doc.documentType === 'TRANSCRIPT'
                        ? 'Complete Academic Transcript'
                        : `Official Grade Report — ${doc.academicYear} Sem ${doc.semester}`}
                    </h4>

                    <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300 font-mono pt-1">
                      <div>
                        <span className="text-slate-500 block text-[9px]">Document No:</span>
                        <span className="text-white font-bold">{doc.id}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[9px]">Verification Code:</span>
                        <span className="text-[#C59B27] font-bold">{doc.verificationCode}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[9px]">Approved By:</span>
                        <span className="text-slate-200">{doc.approvedBy || 'Registrar General'}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[9px]">Issued Date:</span>
                        <span className="text-slate-200">{new Date(doc.generatedAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {/* SHA-256 Ledger Fingerprint Badge */}
                    <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg space-y-1">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-slate-400 flex items-center gap-1 font-mono font-bold">
                          <Fingerprint className="h-3 w-3 text-[#C59B27]" />
                          SHA-256 HASH
                        </span>
                        <span className="text-emerald-400 font-bold text-[9px]">✓ Tamper Sealed</span>
                      </div>
                      <div className="font-mono text-[9px] text-slate-400 break-all select-all bg-slate-950 p-1.5 rounded">
                        {doc.documentHash || 'HASH-ACTIVE'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 pt-3 border-t border-slate-850">
                    <button
                      onClick={() => setSelectedDocForPreview(doc)}
                      className="flex-1 py-2 bg-[#002244] hover:bg-[#082e54] text-[#C59B27] border border-[#C59B27]/30 font-bold text-xs rounded-xl transition flex items-center justify-center space-x-1.5"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>View Credential</span>
                    </button>

                    <a
                      href={`/verify?code=${doc.verificationCode}`}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 bg-slate-800 hover:bg-slate-700 text-emerald-400 rounded-xl transition border border-slate-700"
                      title="Public Ledger Verification"
                    >
                      <ShieldCheck className="w-4 h-4" />
                    </a>

                    <button
                      onClick={() => {
                        setSelectedDocForPreview(doc);
                        setTimeout(() => window.print(), 300);
                      }}
                      className="p-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl transition"
                      title="Print document"
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Student Request Modal */}
          {showRequestDocModal && (
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-scale-in text-left text-white">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <FileCheck className="h-5 w-5 text-[#C59B27]" />
                    <h3 className="text-base font-bold text-white">Request Official Academic Document</h3>
                  </div>
                  <button
                    onClick={() => setShowRequestDocModal(false)}
                    className="text-slate-400 hover:text-white p-1 rounded-lg"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <form onSubmit={handleCreateDocumentRequest} className="space-y-4 text-xs">
                  <div>
                    <label className="block font-bold text-slate-300 mb-1">Document / Credential Type</label>
                    <select
                      value={requestDocForm.documentType}
                      onChange={(e) => setRequestDocForm(f => ({ ...f, documentType: e.target.value }))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white font-semibold focus:outline-none"
                    >
                      <option value="GRADUATION_CERTIFICATE">Official Degree Graduation Certificate</option>
                      <option value="TRANSCRIPT">Official Academic Transcript (Complete History)</option>
                      <option value="SEMESTER_GRADE_REPORT">Official Semester Grade Report</option>
                      <option value="ENROLLMENT_VERIFICATION_LETTER">Enrollment Verification Letter</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-300 mb-1">Purpose / Intended Recipient</label>
                    <textarea
                      required
                      rows={3}
                      placeholder="e.g. For employment onboarding / scholarship application / visa process..."
                      value={requestDocForm.purpose}
                      onChange={(e) => setRequestDocForm(f => ({ ...f, purpose: e.target.value }))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#C59B27]"
                    />
                  </div>

                  <div className="p-3 bg-[#002244]/40 border border-[#002244] rounded-xl text-[11px] text-slate-300 flex items-start gap-2">
                    <ShieldCheck className="h-4 w-4 text-[#C59B27] shrink-0 mt-0.5" />
                    <p>
                      Your request will be routed directly to the Registrar for academic verification and clearance check before cryptographic signing.
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowRequestDocModal(false)}
                      className="px-4 py-2 border border-slate-800 text-slate-400 rounded-xl hover:bg-slate-800 font-bold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={requestingDoc || !requestDocForm.purpose.trim()}
                      className="px-5 py-2 bg-[#C59B27] text-white rounded-xl font-bold hover:bg-[#b0881e] transition flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>{requestingDoc ? 'Submitting...' : 'Submit Request'}</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

        </div>
      )}

      {/* 8. SUB-SECTION 6: ANNOUNCEMENTS */}
      {activeSubTab === 'ANNOUNCEMENTS' && !loading && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <Megaphone className="w-4 h-4 text-[#C59B27]" />
                <span>Targeted Academic Announcements &amp; Registrar Notices</span>
              </h3>
              <p className="text-xs text-slate-400">Official updates filtered for your campus, program stream, and academic level.</p>
            </div>
            <span className="text-xs font-mono text-slate-400 bg-slate-950 px-3 py-1 rounded-xl border border-slate-800">
              {announcements.length} Active Notice(s)
            </span>
          </div>

          <div className="space-y-3">
            {announcements.map((ann, idx) => (
              <div key={ann.id || idx} className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                <div className="flex justify-between items-start">
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-bold bg-[#C59B27]/20 text-[#C59B27] border border-[#C59B27]/30 px-2 py-0.5 rounded">
                      {ann.category || 'Academic'}
                    </span>
                    <span className="text-xs font-bold text-white">{ann.title}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {new Date(ann.publishedAt || ann.createdAt || Date.now()).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{ann.content || ann.message}</p>
                <div className="flex justify-between items-center text-[10px] text-slate-500 pt-1 border-t border-slate-850">
                  <span>Scope: {ann.campusId === 'ALL' || !ann.campusId ? 'All Campuses' : ann.campusId}</span>
                  <span className="text-[#C59B27] font-semibold">Official Registrar Notice</span>
                </div>
              </div>
            ))}

            {announcements.length === 0 && (
              <div className="p-8 text-center bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-400">
                No announcements currently published for your academic category.
              </div>
            )}
          </div>
        </div>
      )}

      {/* 9. SUB-SECTION 7: GPA CALCULATOR SIMULATOR */}
      {activeSubTab === 'GPA_CALCULATOR' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl text-left">
          <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <Calculator className="w-5 h-5 text-[#C59B27]" />
                <span>Semester GPA &amp; Grade Target Simulator</span>
              </h3>
              <p className="text-xs text-slate-400">Add hypothetical course items to project your anticipated semester outcomes and CGPA impact.</p>
            </div>

            <button
              onClick={addCalcCourse}
              className="px-4 py-2 bg-[#C59B27] hover:bg-amber-500 text-slate-950 font-black text-xs rounded-xl transition shadow-md"
            >
              + Add Simulated Course
            </button>
          </div>

          <div className="space-y-2.5">
            {calcCourses.map((c, idx) => (
              <div key={c.id} className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl grid grid-cols-1 sm:grid-cols-4 gap-3 items-center">
                <div>
                  <label className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">Course Name</label>
                  <input
                    type="text"
                    value={c.title}
                    onChange={(e) => {
                      const updated = [...calcCourses];
                      updated[idx].title = e.target.value;
                      setCalcCourses(updated);
                    }}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-[#C59B27] outline-none"
                  />
                </div>

                <div>
                  <label className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">Credit Hours</label>
                  <input
                    type="number"
                    min="1"
                    max="6"
                    value={c.credit}
                    onChange={(e) => {
                      const updated = [...calcCourses];
                      updated[idx].credit = Number(e.target.value);
                      setCalcCourses(updated);
                    }}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-[#C59B27] outline-none"
                  />
                </div>

                <div>
                  <label className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">Anticipated Grade</label>
                  <select
                    value={c.gradePoint}
                    onChange={(e) => {
                      const updated = [...calcCourses];
                      updated[idx].gradePoint = Number(e.target.value);
                      setCalcCourses(updated);
                    }}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-[#C59B27] outline-none"
                  >
                    <option value="4.0">A / A+ (4.00 GP)</option>
                    <option value="3.75">A- (3.75 GP)</option>
                    <option value="3.5">B+ (3.50 GP)</option>
                    <option value="3.0">B (3.00 GP)</option>
                    <option value="2.75">B- (2.75 GP)</option>
                    <option value="2.5">C+ (2.50 GP)</option>
                    <option value="2.0">C (2.00 GP)</option>
                    <option value="1.75">C- (1.75 GP)</option>
                    <option value="1.0">D (1.00 GP)</option>
                    <option value="0.0">F (0.00 GP)</option>
                  </select>
                </div>

                <div className="flex items-center justify-between pt-2 sm:pt-0">
                  <span className="text-xs font-mono font-bold text-[#C59B27]">
                    Points: {(c.credit * c.gradePoint).toFixed(2)}
                  </span>
                  <button
                    onClick={() => removeCalcCourse(c.id)}
                    className="text-rose-400 hover:text-rose-300 text-xs font-bold px-2.5 py-1 bg-rose-950/30 rounded-lg border border-rose-900/50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="p-5 bg-slate-950 border border-[#C59B27]/30 rounded-2xl flex items-center justify-between">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Simulated Outcome</span>
              <p className="text-xs text-slate-300 mt-1">
                Total Credit Weight: <strong className="text-white">{simulatedTotalCredits} Cr.</strong> | Sum Grade Points: <strong className="text-white">{simulatedTotalGradePoints.toFixed(2)}</strong>
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-[#C59B27] uppercase font-bold block">Estimated Semester GPA</span>
              <span className="text-2xl font-black font-mono text-[#C59B27]">{simulatedGPA} / 4.00</span>
            </div>
          </div>
        </div>
      )}

      {/* 11. SUB-SECTION 8: ACADEMIC PROGRESSION & GRADUATION CLEARANCE */}
      {activeSubTab === 'PROGRESSION_GRADUATION' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl text-left">
          <div className="border-b border-slate-800 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <GraduationCap className="w-5 h-5 text-[#C59B27]" />
                <span>Academic Progression, Clearance &amp; Graduation Status</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Comprehensive transcript progress audit, institutional clearance requirements, and official graduation status.
              </p>
            </div>

            {progressData?.progress?.eligibility && (
              <span className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider border shadow-sm shrink-0 ${
                studentProfile?.status === 'GRADUATED'
                  ? 'bg-amber-500/20 text-[#C59B27] border-[#C59B27]/50'
                  : progressData.progress.eligibility.status === 'CLEARED_FOR_GRADUATION'
                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                  : progressData.progress.eligibility.status === 'ELIGIBLE_PENDING_CLEARANCE'
                  ? 'bg-blue-500/20 text-blue-400 border-blue-500/40'
                  : 'bg-rose-500/20 text-rose-400 border-rose-500/40'
              }`}>
                {studentProfile?.status === 'GRADUATED' ? '🎓 OFFICIAL GRADUATE' : progressData.progress.eligibility.status.replace(/_/g, ' ')}
              </span>
            )}
          </div>

          {progressData?.progress ? (
            <div className="space-y-6">
              {/* Overall Progress Metrics Bar */}
              <div className="p-5 bg-slate-950 border border-slate-800 rounded-xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Program Completion Progress</span>
                    <h4 className="text-lg font-bold text-white">
                      {progressData.progress.creditsCompleted} of {progressData.progress.totalRequiredCredits} Total Credit Hours Completed
                    </h4>
                  </div>
                  <span className="text-2xl font-black font-mono text-[#C59B27]">
                    {progressData.progress.totalRequiredCredits > 0
                      ? Math.round((progressData.progress.creditsCompleted / progressData.progress.totalRequiredCredits) * 100)
                      : 0}%
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden p-0.5 border border-slate-700">
                  <div
                    className="bg-gradient-to-r from-[#C59B27] to-amber-400 h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, progressData.progress.totalRequiredCredits > 0 ? (progressData.progress.creditsCompleted / progressData.progress.totalRequiredCredits) * 100 : 0)}%`
                    }}
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Completed Credits</span>
                    <span className="text-sm font-bold text-emerald-400 font-mono">{progressData.progress.creditsCompleted} Cr.</span>
                  </div>
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Remaining Credits</span>
                    <span className="text-sm font-bold text-amber-400 font-mono">{progressData.progress.remainingCredits} Cr.</span>
                  </div>
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Current CGPA</span>
                    <span className="text-sm font-bold text-white font-mono">{progressData.progress.cgpa.toFixed(2)}</span>
                  </div>
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Academic Standing</span>
                    <span className={`text-xs font-bold ${progressData.progress.academicStanding === 'SATISFACTORY' ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {progressData.progress.academicStanding}
                    </span>
                  </div>
                </div>
              </div>

              {/* Clearance Status Grid */}
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#C59B27]" />
                  <span>Institutional Graduation Clearance Status</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {['Library Clearance', 'Finance / Tuition Clearance', 'Academic Registrar Clearance', 'Department / Property Clearance', 'Administration Clearance'].map((deptName, dIdx) => {
                    const deptKey = deptName.toLowerCase().includes('library') ? 'LIBRARY' : deptName.toLowerCase().includes('finance') ? 'FINANCE' : deptName.toLowerCase().includes('academic') ? 'REGISTRAR' : deptName.toLowerCase().includes('department') ? 'DEPARTMENT' : 'ADMINISTRATION';
                    const clearanceItem = progressData.clearance?.items?.find((i: any) => i.department === deptKey);
                    const isApproved = clearanceItem?.status === 'APPROVED';
                    return (
                      <div key={dIdx} className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-1.5">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-white">{deptName}</span>
                          <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${
                            isApproved ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          }`}>
                            {isApproved ? '✓ APPROVED' : clearanceItem?.status || 'PENDING'}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400">
                          {clearanceItem?.remarks || (isApproved ? 'All institutional obligations fulfilled.' : 'Clearance review pending.')}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Remaining Required Courses (if any) */}
              {progressData.progress?.remainingCourses?.length > 0 && (
                <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl space-y-2">
                  <h4 className="text-xs font-bold text-amber-300 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    <span>Remaining Required Curriculum Subjects ({progressData.progress.remainingCourses.length})</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {progressData.progress.remainingCourses.map((c: any, cIdx: number) => (
                      <div key={cIdx} className="p-2.5 bg-slate-950 border border-slate-800 rounded-lg flex justify-between items-center">
                        <div>
                          <span className="font-mono text-[#C59B27] font-bold text-[10px] block">{c.code}</span>
                          <span className="text-slate-200 font-medium">{c.name}</span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono font-bold">{c.creditHours} Cr.</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Official Graduate Notice */}
              {studentProfile?.status === 'GRADUATED' && (
                <div className="p-6 bg-gradient-to-r from-amber-500/20 via-slate-900 to-amber-500/20 border-2 border-[#C59B27] rounded-2xl text-center space-y-3">
                  <GraduationCap className="w-12 h-12 text-[#C59B27] mx-auto" />
                  <h3 className="text-xl font-black text-white tracking-wide">CONGRATULATIONS, OFFICIAL GRADUATE!</h3>
                  <p className="text-xs text-slate-300 max-w-lg mx-auto leading-relaxed">
                    You have successfully fulfilled all academic curriculum requirements, credit hours, and institutional clearance checks of OL-BRIGHT International College.
                  </p>
                  {progressData.graduationRecord && (
                    <div className="inline-block p-3 bg-slate-950 border border-[#C59B27]/40 rounded-xl text-left text-xs space-y-1">
                      <p className="text-slate-400">Degree Conferred: <strong className="text-white">{progressData.graduationRecord.degreeTitle || programInfo?.name}</strong></p>
                      <p className="text-slate-400">Honors Classification: <strong className="text-[#C59B27] font-bold">{progressData.graduationRecord.honorsClassification}</strong></p>
                      <p className="text-slate-400">Conferral Date: <strong className="text-white">{progressData.graduationRecord.conferralDate}</strong></p>
                      <p className="text-slate-400 font-mono text-[10px]">Certificate Serial: <strong className="text-[#C59B27]">{progressData.graduationRecord.certificateNumber}</strong></p>
                    </div>
                  )}
                </div>
              )}

            </div>
          ) : (
            <div className="p-8 text-center text-slate-400 text-xs bg-slate-950 rounded-xl border border-slate-800">
              Loading academic progression audit from server...
            </div>
          )}
        </div>
      )}

      {/* 10. OFFICIAL GRADE REPORT PREVIEW MODAL */}
      {selectedDocForPreview && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white text-slate-950 rounded-2xl max-w-3xl w-full p-8 shadow-2xl border border-slate-300 space-y-6 font-serif relative my-8">
            
            {/* Modal Controls */}
            <div className="flex justify-between items-center border-b-2 border-[#002244] pb-4 font-sans print:hidden">
              <div className="flex items-center space-x-2">
                <span className="px-2.5 py-0.5 bg-[#002244] text-[#C59B27] font-bold text-xs rounded uppercase font-mono">
                  OFFICIAL REGISTRAR GRADE REPORT
                </span>
                <span className="text-xs text-slate-600 font-mono">Doc ID: {selectedDocForPreview.id}</span>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => window.print()}
                  className="px-3.5 py-1.5 bg-[#002244] hover:bg-[#082e54] text-white rounded-xl text-xs font-bold transition flex items-center space-x-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Report</span>
                </button>
                <button
                  onClick={() => setSelectedDocForPreview(null)}
                  className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Official Letterhead */}
            <div className="flex items-center justify-between border-b-2 border-slate-900 pb-4">
              <div className="flex items-center space-x-4">
                <CollegeLogo size="md" showText={false} />
                <div>
                  <h2 className="text-lg font-black text-[#002244] uppercase tracking-wider font-serif">
                    OL-BRIGHT INTERNATIONAL COLLEGE
                  </h2>
                  <p className="text-[10px] font-extrabold text-[#C59B27] tracking-widest uppercase font-sans">
                    OFFICE OF THE REGISTRAR • OFFICIAL SEMESTER GRADE REPORT
                  </p>
                  <p className="text-[9px] text-slate-500 font-sans">Dire Dawa &amp; Nekemte Campuses • Tel: +251 915 738 888 • registrar@olbright.edu.et</p>
                </div>
              </div>

              <div className="text-right font-sans text-[10px] text-slate-600">
                <div className="font-mono font-bold text-slate-900 text-xs">VERIFIED COPY</div>
                <div>Code: <strong className="font-mono text-[#002244]">{selectedDocForPreview.verificationCode}</strong></div>
                <div>Version: v{selectedDocForPreview.version || 1}</div>
              </div>
            </div>

            {/* Student Metadata Box */}
            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 border border-slate-200 p-4 rounded-xl font-sans text-slate-800">
              <div>
                <span className="text-[9px] text-slate-400 uppercase font-bold block">Student Full Name:</span>
                <strong className="text-sm text-slate-900">{studentProfile?.fullName}</strong>
              </div>
              <div>
                <span className="text-[9px] text-slate-400 uppercase font-bold block">Student Identification Number:</span>
                <strong className="text-sm font-mono text-slate-900">{studentProfile?.studentId || studentProfile?.applicationNumber}</strong>
              </div>
              <div>
                <span className="text-[9px] text-slate-400 uppercase font-bold block">Program of Study:</span>
                <span className="font-bold text-slate-900">{renderText(programInfo?.name || studentProfile?.programId)}</span>
              </div>
              <div>
                <span className="text-[9px] text-slate-400 uppercase font-bold block">Campus &amp; Academic Period:</span>
                <span className="font-bold text-slate-900">{renderText(campusInfo?.name, 'Dire Dawa Campus')} • {selectedDocForPreview.academicYear} {selectedDocForPreview.semester}</span>
              </div>
            </div>

            {/* Table Breakdown */}
            {!isTVET ? (
              <div className="font-sans border border-slate-300 rounded-lg overflow-hidden text-xs">
                <table className="w-full text-left">
                  <thead className="bg-slate-100 text-slate-800 font-bold border-b border-slate-300">
                    <tr>
                      <th className="p-2.5">Code</th>
                      <th className="p-2.5">Course Title</th>
                      <th className="p-2.5 text-center">Credit Hours</th>
                      <th className="p-2.5 text-center">Mark</th>
                      <th className="p-2.5 text-center">Letter Grade</th>
                      <th className="p-2.5 text-center">Grade Point</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-slate-800">
                    {(selectedDocForPreview.metadata?.courses || degreeResults).map((c: any, i: number) => (
                      <tr key={i}>
                        <td className="p-2.5 font-mono font-bold text-slate-900">{c.code || c.courseCode}</td>
                        <td className="p-2.5 font-medium">{c.name || c.courseName}</td>
                        <td className="p-2.5 text-center font-bold">{c.credits || c.creditHours}</td>
                        <td className="p-2.5 text-center font-semibold">{c.mark}%</td>
                        <td className="p-2.5 text-center font-black">{c.grade || c.letterGrade}</td>
                        <td className="p-2.5 text-center font-mono font-bold">{Number(c.gradePoint || 4.0).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="font-sans border border-slate-300 rounded-lg overflow-hidden text-xs">
                <table className="w-full text-left">
                  <thead className="bg-slate-100 text-slate-800 font-bold border-b border-slate-300">
                    <tr>
                      <th className="p-2.5">Code</th>
                      <th className="p-2.5">TVET Module Title</th>
                      <th className="p-2.5 text-center">Training Hours</th>
                      <th className="p-2.5 text-center">Competency Evaluation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-slate-800">
                    {(selectedDocForPreview.metadata?.modules || tvetResults).map((m: any, i: number) => (
                      <tr key={i}>
                        <td className="p-2.5 font-mono font-bold text-slate-900">{m.code || m.moduleCode}</td>
                        <td className="p-2.5 font-medium">{m.name || m.moduleName}</td>
                        <td className="p-2.5 text-center font-bold">{m.hours || m.totalHours || 60} Hrs</td>
                        <td className="p-2.5 text-center font-black text-emerald-700">{m.result || m.resultStatus}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Performance Summary */}
            <div className="grid grid-cols-3 gap-3 p-4 bg-slate-100 rounded-xl border border-slate-200 text-center font-sans text-xs">
              {!isTVET ? (
                <>
                  <div>
                    <span className="text-slate-500 uppercase text-[9px] font-bold block">Semester GPA (SGPA)</span>
                    <strong className="text-base text-slate-900">{Number(selectedDocForPreview.metadata?.gpa || currentViewSGPA).toFixed(2)}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 uppercase text-[9px] font-bold block">Cumulative GPA (CGPA)</span>
                    <strong className="text-base text-emerald-800">{Number(selectedDocForPreview.metadata?.cgpa || computedCGPA).toFixed(2)}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 uppercase text-[9px] font-bold block">Academic Standing</span>
                    <strong className="text-xs uppercase text-[#002244]">{selectedDocForPreview.metadata?.academicStatus || standingBadge.label}</strong>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <span className="text-slate-500 uppercase text-[9px] font-bold block">Competency Percentage</span>
                    <strong className="text-base text-emerald-800">{selectedDocForPreview.metadata?.gpa || overallTvetCompetencyRate}%</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 uppercase text-[9px] font-bold block">Assessment Standing</span>
                    <strong className="text-base text-slate-900">{selectedDocForPreview.metadata?.academicStatus || 'PASS'}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 uppercase text-[9px] font-bold block">Total Hours</span>
                    <strong className="text-xs uppercase text-[#002244]">{totalTvetHours} Hours</strong>
                  </div>
                </>
              )}
            </div>

            {/* SHA-256 Anti-Fraud Digital Stamp */}
            <div className="bg-slate-900 text-slate-200 p-3 rounded-xl space-y-1 font-mono text-[10px] text-left">
              <div className="flex items-center justify-between text-[#C59B27] font-bold">
                <span className="flex items-center gap-1">
                  <Fingerprint className="h-3.5 w-3.5" />
                  CRYPTOGRAPHIC SHA-256 TAMPER-EVIDENT FINGERPRINT
                </span>
                <span>STATUS: {selectedDocForPreview.status}</span>
              </div>
              <div className="bg-black/60 p-2 rounded text-emerald-400 break-all select-all">
                {selectedDocForPreview.documentHash || 'HASH-VERIFIED-ACTIVE'}
              </div>
            </div>

            {/* Signature & Seal Footer */}
            <div className="pt-4 border-t-2 border-slate-900 flex items-end justify-between text-xs text-slate-600 font-sans">
              <div className="space-y-1">
                <p className="font-mono text-[9px]">Document Verification Code: {selectedDocForPreview.verificationCode}</p>
                <p className="text-[9px]">Issued Date: {new Date(selectedDocForPreview.generatedAt).toLocaleDateString()}</p>
                <a
                  href={`/public/verify-document?code=${selectedDocForPreview.verificationCode}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[9px] text-[#002244] font-bold underline"
                >
                  Verify Authenticity Online →
                </a>
              </div>

              <div className="text-center space-y-1">
                <div className="w-32 border-b-2 border-slate-900 mx-auto" />
                <p className="font-bold text-slate-900 text-[11px]">{selectedDocForPreview.approvedBy || 'Registrar General'}</p>
                <p className="text-[9px] text-slate-500">Office of the Registrar Seal</p>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
