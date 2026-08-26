import React, { useState, useEffect, useRef } from 'react';
import {
  Award,
  BookOpen,
  Calculator,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Printer,
  Sparkles,
  UserCheck,
  ShieldCheck,
  FileText,
  Upload,
  Database,
  RefreshCw,
  Plus,
  Trash2,
  Search,
  Check,
  X,
  FileCode,
  GraduationCap,
  History,
  TrendingUp,
  FileDown,
  Layers,
  Building2,
  CheckCheck,
  AlertOctagon,
  Eye,
  Clock
} from 'lucide-react';
import { safeFetchJson, renderText } from '../lib/api';
import * as XLSX from 'xlsx';
import { CollegeLogo } from './CollegeLogo';
import { RegistrarWorkflowBar, WorkflowFilters } from './registrar/RegistrarWorkflowBar';
import { RegistrarActionToolbar, RegistrarActionId } from './registrar/RegistrarActionToolbar';
import { RegistrarReviewTable, ReviewTableRow } from './registrar/RegistrarReviewTable';
import { RegistrarExcelImportSummary } from './registrar/RegistrarExcelImportSummary';
import { RegistrarStudentSearchModal } from './registrar/RegistrarStudentSearchModal';
import { RegistrarGradeReportModal } from './registrar/RegistrarGradeReportModal';
import { RegistrarAssessmentManager } from './registrar/RegistrarAssessmentManager';
import { RegistrarCourseRegistrationManager } from './registrar/RegistrarCourseRegistrationManager';
import { RegistrarGraduationManager } from './registrar/RegistrarGraduationManager';
import { RegistrarOfficialDocumentManager } from './registrar/RegistrarOfficialDocumentManager';
import { Fingerprint } from 'lucide-react';

// Visual Themes Matching OL-BRIGHT Design System
const BRAND_NAVY = '#002244';
const BRAND_GOLD = '#C59B27';

export const RegistrarAcademicEngine: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'DASHBOARD' | 'WORKFLOW' | 'GRADE_SCALE' | 'COURSES' | 'COURSE_REGS' | 'ASSESSMENTS' | 'BULK_IMPORT' | 'MANUAL_ENTRY' | 'SEMESTERS' | 'CORRECTIONS' | 'GRADUATION' | 'DOCUMENTS'>('DASHBOARD');
  
  // Linear Workflow & 10 Actions State (Phase R8)
  const [workflowFilters, setWorkflowFilters] = useState<WorkflowFilters>({
    campusId: 'ALL',
    department: 'All Departments',
    programId: 'ALL',
    academicYear: '2025/2026',
    semester: '1',
    yearLevel: 'ALL'
  });

  const [activeAction, setActiveAction] = useState<RegistrarActionId>('REVIEW_RESULTS');
  const [resultsList, setResultsList] = useState<ReviewTableRow[]>([]);
  const [selectedResultIds, setSelectedResultIds] = useState<string[]>([]);
  const [studentSearchModalOpen, setStudentSearchModalOpen] = useState(false);
  const [searchStudentId, setSearchStudentId] = useState('');
  const [gradeReportModalOpen, setGradeReportModalOpen] = useState(false);
  const [gradeReportData, setGradeReportData] = useState<any>(null);

  // Dynamic API Loaded States
  const [stats, setStats] = useState<any>({
    totalStudents: 0,
    degreeStudents: 0,
    tvetStudents: 0,
    resultsPendingReview: 0,
    resultsApproved: 0,
    failedCoursesCount: 0,
    averageGPA: 0,
    recentImports: [],
    recentCorrections: []
  });
  
  const [campuses, setCampuses] = useState<any[]>([]);
  const [programs, setPrograms] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [tvetModules, setTvetModules] = useState<any[]>([]);
  const [gradeScales, setGradeScales] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Manual Grade Scale Editing State
  const [editingGradeScales, setEditingGradeScales] = useState<any[]>([]);

  // Course / Module creation states
  const [courseForm, setCourseForm] = useState({
    type: 'DEGREE' as 'DEGREE' | 'TVET',
    code: '',
    name: '',
    creditHours: 3,
    programId: '',
    department: '',
    academicYear: '2025/2026',
    yearLevel: 1,
    semester: '1',
    theoryHours: 20,
    practicalHours: 40,
    ojtHours: 20,
    level: 2,
    trainingPeriod: 'Year 1 Semester 1'
  });

  // Manual Grade Entry State
  const [manualEntry, setManualEntry] = useState({
    studentId: '',
    courseId: '',
    moduleId: '',
    mark: 75,
    academicYear: '2025/2026',
    semester: '1'
  });
  const [manualPreview, setManualPreview] = useState<any>(null);

  // Semester processing states
  const [semesterFilter, setSemesterFilter] = useState({
    campusId: '',
    programId: '',
    academicYear: '2025/2026',
    semester: '1'
  });
  const [semesterRecords, setSemesterRecords] = useState<any[]>([]);

  // Excel Upload states
  const [uploadState, setUploadState] = useState({
    programId: '',
    academicYear: '2025/2026',
    semester: '1',
    base64File: '',
    filename: '',
    previewRows: [] as any[],
    samples: [] as any[],
    importId: '',
    globalErrors: [] as string[],
    globalWarnings: [] as string[],
    summary: null as any,
    structureType: '',
    success: false
  });
  const [previewFilter, setPreviewFilter] = useState<'ALL' | 'VALID' | 'ERROR' | 'WARNING' | 'DUPLICATE' | 'CONFLICT'>('ALL');
  const [sampleWorkbooks, setSampleWorkbooks] = useState<any[]>([]);
  const [selectedSampleSlip, setSelectedSampleSlip] = useState<any | null>(null);

  // Correction search / form states
  const [correctionSearch, setCorrectionSearch] = useState('');
  const [allApprovedResults, setAllApprovedResults] = useState<any[]>([]);
  const [allApprovedTVETResults, setAllApprovedTVETResults] = useState<any[]>([]);
  const [selectedCorrectionResult, setSelectedCorrectionResult] = useState<any>(null);
  const [correctionForm, setCorrectionForm] = useState({
    mark: 75,
    reason: '',
    type: 'DEGREE' as 'DEGREE' | 'TVET'
  });

  // Load everything on mount
  useEffect(() => {
    void loadAllData();
  }, []);

  const loadAllData = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      // 1. Fetch academic stats
      const statsData = await safeFetchJson('/api/admin/academic/dashboard-stats');
      setStats(statsData);

      // 2. Fetch campuses
      const campusResponse = await safeFetchJson('/api/admin/campuses');
      const campusList = Array.isArray(campusResponse) ? campusResponse : campusResponse.campuses ?? [];
      setCampuses(campusList);

      // 3. Fetch programs
      const programsList = await safeFetchJson('/api/admin/programs');
      setPrograms(programsList || []);

      // 4. Fetch students
      const studentsResponse = await safeFetchJson('/api/admin/students');
      const stdList = Array.isArray(studentsResponse) ? studentsResponse : studentsResponse.students ?? [];
      setStudents(stdList);

      // 5. Fetch courses & modules
      const coursesData = await safeFetchJson('/api/admin/academic/courses');
      setCourses(coursesData.courses || []);
      setTvetModules(coursesData.tvetModules || []);

      // 6. Fetch Grade Scales
      const scales = await safeFetchJson('/api/admin/academic/grade-scales');
      setGradeScales(scales || []);
      setEditingGradeScales(scales || []);

      // 6b. Fetch Sample Workbooks
      try {
        const samplesRes = await safeFetchJson('/api/admin/academic/sample-workbooks/list');
        if (samplesRes.ok && samplesRes.samples) {
          setSampleWorkbooks(samplesRes.samples);
        }
      } catch (e) {
        console.warn('Sample workbooks load warning:', e);
      }

      // 7. Auto set default program IDs in forms
      if (programsList && programsList.length > 0) {
        setCourseForm(prev => ({ ...prev, programId: programsList[0].id }));
        setSemesterFilter(prev => ({ ...prev, programId: programsList[0].id }));
        setUploadState(prev => ({ ...prev, programId: programsList[0].id }));
      }

      // 8. Fetch initial academic ledger results
      await fetchResults(workflowFilters);
    } catch (err: any) {
      setErrorMsg('Data loading failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchResults = async (filtersToUse = workflowFilters) => {
    try {
      const q = new URLSearchParams();
      if (filtersToUse.campusId && filtersToUse.campusId !== 'ALL') q.set('campusId', filtersToUse.campusId);
      if (filtersToUse.programId && filtersToUse.programId !== 'ALL') q.set('programId', filtersToUse.programId);
      if (filtersToUse.academicYear && filtersToUse.academicYear !== 'ALL') q.set('academicYear', filtersToUse.academicYear);
      if (filtersToUse.semester && filtersToUse.semester !== 'ALL') q.set('semester', filtersToUse.semester);

      const res = await safeFetchJson(`/api/admin/academic/results?${q.toString()}`);
      if (res.ok && Array.isArray(res.results)) {
        setResultsList(res.results);
      }
    } catch (e) {
      console.warn('Failed to load academic results ledger:', e);
    }
  };

  useEffect(() => {
    void fetchResults(workflowFilters);
  }, [workflowFilters]);

  // Bulk & Single Result Approval Handlers
  const handleApproveSelectedResults = async (idsToApprove: string[]) => {
    if (!idsToApprove.length) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await safeFetchJson('/api/admin/academic/results/approve-selected', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resultIds: idsToApprove,
          adminName: 'Registrar General'
        })
      });
      triggerSuccess(res.message || `Approved ${idsToApprove.length} result record(s) and recomputed SGPA/CGPA.`);
      setSelectedResultIds([]);
      await fetchResults();
      void loadAllData();
    } catch (err: any) {
      setErrorMsg('Approval failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveSingleResult = async (row: ReviewTableRow) => {
    await handleApproveSelectedResults([row.id]);
  };

  const handleOpenStudentSearch = (studentId: string) => {
    setSearchStudentId(studentId);
    setStudentSearchModalOpen(true);
  };

  const handleOpenGradeReport = async (studentId: string, academicYear: string, semester: string) => {
    setLoading(true);
    try {
      const res = await safeFetchJson(`/api/admin/academic/student-record/${encodeURIComponent(studentId)}`);
      if (res.ok && res.student) {
        const student = res.student;
        const program = res.program;
        const campus = res.campus;
        const isTVET = student.studyLevel === 'DIPLOMA';

        const rawResults = isTVET ? (res.tvetResults || []) : (res.degreeResults || []);
        const termResults = rawResults.filter((r: any) => 
          (r.academicYear === academicYear || !academicYear || academicYear === 'ALL') &&
          (String(r.semester || r.semesterOrPeriod) === String(semester) || !semester || semester === 'ALL')
        );

        const semRec = (res.semesterRecords || []).find((s: any) => 
          s.academicYear === academicYear && String(s.semester) === String(semester)
        );

        const totalCredits = termResults.reduce((sum: number, r: any) => sum + (r.creditHours || r.totalHours || 3), 0);

        setGradeReportData({
          student,
          program,
          campus,
          academicYear: academicYear === 'ALL' ? '2025/2026' : academicYear,
          semester: semester === 'ALL' ? '1' : semester,
          coursesOrModules: termResults.length > 0 ? termResults : rawResults,
          sgpa: semRec?.gpa || res.cumulativeRecord?.cgpa || 3.5,
          cgpa: semRec?.cgpa || res.cumulativeRecord?.cgpa || 3.5,
          totalCredits: semRec?.totalCredits || totalCredits || 18,
          academicStatus: semRec?.academicStatus || 'PASS'
        });
        setGradeReportModalOpen(true);
      } else {
        setErrorMsg('Could not find student data for Grade Report');
      }
    } catch (e: any) {
      setErrorMsg('Failed to generate Grade Report: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  // Helper: show transient message
  const triggerSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 5000);
  };

  // 1. Grade scale configuration update
  const handleSaveGradeScales = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const response = await safeFetchJson('/api/admin/academic/grade-scales', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gradeScales: editingGradeScales,
          adminName: 'Registrar General'
        })
      });
      if (response.ok) {
        setGradeScales(editingGradeScales);
        triggerSuccess('Global grading scale rules updated and applied successfully.');
        void loadAllData();
      }
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddGradeScaleRow = () => {
    const newRow = {
      id: 'scale_' + Date.now(),
      letter: 'New',
      minMark: 0,
      maxMark: 0,
      gradePoint: 0.0,
      description: 'Custom Level',
      status: 'PASS' as 'PASS' | 'FAIL' | 'CONDITIONAL'
    };
    setEditingGradeScales([...editingGradeScales, newRow]);
  };

  const handleRemoveGradeScaleRow = (id: string) => {
    setEditingGradeScales(editingGradeScales.filter(r => r.id !== id));
  };

  // 2. Course / Module Creation
  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    try {
      await safeFetchJson('/api/admin/academic/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...courseForm,
          adminName: 'Registrar General'
        })
      });
      triggerSuccess(`Successfully created ${courseForm.type === 'TVET' ? 'TVET Module' : 'Degree Course'}: ${courseForm.code}`);
      setCourseForm(prev => ({
        ...prev,
        code: '',
        name: '',
        creditHours: 3
      }));
      void loadAllData();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCourse = async (id: string, type: 'DEGREE' | 'TVET') => {
    if (!window.confirm('Are you absolutely sure you want to delete this course/module? This might break historical transcript pointers!')) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      await safeFetchJson(`/api/admin/academic/courses/${id}?type=${type}&adminName=Registrar`, {
        method: 'DELETE'
      });
      triggerSuccess('Course/Module deleted successfully.');
      void loadAllData();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 3. On-The-Fly Manual Grade Preview calculations
  useEffect(() => {
    if (!manualEntry.studentId) {
      setManualPreview(null);
      return;
    }

    const student = students.find(s => s.id === manualEntry.studentId || s.studentId === manualEntry.studentId);
    if (!student) {
      setManualPreview(null);
      return;
    }

    const isTVET = student.studyLevel === 'DIPLOMA';
    const markNum = Number(manualEntry.mark) || 0;

    // Simulate Grade mapping using currently configured gradeScales
    const match = gradeScales.find(g => markNum >= g.minMark && markNum <= g.maxMark);
    const letter = isTVET ? (markNum >= 50 ? 'COMPETENT' : 'NYC') : (match ? match.letter : 'F');
    const gp = isTVET ? (markNum >= 50 ? 4.0 : 0.0) : (match ? match.gradePoint : 0.0);
    const passStatus = isTVET ? (markNum >= 50 ? 'PASS' : 'FAIL') : (match ? match.status : 'FAIL');

    setManualPreview({
      studentName: student.fullName,
      studyLevel: student.studyLevel,
      letter,
      gradePoint: gp,
      status: passStatus,
      isTVET
    });
  }, [manualEntry.studentId, manualEntry.mark, manualEntry.courseId, manualEntry.moduleId, gradeScales, students]);

  const handleSaveManualEntry = async () => {
    if (!manualEntry.studentId) return alert('Please select a student.');
    const student = students.find(s => s.id === manualEntry.studentId || s.studentId === manualEntry.studentId);
    if (!student) return alert('Student not found.');

    const isTVET = student.studyLevel === 'DIPLOMA';
    if (isTVET && !manualEntry.moduleId) return alert('Please select a TVET Module.');
    if (!isTVET && !manualEntry.courseId) return alert('Please select a Course.');

    setLoading(true);
    setErrorMsg(null);
    try {
      await safeFetchJson('/api/admin/academic/results/manual-entry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: manualEntry.studentId,
          programId: student.programId,
          courseId: isTVET ? undefined : manualEntry.courseId,
          moduleId: isTVET ? manualEntry.moduleId : undefined,
          mark: Number(manualEntry.mark),
          academicYear: manualEntry.academicYear,
          semester: manualEntry.semester,
          adminName: 'Registrar General'
        })
      });
      triggerSuccess(`Manual grade (Mark: ${manualEntry.mark}%) saved to DRAFT for student "${student.fullName}".`);
      setManualEntry(prev => ({ ...prev, studentId: '', courseId: '', moduleId: '', mark: 75 }));
      void loadAllData();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 4. Excel spreadsheet uploading & calculation preview
  const handleExcelFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const dataStr = evt.target?.result as string;
      const base64 = btoa(
        new Uint8Array(evt.target?.result as ArrayBuffer)
          .reduce((data, byte) => data + String.fromCharCode(byte), '')
      );
      
      setUploadState(prev => ({
        ...prev,
        base64File: base64,
        filename: file.name
      }));
    };
    reader.readAsArrayBuffer(file);
  };

  const handlePostExcelImport = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const result = await safeFetchJson('/api/admin/academic/results/bulk-import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          base64File: uploadState.base64File,
          programId: uploadState.programId,
          academicYear: uploadState.academicYear,
          semester: uploadState.semester,
          filename: uploadState.filename,
          adminName: 'Registrar General'
        })
      });

      setUploadState(prev => ({
        ...prev,
        previewRows: result.previewRows || [],
        samples: result.samples || [],
        globalErrors: result.globalErrors || [],
        globalWarnings: result.globalWarnings || [],
        summary: result.summary || null,
        structureType: result.structureType || '',
        importId: result.importId,
        success: true
      }));

      triggerSuccess('Excel data parsed and verified with safety engine. Please review dry-run report.');
    } catch (err: any) {
      setErrorMsg('Excel import error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInspectSampleWorkbook = async (sample: any) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await safeFetchJson(`/api/admin/academic/sample-workbooks/preview/${encodeURIComponent(sample.filename)}`);
      if (!res.ok || !res.parsed) {
        throw new Error(res.error || 'Failed to parse workbook');
      }

      const parsed = res.parsed;
      const targetProg = programs.find(p => p.id === sample.programId) || programs[0];
      const summary = {
        totalExcelRows: parsed.totalExtractedRows,
        validRows: parsed.validRowsCount,
        errorRows: parsed.errorRowsCount,
        warningRows: parsed.warningRowsCount,
        duplicateRows: parsed.duplicateRowsCount,
        existingResultsCount: parsed.existingResultsCount,
        newResultsCount: parsed.newResultsCount,
        conflictsCount: parsed.conflictsCount,
        structureType: parsed.structureType,
        studentsDetectedCount: parsed.studentsDetectedCount,
        coursesDetectedCount: parsed.coursesDetectedCount,
        semestersDetected: parsed.semestersDetected
      };

      setUploadState({
        programId: targetProg ? targetProg.id : sample.programId,
        academicYear: sample.academicYear,
        semester: sample.semester,
        base64File: '',
        filename: sample.filename,
        previewRows: parsed.previewRows || [],
        samples: parsed.samples || [],
        importId: 'imp_sample_' + Date.now(),
        globalErrors: parsed.globalErrors || [],
        globalWarnings: parsed.globalWarnings || [],
        summary,
        structureType: parsed.structureType,
        success: true
      });

      triggerSuccess(`Successfully parsed real institutional workbook "${sample.filename}". Structure: ${parsed.structureType}. ${parsed.studentsDetectedCount} students detected.`);
    } catch (err: any) {
      setErrorMsg('Failed to inspect real workbook: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCommitDraftImport = async () => {
    if (!uploadState.importId) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await safeFetchJson('/api/admin/academic/results/bulk-import/commit-draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          importId: uploadState.importId,
          adminName: 'Registrar General'
        })
      });
      triggerSuccess(`Successfully imported ${res.committedCount} records as DRAFT for Registrar review.`);
      void loadAllData();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveExcelImport = async () => {
    if (!uploadState.importId) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await safeFetchJson('/api/admin/academic/results/bulk-import/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          importId: uploadState.importId,
          adminName: 'Registrar General'
        })
      });
      triggerSuccess(res.message || 'Excel academic results approved and GPA calculations computed successfully!');
      setUploadState({
        programId: programs[0]?.id || '',
        academicYear: '2025/2026',
        semester: '1',
        base64File: '',
        filename: '',
        previewRows: [],
        samples: [],
        structureType: 'STANDARD',
        importId: '',
        globalErrors: [],
        globalWarnings: [],
        summary: null,
        success: false
      });
      void loadAllData();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Generate Sample template dynamically and download instantly
  const handleDownloadSampleTemplate = (type: 'DEGREE' | 'TVET') => {
    const headers = ['Student ID / Application Number', 'Student Full Name', 'Course/Module Code', 'Raw Mark (0-100)'];
    let sampleData: any[] = [];
    if (type === 'DEGREE') {
      sampleData = [
        ['OLB/2026/0942', 'Abebe Kebede Tadesse', 'ACCT-101', '85'],
        ['OLB/2026/0942', 'Abebe Kebede Tadesse', 'CS-101', '92'],
        ['OLB/2026/1023', 'Fatuma Mohammed Ahmed', 'ACCT-101', '76']
      ];
    } else {
      sampleData = [
        ['OLB/2026/0885', 'Girma Lemma Hailu', 'TVET-ACC1', '78'],
        ['OLB/2026/0885', 'Girma Lemma Hailu', 'TVET-ACC2', '55'],
        ['OLB/2026/0912', 'Chala Chaltu Gudeta', 'TVET-ACC1', '42']
      ];
    }

    const ws = XLSX.utils.aoa_to_sheet([headers, ...sampleData]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Academic Grades');
    XLSX.writeFile(wb, `OLBRIGHT_Grades_Template_${type}.xlsx`);
  };

  // 5. Compute GPA & SGPAs for Semesters
  const handleComputeSemesterGPA = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const response = await safeFetchJson('/api/admin/academic/results/calculate-semester', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          programId: semesterFilter.programId,
          campusId: semesterFilter.campusId || undefined,
          academicYear: semesterFilter.academicYear,
          semester: semesterFilter.semester,
          adminName: 'Registrar General'
        })
      });
      triggerSuccess(`Computation complete! Compiled GPAs and issued Grade Reports for ${response.calculatedCount} students.`);
      void loadAllData();
    } catch (err: any) {
      setErrorMsg('GPA Calculation Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // 6. Manual corrections search & edit
  const handleLoadResultsForCorrection = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const database = await safeFetchJson('/api/admin/academic/courses'); // Just refresh course list
      // Let's load the raw courseResults and tvetModuleResults from academic portal state or dynamic fetch
      // We'll query student-specific academic record endpoints to verify
      if (correctionSearch.trim().length === 0) return;

      const studentIdClean = correctionSearch.trim();
      const student = students.find(s => s.id === studentIdClean || s.studentId === studentIdClean || s.applicationNumber === studentIdClean);
      if (!student) {
        setErrorMsg(`No registered student profile matches: "${studentIdClean}"`);
        return;
      }

      const response = await safeFetchJson(`/api/student/academic-record?studentId=${student.id}&phone=${student.phone}`);
      setAllApprovedResults(response.degreeResults || []);
      setAllApprovedTVETResults(response.tvetResults || []);
      triggerSuccess(`Loaded ${response.degreeResults.length + response.tvetResults.length} approved grades for student "${student.fullName}".`);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyGradeCorrection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCorrectionResult) return;
    if (Number(correctionForm.mark) < 0 || Number(correctionForm.mark) > 100) {
      alert('Mark must be between 0 and 100');
      return;
    }
    if (!correctionForm.reason.trim()) {
      alert('A mandatory auditing reason is required to process corrections.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    try {
      await safeFetchJson('/api/admin/academic/results/correct', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resultId: selectedCorrectionResult.id,
          type: correctionForm.type,
          mark: Number(correctionForm.mark),
          reason: correctionForm.reason,
          adminName: 'Registrar General'
        })
      });

      triggerSuccess('Grade corrected. Historical grade report superseded. Recalculation triggers activated.');
      setSelectedCorrectionResult(null);
      setCorrectionForm({ mark: 75, reason: '', type: 'DEGREE' });
      void handleLoadResultsForCorrection();
      void loadAllData();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-slate-50 min-h-screen text-slate-800 font-sans" id="academic-registrar-system">
      {/* Visual Accent Banner */}
      <div className="h-1.5 w-full" style={{ backgroundColor: BRAND_GOLD }}></div>
      
      {/* College Heading Banner */}
      <div className="bg-white border-b border-slate-200 px-6 py-5 flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <Award className="h-7 w-7 text-navy-900" style={{ color: BRAND_NAVY }} />
            <h1 className="text-xl md:text-2xl font-bold uppercase tracking-tight text-slate-900">
              OL-BRIGHT International College
            </h1>
          </div>
          <p className="text-xs text-slate-500 font-medium tracking-wide mt-1 uppercase">
            Office of the Registrar • Integrated Grading & GPA Engines
          </p>
        </div>

        <div className="flex gap-3 mt-4 md:mt-0">
          <button 
            onClick={loadAllData}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold tracking-wide transition"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
            Refresh Systems
          </button>
        </div>
      </div>

      {/* Primary Alert Modals */}
      {errorMsg && (
        <div className="mx-6 mt-4 p-4 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Execution Blocked</p>
            <p className="text-xs mt-1 text-red-700 font-medium">{errorMsg}</p>
          </div>
          <button onClick={() => setErrorMsg(null)} className="ml-auto text-red-500 font-bold hover:text-red-700">×</button>
        </div>
      )}

      {successMsg && (
        <div className="mx-6 mt-4 p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-start gap-3">
          <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Operation Successful</p>
            <p className="text-xs mt-1 text-emerald-700 font-medium">{successMsg}</p>
          </div>
          <button onClick={() => setSuccessMsg(null)} className="ml-auto text-emerald-500 font-bold hover:text-emerald-700">×</button>
        </div>
      )}

      {/* Main Tab Controller */}
      <div className="px-6 py-4 border-b border-slate-200 bg-white flex flex-wrap gap-2">
        {[
          { id: 'DASHBOARD', label: 'Executive Dashboard', icon: Database },
          { id: 'GRADE_SCALE', label: 'Config Grading Scale', icon: Calculator },
          { id: 'COURSES', label: 'Courses & Modules', icon: BookOpen },
          { id: 'COURSE_REGS', label: 'Course Registrations', icon: UserCheck },
          { id: 'ASSESSMENTS', label: 'Assessment Engine', icon: Layers },
          { id: 'BULK_IMPORT', label: 'Excel Bulk Import', icon: FileSpreadsheet },
          { id: 'MANUAL_ENTRY', label: 'Manual Result Entry', icon: Plus },
          { id: 'SEMESTERS', label: 'GPA computation', icon: GraduationCap },
          { id: 'CORRECTIONS', label: 'Corrections & Audit', icon: History },
          { id: 'GRADUATION', label: 'Progression & Graduation', icon: Award },
          { id: 'DOCUMENTS', label: 'Anti-Fraud Documents Ledger', icon: Fingerprint }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold tracking-wide rounded-lg transition ${
              activeTab === tab.id
                ? 'text-white shadow-sm'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
            style={{
              backgroundColor: activeTab === tab.id ? BRAND_NAVY : undefined
            }}
          >
            <tab.icon className="h-3.5 w-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content Rendering Grid */}
      <div className="p-6 max-w-7xl mx-auto">
        {loading && <div className="text-center py-10 font-bold text-slate-500 animate-pulse text-sm">Processing registrar database records, please wait...</div>}

        {/* TAB 1: EXECUTIVE DASHBOARD */}
        {activeTab === 'DASHBOARD' && !loading && (
          <div className="space-y-6" id="dashboard-tab">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Enrolled</p>
                  <h3 className="text-2xl font-extrabold text-slate-800 mt-1">{stats.totalStudents}</h3>
                  <div className="flex gap-2 text-[10px] font-bold text-slate-500 mt-2">
                    <span className="bg-slate-100 px-1.5 py-0.5 rounded">Degree: {stats.degreeStudents}</span>
                    <span className="bg-slate-100 px-1.5 py-0.5 rounded">TVET: {stats.tvetStudents}</span>
                  </div>
                </div>
                <UserCheck className="h-10 w-10 text-slate-300" />
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Approved Results</p>
                  <h3 className="text-2xl font-extrabold text-slate-800 mt-1">{stats.resultsApproved}</h3>
                  <p className="text-[10px] text-emerald-600 font-bold mt-2">✓ Verified Academic Ledger</p>
                </div>
                <ShieldCheck className="h-10 w-10 text-emerald-200" />
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Draft Entries</p>
                  <h3 className="text-2xl font-extrabold text-slate-800 mt-1">{stats.resultsPendingReview}</h3>
                  <p className="text-[10px] text-amber-600 font-bold mt-2">⚡ Pending Senate Approval</p>
                </div>
                <AlertTriangle className="h-10 w-10 text-amber-200" />
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Mean Degree CGPA</p>
                  <h3 className="text-2xl font-extrabold text-slate-800 mt-1">{stats.averageGPA || '0.00'}</h3>
                  <p className="text-[10px] text-navy-600 font-bold mt-2" style={{ color: BRAND_NAVY }}>★ Standard Credit Hour Engine</p>
                </div>
                <TrendingUp className="h-10 w-10" style={{ color: BRAND_GOLD }} />
              </div>
            </div>

            {/* PHASE R8: REGISTRAR LINEAR WORKFLOW PIPELINE */}
            <RegistrarWorkflowBar
              filters={workflowFilters}
              onChangeFilters={(f) => setWorkflowFilters(f)}
              campuses={campuses}
              programs={programs}
              courses={courses}
              tvetModules={tvetModules}
              matchingStudentsCount={students.filter(s => {
                if (workflowFilters.campusId !== 'ALL' && s.campusId !== workflowFilters.campusId) return false;
                if (workflowFilters.programId !== 'ALL' && s.programId !== workflowFilters.programId) return false;
                return true;
              }).length}
              matchingResultsCount={resultsList.length}
              draftResultsCount={resultsList.filter(r => r.status === 'DRAFT').length}
              brandNavy={BRAND_NAVY}
              brandGold={BRAND_GOLD}
            />

            {/* PHASE R8: REGISTRAR ACTION TOOLBAR (10 Standard Actions) */}
            <RegistrarActionToolbar
              activeAction={activeAction}
              onSelectAction={(act) => {
                setActiveAction(act);
                if (act === 'SEARCH_STUDENT') {
                  setStudentSearchModalOpen(true);
                }
              }}
              draftCount={resultsList.filter(r => r.status === 'DRAFT').length}
              errorCount={uploadState.globalErrors.length}
              hasActiveImport={uploadState.previewRows.length > 0}
              brandNavy={BRAND_NAVY}
              brandGold={BRAND_GOLD}
            />

            {/* ACTION VIEWPORT 1: REVIEW / APPROVE / DRAFT RESULTS TABLE */}
            {(activeAction === 'REVIEW_RESULTS' || activeAction === 'APPROVE_RESULTS' || activeAction === 'DRAFT_RESULTS') && (
              <RegistrarReviewTable
                rows={activeAction === 'DRAFT_RESULTS' ? resultsList.filter(r => r.status === 'DRAFT') : resultsList}
                selectedIds={selectedResultIds}
                onToggleSelectId={(id) => {
                  setSelectedResultIds(prev => 
                    prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
                  );
                }}
                onSelectAll={(select) => {
                  if (select) {
                    const currentRows = activeAction === 'DRAFT_RESULTS' ? resultsList.filter(r => r.status === 'DRAFT') : resultsList;
                    setSelectedResultIds(currentRows.map(r => r.id));
                  } else {
                    setSelectedResultIds([]);
                  }
                }}
                onApproveSelected={handleApproveSelectedResults}
                onApproveSingle={handleApproveSingleResult}
                onEditResult={(row) => {
                  setSelectedCorrectionResult(row);
                  setCorrectionForm({
                    mark: row.mark,
                    reason: '',
                    type: row.type
                  });
                  setActiveAction('CORRECT_APPROVED');
                }}
                onViewStudentSlip={handleOpenStudentSearch}
                isLoading={loading}
                brandNavy={BRAND_NAVY}
                brandGold={BRAND_GOLD}
              />
            )}

            {/* ACTION VIEWPORT 2: EXCEL BULK IMPORT & PREVIEW */}
            {(activeAction === 'IMPORT_EXCEL' || activeAction === 'PREVIEW_IMPORT') && (
              <div className="space-y-6">
                {/* Excel summary if upload active */}
                {uploadState.summary && (
                  <RegistrarExcelImportSummary
                    summary={{
                      totalStudents: uploadState.summary.totalStudents || uploadState.previewRows.length,
                      totalCoursesOrModules: uploadState.summary.totalCourses || 1,
                      validRecords: uploadState.summary.validRows || uploadState.previewRows.filter((r: any) => r.status === 'VALID').length,
                      warnings: uploadState.summary.warningsCount || uploadState.globalWarnings.length,
                      errors: uploadState.summary.errorsCount || uploadState.globalErrors.length,
                      duplicates: uploadState.summary.duplicatesCount || uploadState.previewRows.filter((r: any) => r.status === 'DUPLICATE').length,
                      conflicts: uploadState.summary.conflictsCount || uploadState.previewRows.filter((r: any) => r.status === 'CONFLICT').length,
                      draftRecords: uploadState.previewRows.length
                    }}
                    filename={uploadState.filename}
                    structureType={uploadState.structureType}
                    brandNavy={BRAND_NAVY}
                    brandGold={BRAND_GOLD}
                  />
                )}

                {/* Upload Form card */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 font-serif flex items-center gap-2">
                        <FileSpreadsheet className="h-4 w-4" style={{ color: BRAND_GOLD }} />
                        Official Registrar Excel File Ingestion
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Accepts Degree Credit-Hour Slips and TVET Continuous Assessment Modules.
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleDownloadSampleTemplate('DEGREE')}
                        className="px-3 py-1.5 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition flex items-center gap-1"
                      >
                        <FileDown className="h-3.5 w-3.5" />
                        Degree Template
                      </button>
                      <button
                        onClick={() => handleDownloadSampleTemplate('TVET')}
                        className="px-3 py-1.5 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition flex items-center gap-1"
                      >
                        <FileDown className="h-3.5 w-3.5" />
                        TVET Template
                      </button>
                    </div>
                  </div>

                  {/* Drag-and-Drop file picker */}
                  <div className="p-6 border-2 border-dashed border-slate-200 hover:border-slate-300 rounded-xl bg-slate-50/50 flex flex-col items-center justify-center text-center">
                    <Upload className="h-8 w-8 text-slate-400 mb-2" />
                    <p className="text-xs font-bold text-slate-700">Drag and drop official Excel workbook (.xlsx, .xls) here</p>
                    <p className="text-[10px] text-slate-400 mt-1">Supports multi-block Institutional format with automated course code detection</p>
                    <label className="mt-4 px-4 py-2 text-xs font-bold text-white rounded-lg cursor-pointer transition shadow-sm" style={{ backgroundColor: BRAND_NAVY }}>
                      Browse Excel File
                      <input
                        type="file"
                        accept=".xlsx,.xls"
                        onChange={handleExcelFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {/* Real sample workbooks quick test */}
                  {sampleWorkbooks.length > 0 && (
                    <div className="pt-3 border-t border-slate-100">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                        Institutional Verification Workbooks (Passed Phase R7):
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {sampleWorkbooks.map((s: any) => (
                          <div key={s.id} className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between">
                            <div>
                              <p className="text-xs font-bold text-slate-800">{s.title}</p>
                              <p className="text-[10px] text-slate-400">{s.type} • {s.filename}</p>
                            </div>
                            <button
                              onClick={() => handleInspectSampleWorkbook(s)}
                              className="px-2.5 py-1 text-xs font-bold text-white rounded bg-slate-800 hover:bg-slate-900 transition"
                            >
                              Load & Verify
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ACTION VIEWPORT 3: VALIDATION ERRORS & AUDIT */}
            {activeAction === 'VALIDATION_ERRORS' && (
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <AlertOctagon className="h-5 w-5 text-red-600" />
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 font-serif">
                    EXCEL INGESTION VALIDATION & CONFLICT REGISTER
                  </h4>
                </div>

                {uploadState.globalErrors.length === 0 && uploadState.globalWarnings.length === 0 ? (
                  <div className="p-8 text-center bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-800">
                    <CheckCircle2 className="h-8 w-8 text-emerald-600 mx-auto mb-2" />
                    <p className="text-sm font-bold">Zero Validation Errors Found</p>
                    <p className="text-xs text-emerald-600 mt-1">All extracted records conform to Ethiopian MoE & HERQA credit and grading standards.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {uploadState.globalErrors.map((err: string, i: number) => (
                      <div key={i} className="p-3 bg-red-50 text-red-800 text-xs rounded-lg border border-red-200 flex items-start gap-2">
                        <X className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                        <div>
                          <strong className="font-bold">Error #{i + 1}:</strong> {err}
                        </div>
                      </div>
                    ))}

                    {uploadState.globalWarnings.map((warn: string, i: number) => (
                      <div key={i} className="p-3 bg-amber-50 text-amber-800 text-xs rounded-lg border border-amber-200 flex items-start gap-2">
                        <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                        <div>
                          <strong className="font-bold">Warning #{i + 1}:</strong> {warn}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ACTION VIEWPORT 4: MANUAL RESULT ENTRY */}
            {activeAction === 'MANUAL_ENTRY' && (
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Plus className="h-5 w-5" style={{ color: BRAND_GOLD }} />
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 font-serif">
                    INDIVIDUAL STUDENT SCORE & GRADE REGISTRATION
                  </h4>
                </div>

                <form onSubmit={(e) => { e.preventDefault(); void handleSaveManualEntry(); }} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Select Student</label>
                    <select
                      value={manualEntry.studentId}
                      onChange={(e) => setManualEntry({ ...manualEntry, studentId: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white"
                      required
                    >
                      <option value="">-- Choose Student --</option>
                      {students.map(s => (
                        <option key={s.id} value={s.id}>{s.fullName} ({s.studentId || s.applicationNumber})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Target Course</label>
                    <select
                      value={manualEntry.courseId}
                      onChange={(e) => setManualEntry({ ...manualEntry, courseId: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white"
                    >
                      <option value="">-- Select Course --</option>
                      {courses.map(c => (
                        <option key={c.id} value={c.id}>{c.code} - {typeof c.name === 'object' ? ((c.name as any)?.en || (c.name as any)?.om || (c.name as any)?.am || c.id) : c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Raw Mark (0 - 100)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={manualEntry.mark}
                      onChange={(e) => setManualEntry({ ...manualEntry, mark: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-mono font-bold"
                    />
                  </div>

                  <div className="sm:col-span-3 flex justify-end">
                    <button
                      type="submit"
                      className="px-6 py-2 text-xs font-bold text-white rounded-lg transition shadow-sm"
                      style={{ backgroundColor: BRAND_NAVY }}
                    >
                      Commit & Register Mark
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* ACTION VIEWPORT 5: CORRECT APPROVED RESULT */}
            {activeAction === 'CORRECT_APPROVED' && (
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <History className="h-5 w-5 text-amber-600" />
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 font-serif">
                    AUDITED POST-APPROVAL GRADE CORRECTION & SUPERSEDE ENGINE
                  </h4>
                </div>

                {selectedCorrectionResult ? (
                  <form onSubmit={handleApplyGradeCorrection} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-4">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Student</span>
                        <p className="font-bold text-slate-900">{selectedCorrectionResult.studentName}</p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Course / Module</span>
                        <p className="font-bold text-slate-900">{selectedCorrectionResult.courseCode}</p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Current Mark</span>
                        <p className="font-mono font-bold text-slate-900">{selectedCorrectionResult.mark}% ({selectedCorrectionResult.grade})</p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Status</span>
                        <p className="font-bold text-emerald-700">APPROVED LEDGER</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">New Corrected Mark (0 - 100):</label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={correctionForm.mark}
                          onChange={(e) => setCorrectionForm({ ...correctionForm, mark: Number(e.target.value) })}
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white font-mono font-bold"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">Mandatory Audit Justification / Reason:</label>
                        <input
                          type="text"
                          placeholder="e.g. Senate review approval ref #SR-2026-88"
                          value={correctionForm.reason}
                          onChange={(e) => setCorrectionForm({ ...correctionForm, reason: e.target.value })}
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                          required
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedCorrectionResult(null)}
                        className="px-4 py-2 text-xs font-bold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-100"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 text-xs font-bold text-white rounded-lg transition shadow-sm bg-amber-600 hover:bg-amber-700"
                      >
                        Execute Audited Correction
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="p-8 text-center text-slate-400 text-xs">
                    Select any approved result from the Review Table (#6) and click "Correct" to initiate an audited override.
                  </div>
                )}
              </div>
            )}

            {/* ACTION VIEWPORT 6: GENERATE GRADE REPORT */}
            {activeAction === 'GENERATE_GRADE_REPORT' && (
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <FileText className="h-5 w-5" style={{ color: BRAND_GOLD }} />
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 font-serif">
                    OFFICIAL SEMESTER GRADE REPORT GENERATOR
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {students.slice(0, 12).map(s => (
                    <div key={s.id} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-slate-900">{s.fullName}</p>
                        <p className="text-[10px] text-slate-400 font-mono">{s.studentId || s.applicationNumber} • {s.studyLevel}</p>
                      </div>
                      <button
                        onClick={() => handleOpenGradeReport(s.id, workflowFilters.academicYear, workflowFilters.semester)}
                        className="px-3 py-1.5 text-xs font-bold text-white rounded-lg transition flex items-center gap-1 shadow-2xs"
                        style={{ backgroundColor: BRAND_NAVY }}
                      >
                        <Printer className="h-3.5 w-3.5" />
                        Generate
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recent audit trails and Excel logs */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Excel Imports */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <h4 className="text-sm font-bold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-3 mb-4 flex items-center gap-2">
                  <FileSpreadsheet className="h-4 w-4" style={{ color: BRAND_GOLD }} />
                  Recent Excel Bulk Imports
                </h4>
                {stats.recentImports?.length === 0 ? (
                  <p className="text-xs text-slate-400 py-6 text-center font-medium">No recent Excel imports recorded in this session.</p>
                ) : (
                  <div className="space-y-3">
                    {stats.recentImports?.map((imp: any) => (
                      <div key={imp.id} className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-between">
                        <div>
                          <p className="text-xs font-bold text-slate-700">{imp.filename}</p>
                          <p className="text-[10px] text-slate-400 font-medium mt-1">
                            Year: {imp.academicYear} | Sem: {imp.semester} | Posted by {imp.importedBy}
                          </p>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                          imp.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {imp.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Grade Corrections audit */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <h4 className="text-sm font-bold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-3 mb-4 flex items-center gap-2">
                  <History className="h-4 w-4" style={{ color: BRAND_GOLD }} />
                  Audited Grade Overwrites & Corrections
                </h4>
                {stats.recentCorrections?.length === 0 ? (
                  <p className="text-xs text-slate-400 py-6 text-center font-medium">No audited corrections registered yet. Immutable history pristine.</p>
                ) : (
                  <div className="space-y-3">
                    {stats.recentCorrections?.map((log: any) => (
                      <div key={log.id} className="p-3 bg-red-50/50 rounded-lg border border-red-100/50">
                        <div className="flex justify-between">
                          <span className="text-[10px] font-bold text-red-800 uppercase tracking-wide">GRADE_CORRECTED</span>
                          <span className="text-[9px] text-slate-400 font-bold">{new Date(log.timestamp).toLocaleDateString()}</span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1.5 font-medium">{log.details}</p>
                        <p className="text-[10px] text-slate-400 font-bold mt-1">Responsible Officer: {log.adminName}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB: COURSE REGISTRATIONS */}
        {activeTab === 'COURSE_REGS' && (
          <RegistrarCourseRegistrationManager
            courses={courses}
            sections={[]}
            students={students}
            campuses={campuses}
            onRefresh={loadAllData}
          />
        )}

        {/* TAB: ASSESSMENT ENGINE */}
        {activeTab === 'ASSESSMENTS' && (
          <RegistrarAssessmentManager
            courses={courses}
            sections={[]}
            students={students}
            onRefresh={loadAllData}
          />
        )}

        {/* TAB 2: EDIT CONFIG GRADE SCALES */}
        {activeTab === 'GRADE_SCALE' && (
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6" id="grade-scale-tab">
            <div>
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Calculator className="h-5 w-5" style={{ color: BRAND_GOLD }} />
                MoE Harmonized Grading Scale Configurations
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Configure the range mappings for continuous assessment. These parameters control automatic letter conversions.
              </p>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-600">Letter Grade</th>
                    <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-600">Min Raw Mark</th>
                    <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-600">Max Raw Mark</th>
                    <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-600">Grade Point (GP)</th>
                    <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-600">Academic Status</th>
                    <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-600">Description / Label</th>
                    <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-600 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {editingGradeScales.map((scale, idx) => (
                    <tr key={scale.id} className="hover:bg-slate-50">
                      <td className="px-4 py-2">
                        <input
                          type="text"
                          value={scale.letter}
                          onChange={(e) => {
                            const copy = [...editingGradeScales];
                            copy[idx].letter = e.target.value.toUpperCase();
                            setEditingGradeScales(copy);
                          }}
                          className="w-16 px-2 py-1 text-xs border border-slate-200 rounded text-center font-extrabold focus:outline-none focus:ring-1 focus:ring-slate-400"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <input
                          type="number"
                          value={scale.minMark}
                          onChange={(e) => {
                            const copy = [...editingGradeScales];
                            copy[idx].minMark = Number(e.target.value);
                            setEditingGradeScales(copy);
                          }}
                          className="w-20 px-2 py-1 text-xs border border-slate-200 rounded text-center focus:outline-none focus:ring-1 focus:ring-slate-400"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <input
                          type="number"
                          value={scale.maxMark}
                          onChange={(e) => {
                            const copy = [...editingGradeScales];
                            copy[idx].maxMark = Number(e.target.value);
                            setEditingGradeScales(copy);
                          }}
                          className="w-20 px-2 py-1 text-xs border border-slate-200 rounded text-center focus:outline-none focus:ring-1 focus:ring-slate-400"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <input
                          type="number"
                          step="0.01"
                          value={scale.gradePoint}
                          onChange={(e) => {
                            const copy = [...editingGradeScales];
                            copy[idx].gradePoint = Number(e.target.value);
                            setEditingGradeScales(copy);
                          }}
                          className="w-20 px-2 py-1 text-xs border border-slate-200 rounded text-center focus:outline-none focus:ring-1 focus:ring-slate-400"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <select
                          value={scale.status}
                          onChange={(e) => {
                            const copy = [...editingGradeScales];
                            copy[idx].status = e.target.value;
                            setEditingGradeScales(copy);
                          }}
                          className="px-2 py-1 text-xs border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-slate-400"
                        >
                          <option value="PASS">PASS</option>
                          <option value="CONDITIONAL">CONDITIONAL</option>
                          <option value="FAIL">FAIL</option>
                        </select>
                      </td>
                      <td className="px-4 py-2">
                        <input
                          type="text"
                          value={scale.description}
                          onChange={(e) => {
                            const copy = [...editingGradeScales];
                            copy[idx].description = e.target.value;
                            setEditingGradeScales(copy);
                          }}
                          className="w-full min-w-[150px] px-2 py-1 text-xs border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-slate-400"
                        />
                      </td>
                      <td className="px-4 py-2 text-center">
                        <button
                          onClick={() => handleRemoveGradeScaleRow(scale.id)}
                          className="text-red-500 hover:text-red-700 transition"
                        >
                          <Trash2 className="h-4 w-4 mx-auto" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-between items-center border-t border-slate-100 pt-4">
              <button
                onClick={handleAddGradeScaleRow}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-lg transition"
              >
                <Plus className="h-4 w-4" />
                Add Grade Level Row
              </button>

              <button
                onClick={handleSaveGradeScales}
                className="px-5 py-2 text-xs font-bold text-white rounded-lg transition flex items-center gap-1.5"
                style={{ backgroundColor: BRAND_NAVY }}
              >
                <Check className="h-4 w-4 text-white" />
                Save Grading Schema
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: COURSES & MODULES CONFIGURATION */}
        {activeTab === 'COURSES' && (
          <div className="space-y-6" id="courses-modules-tab">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="h-5 w-5" style={{ color: BRAND_GOLD }} />
                Register New Course / TVET Module
              </h3>
              
              <form onSubmit={handleCreateCourse} className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Academic Level Target</label>
                  <select
                    value={courseForm.type}
                    onChange={(e) => setCourseForm({ ...courseForm, type: e.target.value as any })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-400"
                  >
                    <option value="DEGREE">Degree Credit-Hour based Course</option>
                    <option value="TVET">TVET Level-based Module</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Course/Module Code</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ACCT-111"
                    value={courseForm.code}
                    onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Course/Module Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Principles of Accounting I"
                    value={courseForm.name}
                    onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Assigned Program</label>
                  <select
                    value={courseForm.programId}
                    onChange={(e) => setCourseForm({ ...courseForm, programId: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-400"
                  >
                    {programs.map(p => (
                      <option key={p.id} value={p.id}>{renderText(p.name, p.id)} ({p.studyLevel})</option>
                    ))}
                  </select>
                </div>

                {courseForm.type === 'DEGREE' ? (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Credit Hours</label>
                      <input
                        type="number"
                        min="1"
                        max="6"
                        value={courseForm.creditHours}
                        onChange={(e) => setCourseForm({ ...courseForm, creditHours: Number(e.target.value) })}
                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Department</label>
                      <input
                        type="text"
                        placeholder="e.g. Accounting & Finance"
                        value={courseForm.department}
                        onChange={(e) => setCourseForm({ ...courseForm, department: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-400"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Theory Training Hours</label>
                      <input
                        type="number"
                        value={courseForm.theoryHours}
                        onChange={(e) => setCourseForm({ ...courseForm, theoryHours: Number(e.target.value) })}
                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Practical Hours</label>
                      <input
                        type="number"
                        value={courseForm.practicalHours}
                        onChange={(e) => setCourseForm({ ...courseForm, practicalHours: Number(e.target.value) })}
                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-400"
                      />
                    </div>
                  </>
                )}

                <div className="md:col-span-3 flex justify-end pt-2">
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-bold text-white rounded-lg transition"
                    style={{ backgroundColor: BRAND_NAVY }}
                  >
                    Register Academic Course / Module
                  </button>
                </div>
              </form>
            </div>

            {/* List current registered courses/modules */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Degree list */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 mb-4">Degree Academic Courses ({courses.length})</h4>
                <div className="overflow-x-auto border border-slate-100 rounded-lg">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-[10px] uppercase font-bold">
                        <th className="px-3 py-2">Code</th>
                        <th className="px-3 py-2">Name</th>
                        <th className="px-3 py-2 text-center">Credits</th>
                        <th className="px-3 py-2">Program</th>
                        <th className="px-3 py-2 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody className="text-xs divide-y divide-slate-100 font-medium">
                      {courses.map(c => (
                        <tr key={c.id} className="hover:bg-slate-50">
                          <td className="px-3 py-2 font-bold text-slate-800">{c.code}</td>
                          <td className="px-3 py-2 text-slate-600">{typeof c.name === 'object' ? ((c.name as any)?.en || (c.name as any)?.om || (c.name as any)?.am || c.id) : c.name}</td>
                          <td className="px-3 py-2 text-center font-bold">{c.creditHours}</td>
                          <td className="px-3 py-2 text-[10px] text-slate-400">{(programs.find(p => p.id === c.programId)?.name?.en || c.programId)}</td>
                          <td className="px-3 py-2 text-center">
                            <button onClick={() => handleDeleteCourse(c.id, 'DEGREE')} className="text-red-500 hover:text-red-700">
                              <Trash2 className="h-3.5 w-3.5 mx-auto" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* TVET list */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 mb-4">TVET Competency Modules ({tvetModules.length})</h4>
                <div className="overflow-x-auto border border-slate-100 rounded-lg">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-[10px] uppercase font-bold">
                        <th className="px-3 py-2">Code</th>
                        <th className="px-3 py-2">Name</th>
                        <th className="px-3 py-2 text-center">Total Hours</th>
                        <th className="px-3 py-2">Program</th>
                        <th className="px-3 py-2 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody className="text-xs divide-y divide-slate-100 font-medium">
                      {tvetModules.map(m => (
                        <tr key={m.id} className="hover:bg-slate-50">
                          <td className="px-3 py-2 font-bold text-slate-800">{m.code}</td>
                          <td className="px-3 py-2 text-slate-600">{typeof m.name === 'object' ? ((m.name as any)?.en || (m.name as any)?.om || (m.name as any)?.am || m.id) : m.name}</td>
                          <td className="px-3 py-2 text-center font-bold">{m.totalHours} Hrs</td>
                          <td className="px-3 py-2 text-[10px] text-slate-400">{(programs.find(p => p.id === m.programId)?.name?.en || m.programId)}</td>
                          <td className="px-3 py-2 text-center">
                            <button onClick={() => handleDeleteCourse(m.id, 'TVET')} className="text-red-500 hover:text-red-700">
                              <Trash2 className="h-3.5 w-3.5 mx-auto" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: EXCEL BULK UPLOAD */}
        {activeTab === 'BULK_IMPORT' && (
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6" id="bulk-import-tab">
            <div>
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <FileSpreadsheet className="h-5 w-5" style={{ color: BRAND_GOLD }} />
                Excel Results Bulk Importer
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Upload continuous assessment grades using standard format templates. Results are immediately verified against program courses.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-lg border border-slate-150">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Target Program</label>
                <select
                  value={uploadState.programId}
                  onChange={(e) => setUploadState({ ...uploadState, programId: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-lg focus:outline-none"
                >
                  {programs.map(p => (
                    <option key={p.id} value={p.id}>{renderText(p.name, p.id)} ({p.studyLevel})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Academic Year</label>
                <select
                  value={uploadState.academicYear}
                  onChange={(e) => setUploadState({ ...uploadState, academicYear: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-lg focus:outline-none"
                >
                  <option value="2025/2026">2025/2026</option>
                  <option value="2026/2027">2026/2027</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Semester / period</label>
                <select
                  value={uploadState.semester}
                  onChange={(e) => setUploadState({ ...uploadState, semester: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-lg focus:outline-none"
                >
                  <option value="1">Semester 1</option>
                  <option value="2">Semester 2</option>
                  <option value="3">Semester 3 (Kiremt)</option>
                </select>
              </div>

              <div className="flex items-end justify-between">
                <button
                  onClick={() => handleDownloadSampleTemplate('DEGREE')}
                  className="flex items-center gap-1 px-3 py-2 text-xs font-bold bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg transition"
                >
                  <FileDown className="h-3.5 w-3.5" />
                  Template (Degree)
                </button>
                <button
                  onClick={() => handleDownloadSampleTemplate('TVET')}
                  className="flex items-center gap-1 px-3 py-2 text-xs font-bold bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg transition"
                >
                  <FileDown className="h-3.5 w-3.5" />
                  Template (TVET)
                </button>
              </div>
            </div>

            {/* Real Institutional Registrar Workbooks Quick Test & Preview */}
            <div className="p-4 bg-navy-50 rounded-xl border border-navy-100/80 bg-slate-50/80">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-amber-600" />
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      Real Institutional Registrar Workbooks (Phase R6 Format Support)
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Institutional Student Slips & Grade Reports with multi-student blocks, previous grades, TVET hours & credit hour calculations.
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200 self-start sm:self-auto">
                  Block Structure Parser Active
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {sampleWorkbooks.map((wb, idx) => (
                  <div key={idx} className="p-3.5 bg-white rounded-lg border border-slate-200 hover:border-slate-300 transition shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded ${
                          wb.type === 'TVET_TIME_BASED' ? 'bg-indigo-100 text-indigo-800' : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {wb.type === 'TVET_TIME_BASED' ? 'TVET Level II-IV' : 'Degree Credit Hour'}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">2018 Batch</span>
                      </div>
                      <h5 className="text-xs font-bold text-slate-800 mt-1">{wb.title}</h5>
                      <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">{wb.description}</p>
                    </div>

                    <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[9px] font-mono text-slate-400 truncate max-w-[160px]">{wb.filename}</span>
                      <button
                        onClick={() => handleInspectSampleWorkbook(wb)}
                        className="px-3 py-1.5 text-xs font-bold text-white rounded-lg transition flex items-center gap-1 shadow-sm"
                        style={{ backgroundColor: BRAND_NAVY }}
                      >
                        <Sparkles className="h-3 w-3 text-amber-400" />
                        Inspect & Preview
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Dropzone File Selector */}
            <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center bg-slate-50 hover:bg-slate-100 transition relative">
              <input
                type="file"
                accept=".xlsx, .xls"
                onChange={handleExcelFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <Upload className="h-10 w-10 mx-auto text-slate-400 mb-3" />
              <p className="text-sm font-bold text-slate-700">
                {uploadState.filename ? `Selected: ${uploadState.filename}` : 'Drag & Drop your Excel workbook file or Click to browse'}
              </p>
              <p className="text-xs text-slate-400 mt-1">Accepts both Institutional Student Slip Blocks and Standard Continuous Score Spreadsheets (.xlsx)</p>
            </div>

            {uploadState.base64File && !uploadState.success && (
              <div className="flex justify-end">
                <button
                  onClick={handlePostExcelImport}
                  className="px-5 py-2 text-xs font-bold text-white rounded-lg transition flex items-center gap-1.5"
                  style={{ backgroundColor: BRAND_NAVY }}
                >
                  <Sparkles className="h-4 w-4" />
                  Process & Run Validation Dry-Run
                </button>
              </div>
            )}

            {/* Verification Pre-Import Preview List */}
            {uploadState.success && (
              <div className="space-y-5 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-extrabold uppercase text-slate-800 tracking-wider flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-emerald-600" />
                      Phase R6 — Dry-Run Safety Verification Report
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">Pre-flight calculations performed by OL-BRIGHT MoE Engine without modifying production database records.</p>
                  </div>
                  <span className="px-3 py-1 bg-slate-100 text-slate-700 text-xs font-bold rounded-lg border border-slate-200">
                    File: {uploadState.filename}
                  </span>
                </div>

                {/* 8-Metric Verification Matrix */}
                {uploadState.summary && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
                    <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-center">
                      <p className="text-[10px] font-bold uppercase text-slate-400">Total Rows</p>
                      <p className="text-lg font-black text-slate-800 mt-0.5">{uploadState.summary.totalExcelRows}</p>
                    </div>
                    <div className="bg-emerald-50 p-2.5 rounded-lg border border-emerald-200 text-center">
                      <p className="text-[10px] font-bold uppercase text-emerald-700">Valid</p>
                      <p className="text-lg font-black text-emerald-800 mt-0.5">{uploadState.summary.validRows}</p>
                    </div>
                    <div className={`p-2.5 rounded-lg border text-center ${uploadState.summary.errorRows > 0 ? 'bg-red-50 border-red-200' : 'bg-slate-50 border-slate-200'}`}>
                      <p className={`text-[10px] font-bold uppercase ${uploadState.summary.errorRows > 0 ? 'text-red-700' : 'text-slate-400'}`}>Errors</p>
                      <p className={`text-lg font-black mt-0.5 ${uploadState.summary.errorRows > 0 ? 'text-red-800' : 'text-slate-500'}`}>{uploadState.summary.errorRows}</p>
                    </div>
                    <div className={`p-2.5 rounded-lg border text-center ${uploadState.summary.warningRows > 0 ? 'bg-amber-50 border-amber-200' : 'bg-slate-50 border-slate-200'}`}>
                      <p className={`text-[10px] font-bold uppercase ${uploadState.summary.warningRows > 0 ? 'text-amber-700' : 'text-slate-400'}`}>Warnings</p>
                      <p className={`text-lg font-black mt-0.5 ${uploadState.summary.warningRows > 0 ? 'text-amber-800' : 'text-slate-500'}`}>{uploadState.summary.warningRows}</p>
                    </div>
                    <div className={`p-2.5 rounded-lg border text-center ${uploadState.summary.duplicateRows > 0 ? 'bg-orange-50 border-orange-200' : 'bg-slate-50 border-slate-200'}`}>
                      <p className={`text-[10px] font-bold uppercase ${uploadState.summary.duplicateRows > 0 ? 'text-orange-700' : 'text-slate-400'}`}>Duplicates</p>
                      <p className={`text-lg font-black mt-0.5 ${uploadState.summary.duplicateRows > 0 ? 'text-orange-800' : 'text-slate-500'}`}>{uploadState.summary.duplicateRows}</p>
                    </div>
                    <div className="bg-blue-50 p-2.5 rounded-lg border border-blue-200 text-center">
                      <p className="text-[10px] font-bold uppercase text-blue-700">Existing In DB</p>
                      <p className="text-lg font-black text-blue-800 mt-0.5">{uploadState.summary.existingResultsCount}</p>
                    </div>
                    <div className="bg-indigo-50 p-2.5 rounded-lg border border-indigo-200 text-center">
                      <p className="text-[10px] font-bold uppercase text-indigo-700">New Results</p>
                      <p className="text-lg font-black text-indigo-800 mt-0.5">{uploadState.summary.newResultsCount}</p>
                    </div>
                    <div className={`p-2.5 rounded-lg border text-center ${uploadState.summary.conflictsCount > 0 ? 'bg-rose-100 border-rose-300 ring-1 ring-rose-400' : 'bg-slate-50 border-slate-200'}`}>
                      <p className={`text-[10px] font-bold uppercase ${uploadState.summary.conflictsCount > 0 ? 'text-rose-800 font-extrabold' : 'text-slate-400'}`}>Conflicts</p>
                      <p className={`text-lg font-black mt-0.5 ${uploadState.summary.conflictsCount > 0 ? 'text-rose-900' : 'text-slate-500'}`}>{uploadState.summary.conflictsCount}</p>
                    </div>
                  </div>
                )}

                {/* 15-Point Institutional Registrar Compliance Matrix */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 mb-2.5">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    Phase R6 — Institutional Excel Import 15-Point Verification Matrix
                  </h5>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-[11px]">
                    <div className="p-2 bg-white rounded border border-slate-150">
                      <span className="font-bold text-slate-800">1. Workbook Structure:</span>
                      <p className="text-slate-500 font-mono mt-0.5">{uploadState.structureType || 'BLOCK_STRUCTURE'} detected & validated</p>
                    </div>
                    <div className="p-2 bg-white rounded border border-slate-150">
                      <span className="font-bold text-slate-800">2. Student & Semester Blocks:</span>
                      <p className="text-slate-500 font-mono mt-0.5">{uploadState.summary?.studentsDetectedCount || 0} students isolated across blocks</p>
                    </div>
                    <div className="p-2 bg-white rounded border border-slate-150">
                      <span className="font-bold text-slate-800">3. Degree vs TVET Logic:</span>
                      <p className="text-slate-500 font-mono mt-0.5">{uploadState.filename.includes('HNS') ? 'TVET Time-Based (Theory/Prac/OJT)' : 'Degree Credit Hour (Weighted GPA)'}</p>
                    </div>
                    <div className="p-2 bg-white rounded border border-slate-150">
                      <span className="font-bold text-slate-800">4. Raw Marks vs Grades:</span>
                      <p className="text-slate-500 font-mono mt-0.5">Raw marks parsed & recalculated using OL-BRIGHT Harmonized Engine</p>
                    </div>
                    <div className="p-2 bg-white rounded border border-slate-150">
                      <span className="font-bold text-slate-800">5. Safety & Conflicts:</span>
                      <p className="text-slate-500 font-mono mt-0.5">{uploadState.summary?.conflictsCount || 0} conflicts, {uploadState.summary?.duplicateRows || 0} duplicates flagged</p>
                    </div>
                    <div className="p-2 bg-white rounded border border-slate-150">
                      <span className="font-bold text-slate-800">6. Two-Stage Approvals:</span>
                      <p className="text-slate-500 font-mono mt-0.5">Draft stage preserves audit trail before final Senate approval</p>
                    </div>
                  </div>
                </div>

                {/* Sample Student Slips Preview extracted from Workbook */}
                {uploadState.samples && uploadState.samples.length > 0 && (
                  <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h5 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                          <BookOpen className="h-4 w-4 text-amber-600" />
                          Institutional Student Slip Samples (Extracted from "{uploadState.filename}")
                        </h5>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Click any extracted student slip to preview exact block structure, courses, marks, credit hours, and calculated SGPA.
                        </p>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                        {uploadState.samples.length} Sample Slips
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {uploadState.samples.map((sample: any, sIdx: number) => (
                        <div
                          key={sIdx}
                          onClick={() => setSelectedSampleSlip(sample)}
                          className={`p-3 rounded-lg border cursor-pointer transition ${
                            selectedSampleSlip?.studentId === sample.studentId
                              ? 'border-navy-600 bg-slate-50 ring-1 ring-slate-400'
                              : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono font-bold text-slate-500">{sample.studentId}</span>
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-700">
                              {sample.courses?.length || 0} Courses
                            </span>
                          </div>
                          <p className="text-xs font-bold text-slate-800 mt-1 truncate">{sample.fullName}</p>
                          <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-slate-100 text-[10px] text-slate-500">
                            <span>SGPA: <strong className="text-slate-800 font-mono">{sample.computedSGPA ? sample.computedSGPA.toFixed(2) : 'N/A'}</strong></span>
                            <span className="text-navy-700 font-bold" style={{ color: BRAND_NAVY }}>Click to inspect →</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Selected Sample Slip Detail Box */}
                    {selectedSampleSlip && (
                      <div className="mt-4 p-5 bg-slate-50 rounded-xl border border-slate-200 space-y-4">
                        <div className="flex items-start justify-between border-b border-slate-200 pb-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <Award className="h-5 w-5" style={{ color: BRAND_NAVY }} />
                              <h6 className="text-xs font-black uppercase tracking-wider text-slate-900">
                                OL-BRIGHT International College — Official Student Grade Slip
                              </h6>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-1 text-xs mt-2 text-slate-600">
                              <div><span className="text-slate-400 font-bold">Student Name:</span> <strong>{selectedSampleSlip.fullName}</strong></div>
                              <div><span className="text-slate-400 font-bold">Student ID:</span> <strong>{selectedSampleSlip.studentId}</strong></div>
                              <div><span className="text-slate-400 font-bold">Academic Year:</span> <strong>{selectedSampleSlip.academicYear || uploadState.academicYear}</strong></div>
                              <div><span className="text-slate-400 font-bold">Semester:</span> <strong>{selectedSampleSlip.semester || uploadState.semester}</strong></div>
                            </div>
                          </div>
                          <button
                            onClick={() => setSelectedSampleSlip(null)}
                            className="text-xs font-bold text-slate-400 hover:text-slate-600"
                          >
                            ✕ Close Slip
                          </button>
                        </div>

                        {/* Courses in this slip */}
                        <div className="overflow-x-auto border border-slate-200 rounded-lg bg-white">
                          <table className="w-full text-left text-xs">
                            <thead>
                              <tr className="bg-slate-100 border-b border-slate-200 text-[10px] font-bold text-slate-600 uppercase">
                                <th className="px-3 py-2">No</th>
                                <th className="px-3 py-2">Course / Module Title</th>
                                <th className="px-3 py-2">Code</th>
                                <th className="px-3 py-2 text-center">Credit / Hours</th>
                                <th className="px-3 py-2 text-center">Raw Mark</th>
                                <th className="px-3 py-2 text-center">Previous Grade</th>
                                <th className="px-3 py-2 text-center">Harmonized Grade</th>
                                <th className="px-3 py-2 text-center">Grade Point</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {selectedSampleSlip.courses?.map((c: any, cIdx: number) => (
                                <tr key={cIdx} className="hover:bg-slate-50">
                                  <td className="px-3 py-2 text-slate-400 font-mono">{cIdx + 1}</td>
                                  <td className="px-3 py-2 font-medium text-slate-800">{c.courseTitle}</td>
                                  <td className="px-3 py-2 font-bold font-mono text-slate-600">{c.courseCode}</td>
                                  <td className="px-3 py-2 text-center font-bold">{c.creditOrHours}</td>
                                  <td className="px-3 py-2 text-center font-bold text-slate-800">{c.rawMark}%</td>
                                  <td className="px-3 py-2 text-center text-slate-400">{c.previousGrade || '—'}</td>
                                  <td className="px-3 py-2 text-center">
                                    <span className="px-2 py-0.5 rounded font-bold bg-slate-100 text-slate-800">
                                      {c.calculatedGrade}
                                    </span>
                                  </td>
                                  <td className="px-3 py-2 text-center font-bold text-slate-700">{c.gradePoint?.toFixed(2)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        {/* Slip calculation summary footer */}
                        <div className="flex flex-wrap items-center justify-between p-3 bg-white rounded-lg border border-slate-200 text-xs">
                          <div className="flex gap-4">
                            <span>Total Credits: <strong>{selectedSampleSlip.totalCreditHours}</strong></span>
                            <span>Total Grade Points: <strong>{selectedSampleSlip.totalGradePoints?.toFixed(2)}</strong></span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-slate-500 font-bold uppercase">Computed SGPA:</span>
                            <span className="px-2.5 py-1 rounded bg-slate-900 text-white font-mono font-bold text-sm">
                              {selectedSampleSlip.computedSGPA ? selectedSampleSlip.computedSGPA.toFixed(2) : '0.00'}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Filter Tabs */}
                <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                  <span className="text-xs font-bold text-slate-500 mr-2">Filter View:</span>
                  {(['ALL', 'VALID', 'ERROR', 'WARNING', 'DUPLICATE', 'CONFLICT'] as const).map(tab => (
                    <button
                      key={tab}
                      onClick={() => setPreviewFilter(tab)}
                      className={`px-3 py-1 text-xs font-bold rounded-lg transition ${
                        previewFilter === tab
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {tab === 'ALL' && `All Rows (${uploadState.previewRows.length})`}
                      {tab === 'VALID' && `Valid (${uploadState.previewRows.filter(r => r.errors.length === 0 && !r.isConflict).length})`}
                      {tab === 'ERROR' && `Errors (${uploadState.previewRows.filter(r => r.errors.length > 0).length})`}
                      {tab === 'WARNING' && `Warnings (${uploadState.previewRows.filter(r => r.warnings.length > 0).length})`}
                      {tab === 'DUPLICATE' && `Duplicates (${uploadState.previewRows.filter(r => r.isDuplicate).length})`}
                      {tab === 'CONFLICT' && `Conflicts (${uploadState.previewRows.filter(r => r.isConflict).length})`}
                    </button>
                  ))}
                </div>

                {uploadState.globalErrors.length > 0 && (
                  <div className="p-3 bg-red-50 text-red-800 text-xs border border-red-200 rounded-lg">
                    <p className="font-bold">Missing spreadsheet metadata rows:</p>
                    <ul className="list-disc pl-4 mt-1">
                      {uploadState.globalErrors.map((err, i) => <li key={i}>{err}</li>)}
                    </ul>
                  </div>
                )}

                {/* Results Table */}
                <div className="overflow-x-auto border border-slate-200 rounded-lg max-h-96">
                  <table className="w-full text-left">
                    <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold z-10">
                      <tr>
                        <th className="px-4 py-3">Row</th>
                        <th className="px-4 py-3">Student ID</th>
                        <th className="px-4 py-3">Student Name</th>
                        <th className="px-4 py-3">Course / Module</th>
                        <th className="px-4 py-3 text-center">Raw Mark</th>
                        <th className="px-4 py-3 text-center">Calculated Grade</th>
                        <th className="px-4 py-3 text-center">Grade Point</th>
                        <th className="px-4 py-3">Database Match / Status</th>
                        <th className="px-4 py-3">Validation Report</th>
                      </tr>
                    </thead>
                    <tbody className="text-xs divide-y divide-slate-100 font-medium">
                      {uploadState.previewRows
                        .filter(r => {
                          if (previewFilter === 'VALID') return r.errors.length === 0 && !r.isConflict;
                          if (previewFilter === 'ERROR') return r.errors.length > 0;
                          if (previewFilter === 'WARNING') return r.warnings.length > 0;
                          if (previewFilter === 'DUPLICATE') return r.isDuplicate;
                          if (previewFilter === 'CONFLICT') return r.isConflict;
                          return true;
                        })
                        .map((row, idx) => (
                          <tr key={idx} className={`hover:bg-slate-50/80 ${row.isConflict ? 'bg-rose-50/50' : row.errors.length > 0 ? 'bg-red-50/30' : ''}`}>
                            <td className="px-4 py-2.5 text-slate-400 font-mono">#{row.rowNumber}</td>
                            <td className="px-4 py-2.5 font-bold text-slate-800">{row.studentId}</td>
                            <td className="px-4 py-2.5 text-slate-700">{row.fullName}</td>
                            <td className="px-4 py-2.5 font-bold text-slate-600">{row.courseCode}</td>
                            <td className="px-4 py-2.5 text-center font-bold text-slate-800">{row.mark}%</td>
                            <td className="px-4 py-2.5 text-center">
                              <span className="px-2 py-0.5 rounded font-bold bg-slate-100 text-slate-800">{row.calculatedGrade}</span>
                            </td>
                            <td className="px-4 py-2.5 text-center font-bold">{row.gradePoint?.toFixed(2)}</td>
                            <td className="px-4 py-2.5">
                              {row.isExisting ? (
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  row.existingStatus === 'APPROVED' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                                }`}>
                                  Existing DB: {row.existingMark}% ({row.existingStatus})
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                  New Record
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-2.5">
                              {row.isConflict ? (
                                <span className="text-rose-700 font-bold flex items-center gap-1">
                                  <AlertTriangle className="h-3.5 w-3.5 flex-shrink-0" />
                                  CONFLICT: DB Mark is {row.existingMark}%, Excel is {row.mark}%
                                </span>
                              ) : row.errors.length > 0 ? (
                                <span className="text-red-600 font-bold flex items-center gap-1">
                                  <X className="h-3.5 w-3.5 flex-shrink-0" />
                                  {row.errors[0]}
                                </span>
                              ) : row.warnings.length > 0 ? (
                                <span className="text-amber-600 font-bold flex items-center gap-1">
                                  <AlertTriangle className="h-3.5 w-3.5 flex-shrink-0" />
                                  {row.warnings[0]}
                                </span>
                              ) : (
                                <span className="text-emerald-600 font-bold flex items-center gap-1">
                                  <Check className="h-3.5 w-3.5 flex-shrink-0" />
                                  Ready
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>

                {/* Conflict Notice if any */}
                {uploadState.summary?.conflictsCount > 0 && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800 flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-rose-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Conflicting Approved Results Detected ({uploadState.summary.conflictsCount})</p>
                      <p className="mt-0.5 text-rose-700">The spreadsheet contains results for students who already have APPROVED marks in the database that differ. In accordance with Rule #9, conflicting records are preserved and cannot be silently overwritten without Registrar/Senate grade correction authorization.</p>
                    </div>
                  </div>
                )}

                {/* 2-Stage Action Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => setUploadState(prev => ({ ...prev, success: false, previewRows: [], summary: null }))}
                    className="px-4 py-2 text-xs font-bold border border-slate-200 bg-white rounded-lg hover:bg-slate-50 transition"
                  >
                    Reset & Reupload
                  </button>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleCommitDraftImport}
                      className="px-4 py-2 text-xs font-bold text-slate-700 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-lg transition flex items-center gap-1.5"
                    >
                      <History className="h-3.5 w-3.5 text-amber-800" />
                      Stage 1: Import as DRAFT (Review Ledger)
                    </button>
                    <button
                      onClick={handleApproveExcelImport}
                      className="px-5 py-2 text-xs font-bold text-white rounded-lg transition flex items-center gap-1.5 shadow-sm"
                      style={{ backgroundColor: BRAND_NAVY }}
                    >
                      <Check className="h-4 w-4 text-emerald-400" />
                      Stage 2: Approve & Recalculate Semester GPAs
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: MANUAL GRADE ENTRY */}
        {activeTab === 'MANUAL_ENTRY' && (
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6" id="manual-entry-tab">
            <div>
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Plus className="h-5 w-5" style={{ color: BRAND_GOLD }} />
                Individual Student Grade Recording
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Manually record grades into a student ledger record file. Draft results are created pending final semester processing.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Form Input fields */}
              <div className="space-y-4 lg:col-span-2">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Select Student Profile</label>
                  <select
                    value={manualEntry.studentId}
                    onChange={(e) => {
                      const studentId = e.target.value;
                      const stud = students.find(s => s.id === studentId || s.studentId === studentId);
                      setManualEntry({
                        ...manualEntry,
                        studentId,
                        courseId: '',
                        moduleId: ''
                      });
                    }}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none"
                  >
                    <option value="">-- Choose student --</option>
                    {students.map(s => (
                      <option key={s.id} value={s.id}>
                        [{s.studentId || s.id}] {s.fullName} - {programs.find(p => p.id === s.programId)?.name?.en || s.programId} ({s.studyLevel})
                      </option>
                    ))}
                  </select>
                </div>

                {manualEntry.studentId && (
                  <>
                    {students.find(s => s.id === manualEntry.studentId)?.studyLevel === 'DEGREE' ? (
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Select Course</label>
                        <select
                          value={manualEntry.courseId}
                          onChange={(e) => setManualEntry({ ...manualEntry, courseId: e.target.value })}
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none"
                        >
                          <option value="">-- Choose Course --</option>
                          {courses.filter(c => c.programId === students.find(s => s.id === manualEntry.studentId)?.programId).map(c => (
                            <option key={c.id} value={c.id}>[{c.code}] {typeof c.name === 'object' ? ((c.name as any)?.en || (c.name as any)?.om || (c.name as any)?.am || c.id) : c.name} ({c.creditHours} Credits)</option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Select TVET Competency Module</label>
                        <select
                          value={manualEntry.moduleId}
                          onChange={(e) => setManualEntry({ ...manualEntry, moduleId: e.target.value })}
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none"
                        >
                          <option value="">-- Choose Module --</option>
                          {tvetModules.filter(m => m.programId === students.find(s => s.id === manualEntry.studentId)?.programId).map(m => (
                            <option key={m.id} value={m.id}>[{m.code}] {typeof m.name === 'object' ? ((m.name as any)?.en || (m.name as any)?.om || (m.name as any)?.am || m.id) : m.name} ({m.totalHours} Hours)</option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Continuous Score Mark (0-100)</label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={manualEntry.mark}
                          onChange={(e) => setManualEntry({ ...manualEntry, mark: Number(e.target.value) })}
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Academic Year</label>
                        <select
                          value={manualEntry.academicYear}
                          onChange={(e) => setManualEntry({ ...manualEntry, academicYear: e.target.value })}
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none"
                        >
                          <option value="2025/2026">2025/2026</option>
                          <option value="2026/2027">2026/2027</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Semester</label>
                        <select
                          value={manualEntry.semester}
                          onChange={(e) => setManualEntry({ ...manualEntry, semester: e.target.value })}
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none"
                        >
                          <option value="1">Semester 1</option>
                          <option value="2">Semester 2</option>
                          <option value="3">Semester 3</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        onClick={handleSaveManualEntry}
                        className="px-5 py-2 text-xs font-bold text-white rounded-lg transition"
                        style={{ backgroundColor: BRAND_NAVY }}
                      >
                        Commit Manual Grade to Ledger
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* Live Preview Panel */}
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 h-fit">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-200 pb-2 mb-3">
                  System Preview Calculation
                </h4>
                {manualPreview ? (
                  <div className="space-y-4">
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Active Student</p>
                      <p className="text-sm font-bold text-slate-800 mt-0.5">{manualPreview.studentName}</p>
                      <p className="text-[10px] text-slate-500 font-medium">Study Stream: {manualPreview.studyLevel}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <div className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                        <p className="text-[9px] text-slate-400 font-bold uppercase">Letter Grade</p>
                        <p className="text-lg font-extrabold text-navy-900 mt-1" style={{ color: BRAND_NAVY }}>
                          {manualPreview.letter}
                        </p>
                      </div>

                      <div className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                        <p className="text-[9px] text-slate-400 font-bold uppercase">Grade Point</p>
                        <p className="text-lg font-extrabold text-slate-800 mt-1">
                          {manualPreview.gradePoint?.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    <div className="p-3 rounded-lg text-center font-bold text-xs" style={{
                      backgroundColor: manualPreview.status === 'PASS' ? '#ECFDF5' : '#FEF2F2',
                      color: manualPreview.status === 'PASS' ? '#065F46' : '#991B1B'
                    }}>
                      {manualPreview.status === 'PASS' ? '✓ STATUS: PASSING MARKS' : '❌ STATUS: FAILURE / RETAKE REQD'}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 font-medium py-10 text-center">
                    Select student profile and enter raw continuous marks to preview system grade and GP mappings instantly.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: SEMESTER CALCULATIONS & COMPUTE ROSTERS */}
        {activeTab === 'SEMESTERS' && (
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6" id="semester-comp-tab">
            <div>
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <GraduationCap className="h-5 w-5" style={{ color: BRAND_GOLD }} />
                Semester GPA & Official Grade Report Issuance
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Compile continuous assessment draft results into final, un-modifiable Semester Records. CGPAs are calculated over total credit-hour records.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 p-4 bg-slate-50 rounded-lg border border-slate-150">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Target Campus</label>
                <select
                  value={semesterFilter.campusId}
                  onChange={(e) => setSemesterFilter({ ...semesterFilter, campusId: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-lg focus:outline-none"
                >
                  <option value="">All Campuses</option>
                  {campuses.map(c => (
                    <option key={c.id} value={c.id}>{typeof c.name === 'object' ? ((c.name as any)?.en || (c.name as any)?.om || (c.name as any)?.am || c.id) : c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Target Program</label>
                <select
                  value={semesterFilter.programId}
                  onChange={(e) => setSemesterFilter({ ...semesterFilter, programId: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-lg focus:outline-none"
                >
                  {programs.map(p => (
                    <option key={p.id} value={p.id}>{renderText(p.name, p.id)} ({p.studyLevel})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Academic Year</label>
                <select
                  value={semesterFilter.academicYear}
                  onChange={(e) => setSemesterFilter({ ...semesterFilter, academicYear: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-lg focus:outline-none"
                >
                  <option value="2025/2026">2025/2026</option>
                  <option value="2026/2027">2026/2027</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Semester</label>
                <select
                  value={semesterFilter.semester}
                  onChange={(e) => setSemesterFilter({ ...semesterFilter, semester: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-lg focus:outline-none"
                >
                  <option value="1">Semester 1</option>
                  <option value="2">Semester 2</option>
                  <option value="3">Semester 3</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  onClick={handleComputeSemesterGPA}
                  className="w-full px-4 py-2 text-xs font-bold text-white rounded-lg transition"
                  style={{ backgroundColor: BRAND_NAVY }}
                >
                  Trigger Compute & Issue Reports
                </button>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Current Semester Computations</h4>
              <p className="text-xs text-slate-500 font-medium">To print reports or view transcripts, access individual Student Academic Portal or student list details.</p>
            </div>
          </div>
        )}

        {/* TAB 7: MANUAL GRADE CORRECTIONS & AUDITING OVERWRITES */}
        {activeTab === 'CORRECTIONS' && (
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6" id="corrections-tab">
            <div>
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <History className="h-5 w-5" style={{ color: BRAND_GOLD }} />
                Audited Grade Overwrites & Corrections
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Authorized override of recorded continuous grades. Any corrections append to the permanent audit log and supersede older academic summaries.
              </p>
            </div>

            {/* Student Search */}
            <div className="flex gap-2 max-w-md">
              <input
                type="text"
                placeholder="Enter Student ID (e.g. OLB/2026/0942)"
                value={correctionSearch}
                onChange={(e) => setCorrectionSearch(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none"
              />
              <button
                onClick={handleLoadResultsForCorrection}
                className="px-4 py-2 text-xs font-bold text-white rounded-lg hover:opacity-90 transition flex items-center gap-1.5"
                style={{ backgroundColor: BRAND_NAVY }}
              >
                <Search className="h-4 w-4 text-white" />
                Query Ledger
              </button>
            </div>

            {/* Results list */}
            {(allApprovedResults.length > 0 || allApprovedTVETResults.length > 0) && (
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Grades Ledger for Selected Student</h4>
                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold">
                        <th className="px-4 py-3">Code</th>
                        <th className="px-4 py-3">Title / Name</th>
                        <th className="px-4 py-3 text-center">Raw Score</th>
                        <th className="px-4 py-3 text-center">Grade</th>
                        <th className="px-4 py-3 text-center">GP</th>
                        <th className="px-4 py-3">Type</th>
                        <th className="px-4 py-3 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody className="text-xs divide-y divide-slate-100 font-medium">
                      {allApprovedResults.map(r => (
                        <tr key={r.id} className="hover:bg-slate-50">
                          <td className="px-4 py-2.5 font-bold text-slate-800">{r.courseCode}</td>
                          <td className="px-4 py-2.5 text-slate-600">{r.courseName}</td>
                          <td className="px-4 py-2.5 text-center font-bold text-slate-800">{r.mark}%</td>
                          <td className="px-4 py-2.5 text-center">
                            <span className="px-2 py-0.5 rounded font-bold bg-slate-100 text-slate-800">{r.letterGrade}</span>
                          </td>
                          <td className="px-4 py-2.5 text-center font-bold">{r.gradePoint?.toFixed(2)}</td>
                          <td className="px-4 py-2.5 text-slate-400 font-bold uppercase tracking-wide">DEGREE</td>
                          <td className="px-4 py-2.5 text-center">
                            <button
                              onClick={() => {
                                setSelectedCorrectionResult(r);
                                setCorrectionForm({ mark: r.mark, reason: '', type: 'DEGREE' });
                              }}
                              className="px-2 py-1 text-[10px] font-bold text-white rounded bg-amber-500 hover:bg-amber-600 transition"
                            >
                              Edit Score
                            </button>
                          </td>
                        </tr>
                      ))}

                      {allApprovedTVETResults.map(r => (
                        <tr key={r.id} className="hover:bg-slate-50">
                          <td className="px-4 py-2.5 font-bold text-slate-800">{r.moduleCode}</td>
                          <td className="px-4 py-2.5 text-slate-600">{r.moduleName}</td>
                          <td className="px-4 py-2.5 text-center font-bold text-slate-800">{r.competencyScore}%</td>
                          <td className="px-4 py-2.5 text-center">
                            <span className="px-2 py-0.5 rounded font-bold bg-slate-100 text-slate-800">{r.resultStatus}</span>
                          </td>
                          <td className="px-4 py-2.5 text-center font-bold">N/A</td>
                          <td className="px-4 py-2.5 text-slate-400 font-bold uppercase tracking-wide">TVET</td>
                          <td className="px-4 py-2.5 text-center">
                            <button
                              onClick={() => {
                                setSelectedCorrectionResult(r);
                                setCorrectionForm({ mark: r.competencyScore, reason: '', type: 'TVET' });
                              }}
                              className="px-2 py-1 text-[10px] font-bold text-white rounded bg-amber-500 hover:bg-amber-600 transition"
                            >
                              Edit Score
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Overwrite Form Pop */}
            {selectedCorrectionResult && (
              <div className="p-5 bg-amber-50/50 rounded-xl border border-amber-200/50 max-w-lg space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h5 className="text-xs font-bold uppercase tracking-wider text-amber-800">Reviewing Score Override</h5>
                    <p className="text-xs text-slate-600 font-medium mt-1">
                      Entity Code: <span className="font-bold">{correctionForm.type === 'DEGREE' ? selectedCorrectionResult.courseCode : selectedCorrectionResult.moduleCode}</span>
                    </p>
                  </div>
                  <button onClick={() => setSelectedCorrectionResult(null)} className="text-slate-400 hover:text-slate-600 font-bold">×</button>
                </div>

                <form onSubmit={handleApplyGradeCorrection} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">New Continuous Mark (0-100)</label>
                    <input
                      type="number"
                      required
                      min="0"
                      max="100"
                      value={correctionForm.mark}
                      onChange={(e) => setCorrectionForm({ ...correctionForm, mark: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-lg focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Acknowledge Auditable Reason for Override</label>
                    <textarea
                      required
                      placeholder="Specify exact justification: e.g. 'Supplementary re-exam adjustment', 'Continuous assessment compilation typo correction'"
                      value={correctionForm.reason}
                      onChange={(e) => setCorrectionForm({ ...correctionForm, reason: e.target.value })}
                      className="w-full h-20 p-2.5 text-xs border border-slate-200 bg-white rounded-lg focus:outline-none"
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedCorrectionResult(null)}
                      className="px-3.5 py-1.5 text-xs font-bold text-slate-600 border border-slate-200 bg-white rounded hover:bg-slate-50 transition"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 text-xs font-bold text-white rounded transition hover:opacity-90"
                      style={{ backgroundColor: BRAND_NAVY }}
                    >
                      Commit Corrected Grade
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* TAB 10: ACADEMIC PROGRESSION & GRADUATION */}
        {activeTab === 'GRADUATION' && !loading && (
          <RegistrarGraduationManager
            campuses={campuses}
            programs={programs}
            onRefreshStats={loadAllData}
          />
        )}

        {/* TAB 11: OFFICIAL CREDENTIAL & ANTI-FRAUD LEDGER HUB */}
        {activeTab === 'DOCUMENTS' && !loading && (
          <RegistrarOfficialDocumentManager
            campuses={campuses}
            programs={programs}
            students={students}
            onRefreshStats={loadAllData}
          />
        )}
      </div>

      {/* Student Academic Record Lookup Modal */}
      <RegistrarStudentSearchModal
        isOpen={studentSearchModalOpen}
        onClose={() => setStudentSearchModalOpen(false)}
        initialSearchQuery={searchStudentId}
        onSelectGenerateReport={(stdId, year, sem) => {
          setStudentSearchModalOpen(false);
          void handleOpenGradeReport(stdId, year, sem);
        }}
        brandNavy={BRAND_NAVY}
        brandGold={BRAND_GOLD}
      />

      {/* Official Semester Grade Report Print Modal */}
      {gradeReportData && (
        <RegistrarGradeReportModal
          isOpen={gradeReportModalOpen}
          onClose={() => setGradeReportModalOpen(false)}
          student={gradeReportData.student}
          program={gradeReportData.program}
          campus={gradeReportData.campus}
          academicYear={gradeReportData.academicYear}
          semester={gradeReportData.semester}
          coursesOrModules={gradeReportData.coursesOrModules}
          sgpa={gradeReportData.sgpa}
          cgpa={gradeReportData.cgpa}
          totalCredits={gradeReportData.totalCredits}
          academicStatus={gradeReportData.academicStatus}
          brandNavy={BRAND_NAVY}
          brandGold={BRAND_GOLD}
        />
      )}
    </div>
  );
};
