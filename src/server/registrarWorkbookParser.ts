import * as XLSX from 'xlsx';
import { db } from './db';
import { 
  calculateGradeFromMark, 
  calculateSGPA, 
  validateCourseResult, 
  validateTVETModuleResult, 
  getProgramCalculationType,
  ResultValidationError 
} from './academicEngine';

export interface ExtractedAcademicRow {
  rowNumber: number;
  sheetName: string;
  blockTitle?: string;
  studentId: string;
  fullName: string;
  sex?: string;
  department?: string;
  programName?: string;
  programId?: string;
  academicYear: string;
  yearOrLevel?: string;
  semester: string;
  courseCode: string;
  courseName: string;
  creditOrHours: number;
  theoryHours?: number;
  practicalHours?: number;
  ojtHours?: number;
  rawMark: number;
  previousGrade?: string;
  excelGrade?: string;
  excelGradePoint?: number;
  calculatedGrade: string;
  gradePoint: number;
  calculationType: 'DEGREE_CREDIT_HOUR' | 'TVET_TIME_BASED' | 'SHORT_TERM';
  targetEntityId: string;
  matchedStudentId: string | null;
  errors: string[];
  warnings: string[];
  isDuplicate: boolean;
  isConflict: boolean;
  isExisting: boolean;
  existingMark?: number;
  existingGrade?: string;
  existingStatus?: string;
  markDifference?: number;
}

export interface WorkbookExtractionResult {
  filename: string;
  structureType: 'INSTITUTIONAL_BLOCKS' | 'TABULAR_LEDGER' | 'MIXED_SEMESTERS';
  sheetsDetected: string[];
  studentsDetectedCount: number;
  coursesDetectedCount: number;
  semestersDetected: string[];
  totalExtractedRows: number;
  validRowsCount: number;
  errorRowsCount: number;
  warningRowsCount: number;
  duplicateRowsCount: number;
  existingResultsCount: number;
  newResultsCount: number;
  conflictsCount: number;
  previewRows: ExtractedAcademicRow[];
  globalErrors: string[];
  globalWarnings: string[];
  samples: ExtractedAcademicRow[];
}

/**
 * Intelligent Registrar Workbook Parser
 * Supports OL-BRIGHT institutional blocks (Student Slips, Trainee Records, Grade Reports)
 * and Tabular / Matrix registrar ledgers.
 */
export function parseInstitutionalRegistrarWorkbook(
  fileBuffer: Buffer,
  filename: string,
  targetProgramId?: string,
  targetAcademicYear?: string,
  targetSemester?: string
): WorkbookExtractionResult {
  const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
  const database = db.get();

  const allPreviewRows: ExtractedAcademicRow[] = [];
  const globalErrors: string[] = [];
  const globalWarnings: string[] = [];
  const detectedStudentsSet = new Set<string>();
  const detectedCoursesSet = new Set<string>();
  const detectedSemestersSet = new Set<string>();
  const seenInFile = new Set<string>();

  let structureType: 'INSTITUTIONAL_BLOCKS' | 'TABULAR_LEDGER' | 'MIXED_SEMESTERS' = 'INSTITUTIONAL_BLOCKS';
  let totalRowsInspected = 0;

  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    if (!sheet) continue;

    // Convert sheet to 2D array matrix of strings/numbers
    const rawMatrix = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' }) as any[][];
    if (!rawMatrix || rawMatrix.length === 0) continue;

    totalRowsInspected += rawMatrix.length;

    // First scan: Detect if sheet is Block-based or Tabular
    const isBlockStructure = detectBlockStructure(rawMatrix);
    if (!isBlockStructure) {
      structureType = 'TABULAR_LEDGER';
    }

    if (isBlockStructure) {
      // Parse block-based student slips / grade report sections
      parseBlockBasedSheet(
        rawMatrix,
        sheetName,
        database,
        allPreviewRows,
        globalErrors,
        globalWarnings,
        seenInFile,
        detectedStudentsSet,
        detectedCoursesSet,
        detectedSemestersSet,
        targetProgramId,
        targetAcademicYear,
        targetSemester
      );
    } else {
      // Parse tabular/matrix format
      parseTabularSheet(
        rawMatrix,
        sheetName,
        database,
        allPreviewRows,
        globalErrors,
        globalWarnings,
        seenInFile,
        detectedStudentsSet,
        detectedCoursesSet,
        detectedSemestersSet,
        targetProgramId,
        targetAcademicYear,
        targetSemester
      );
    }
  }

  // Count summaries
  let validRowsCount = 0;
  let errorRowsCount = 0;
  let warningRowsCount = 0;
  let duplicateRowsCount = 0;
  let existingResultsCount = 0;
  let newResultsCount = 0;
  let conflictsCount = 0;

  for (const r of allPreviewRows) {
    if (r.errors.length > 0) {
      errorRowsCount++;
    } else {
      validRowsCount++;
    }

    if (r.warnings.length > 0) warningRowsCount++;
    if (r.isDuplicate) duplicateRowsCount++;
    if (r.isExisting) existingResultsCount++;
    else newResultsCount++;
    if (r.isConflict) conflictsCount++;
  }

  const samples = allPreviewRows.slice(0, 10);

  return {
    filename,
    structureType,
    sheetsDetected: workbook.SheetNames,
    studentsDetectedCount: detectedStudentsSet.size,
    coursesDetectedCount: detectedCoursesSet.size,
    semestersDetected: Array.from(detectedSemestersSet),
    totalExtractedRows: allPreviewRows.length,
    validRowsCount,
    errorRowsCount,
    warningRowsCount,
    duplicateRowsCount,
    existingResultsCount,
    newResultsCount,
    conflictsCount,
    previewRows: allPreviewRows,
    globalErrors,
    globalWarnings,
    samples
  };
}

/**
 * Helper to test if a raw matrix has block structure keywords
 */
function detectBlockStructure(matrix: any[][]): boolean {
  for (let i = 0; i < Math.min(matrix.length, 30); i++) {
    const rowStr = (matrix[i] || []).map(c => String(c || '').toUpperCase()).join(' ');
    if (
      rowStr.includes('GRADE REPORT') ||
      rowStr.includes('STUDENT SLIP') ||
      rowStr.includes('STUDENT\'S SLIP') ||
      rowStr.includes('ACADEMIC RECORD') ||
      rowStr.includes('OFFICE OF THE REGISTRAR') ||
      rowStr.includes('OL-BRIGHT') ||
      rowStr.includes('ID NO') ||
      rowStr.includes('ID NO.') ||
      rowStr.includes('STUDENT ID')
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Parses Block-Based Student Grade Report Slips
 */
function parseBlockBasedSheet(
  matrix: any[][],
  sheetName: string,
  database: any,
  allPreviewRows: ExtractedAcademicRow[],
  globalErrors: string[],
  globalWarnings: string[],
  seenInFile: Set<string>,
  detectedStudentsSet: Set<string>,
  detectedCoursesSet: Set<string>,
  detectedSemestersSet: Set<string>,
  fallbackProgramId?: string,
  fallbackAcademicYear?: string,
  fallbackSemester?: string
) {
  let currentStudentId = '';
  let currentFullName = '';
  let currentSex = '';
  let currentDepartment = '';
  let currentProgramName = '';
  let currentAcademicYear = fallbackAcademicYear || '2025/2026';
  let currentYearOrLevel = '';
  let currentSemester = fallbackSemester || 'Semester 1';
  let currentBlockTitle = '';
  let tableHeaderCols: { [key: string]: number } | null = null;
  let inCourseTable = false;

  for (let r = 0; r < matrix.length; r++) {
    const row = matrix[r] || [];
    const rowStr = row.map(c => String(c || '').trim()).join(' | ');
    const upperRowStr = rowStr.toUpperCase();

    // Check for Block Title
    if (
      upperRowStr.includes('GRADE REPORT') ||
      upperRowStr.includes('STUDENT SLIP') ||
      upperRowStr.includes('STUDENT\'S SLIP') ||
      upperRowStr.includes('TRAINEE\'S ACADEMIC RECORD') ||
      upperRowStr.includes('OFFICE OF THE REGISTRAR')
    ) {
      currentBlockTitle = row.find(c => String(c).trim().length > 0) || 'Institutional Grade Report';
      // Reset student block context
      tableHeaderCols = null;
      inCourseTable = false;
    }

    // Check metadata key-value fields in this row
    for (let c = 0; c < row.length; c++) {
      const cell = String(row[c] || '').trim();
      const nextCell = String(row[c + 1] || '').trim();
      const upperCell = cell.toUpperCase();

      // Student Name
      if (upperCell === 'NAME:' || upperCell === 'STUDENT NAME:' || upperCell === 'TRAINEE NAME:' || upperCell.startsWith('NAME:')) {
        const val = nextCell || cell.replace(/^[^:]+:\s*/i, '').trim();
        if (val) currentFullName = val;
      }

      // Student ID
      if (upperCell === 'ID NO:' || upperCell === 'ID NO.:' || upperCell === 'ID:' || upperCell === 'STUDENT ID:' || upperCell === 'REG NO:' || upperCell.startsWith('ID NO:') || upperCell.startsWith('ID NO.:')) {
        const val = nextCell || cell.replace(/^[^:]+:\s*/i, '').trim();
        if (val) currentStudentId = val;
      }

      // Sex / Gender
      if (upperCell === 'SEX:' || upperCell === 'GENDER:' || upperCell.startsWith('SEX:')) {
        const val = nextCell || cell.replace(/^[^:]+:\s*/i, '').trim();
        if (val) currentSex = val;
      }

      // Department
      if (upperCell === 'DEPARTMENT:' || upperCell === 'DEPT:' || upperCell.startsWith('DEPARTMENT:')) {
        const val = nextCell || cell.replace(/^[^:]+:\s*/i, '').trim();
        if (val) currentDepartment = val;
      }

      // Program
      if (upperCell === 'PROGRAM:' || upperCell.startsWith('PROGRAM:')) {
        const val = nextCell || cell.replace(/^[^:]+:\s*/i, '').trim();
        if (val) currentProgramName = val;
      }

      // Academic Year / Batch
      if (upperCell === 'ACADEMIC YEAR:' || upperCell === 'YEAR:' || upperCell === 'BATCH:' || upperCell.startsWith('ACADEMIC YEAR:')) {
        const val = nextCell || cell.replace(/^[^:]+:\s*/i, '').trim();
        if (val && (val.includes('/') || val.length >= 4)) currentAcademicYear = val;
      }

      // Year / Level
      if (upperCell === 'YEAR/LEVEL:' || upperCell === 'LEVEL:' || upperCell.startsWith('YEAR:') || upperCell.startsWith('LEVEL:')) {
        const val = nextCell || cell.replace(/^[^:]+:\s*/i, '').trim();
        if (val) currentYearOrLevel = val;
      }

      // Semester
      if (upperCell === 'SEMESTER:' || upperCell === 'PERIOD:' || upperCell.startsWith('SEMESTER:')) {
        const val = nextCell || cell.replace(/^[^:]+:\s*/i, '').trim();
        if (val) currentSemester = val;
      }
    }

    // Check if this row is the Course Table Header
    const detectedCols = identifyCourseTableColumns(row);
    if (detectedCols) {
      tableHeaderCols = detectedCols;
      inCourseTable = true;
      continue;
    }

    // If we are inside a course table, read course row
    if (inCourseTable && tableHeaderCols) {
      // Check if this row indicates end of table, summary, or next block
      if (
        upperRowStr.includes('TOTAL CR.HR') ||
        upperRowStr.includes('TOTAL CREDIT') ||
        upperRowStr.includes('TOTAL HOURS') ||
        upperRowStr.includes('TOTAL TRAINING') ||
        upperRowStr.includes('COMPETENCY SUMMARY') ||
        upperRowStr.includes('SGPA') ||
        upperRowStr.includes('CGPA') ||
        upperRowStr.includes('ACADEMIC STATUS') ||
        upperRowStr.includes('REGISTRAR SIGNATURE') ||
        upperRowStr.includes('SEMESTER AVERAGE') ||
        upperRowStr.includes('OL-BRIGHT') ||
        upperRowStr.includes('OFFICE OF THE REGISTRAR') ||
        upperRowStr.includes('NAME:') ||
        upperRowStr.includes('TRAINEE NAME:') ||
        upperRowStr.includes('STUDENT NAME:') ||
        upperRowStr.includes('ID NO:') ||
        upperRowStr.includes('ID NO.:') ||
        upperRowStr.includes('---') ||
        upperRowStr.includes('===')
      ) {
        inCourseTable = false;
        continue;
      }

      // Check if empty row
      const nonEmptyCells = row.filter(c => String(c || '').trim().length > 0);
      if (nonEmptyCells.length === 0) {
        continue;
      }

      // Extract course row data
      const courseCode = String(row[tableHeaderCols.code] || '').trim().toUpperCase();
      const courseName = String(row[tableHeaderCols.name] || '').trim();
      const creditOrHours = Number(row[tableHeaderCols.credit]) || 0;
      const rawMark = Number(row[tableHeaderCols.mark]) || 0;
      const excelGrade = tableHeaderCols.grade !== undefined ? String(row[tableHeaderCols.grade] || '').trim() : '';
      const previousGrade = tableHeaderCols.prevGrade !== undefined ? String(row[tableHeaderCols.prevGrade] || '').trim() : '';
      const excelGradePoint = tableHeaderCols.gradePoint !== undefined ? Number(row[tableHeaderCols.gradePoint]) : undefined;
      const theoryHours = tableHeaderCols.theory !== undefined ? Number(row[tableHeaderCols.theory]) || 0 : undefined;
      const practicalHours = tableHeaderCols.practical !== undefined ? Number(row[tableHeaderCols.practical]) || 0 : undefined;
      const ojtHours = tableHeaderCols.ojt !== undefined ? Number(row[tableHeaderCols.ojt]) || 0 : undefined;

      // Skip row if it looks like header or has no course code
      if (!courseCode || courseCode === 'COURSE CODE' || courseCode === 'MODULE CODE' || courseCode === 'CODE') {
        continue;
      }

      // Track detected entities
      if (currentStudentId) detectedStudentsSet.add(currentStudentId);
      detectedCoursesSet.add(courseCode);
      if (currentSemester) detectedSemestersSet.add(currentSemester);

      // Process and validate this academic record
      processSingleExtractedRow({
        rowNumber: r + 1,
        sheetName,
        blockTitle: currentBlockTitle,
        studentId: currentStudentId || 'STUDENT_BLOCK_' + (r + 1),
        fullName: currentFullName || 'Unnamed Student',
        sex: currentSex,
        department: currentDepartment,
        programName: currentProgramName,
        academicYear: currentAcademicYear,
        yearOrLevel: currentYearOrLevel,
        semester: currentSemester,
        courseCode,
        courseName,
        creditOrHours,
        theoryHours,
        practicalHours,
        ojtHours,
        rawMark,
        previousGrade,
        excelGrade,
        excelGradePoint,
        database,
        allPreviewRows,
        globalErrors,
        globalWarnings,
        seenInFile,
        fallbackProgramId
      });
    }
  }
}

/**
 * Parses Tabular / Matrix format sheets
 */
function parseTabularSheet(
  matrix: any[][],
  sheetName: string,
  database: any,
  allPreviewRows: ExtractedAcademicRow[],
  globalErrors: string[],
  globalWarnings: string[],
  seenInFile: Set<string>,
  detectedStudentsSet: Set<string>,
  detectedCoursesSet: Set<string>,
  detectedSemestersSet: Set<string>,
  fallbackProgramId?: string,
  fallbackAcademicYear?: string,
  fallbackSemester?: string
) {
  let headerRowIndex = -1;
  let colIndices: { [key: string]: number } = {};

  for (let r = 0; r < Math.min(matrix.length, 10); r++) {
    const row = matrix[r] || [];
    const cols = identifyTabularHeaderColumns(row);
    if (cols) {
      headerRowIndex = r;
      colIndices = cols;
      break;
    }
  }

  if (headerRowIndex === -1) {
    // Fallback: assume column 0 is student ID, 1 is name, 2 is course, 3 is mark
    headerRowIndex = 0;
    colIndices = { studentId: 0, fullName: 1, code: 2, mark: 3, credit: 4, semester: 5, year: 6 };
  }

  for (let r = headerRowIndex + 1; r < matrix.length; r++) {
    const row = matrix[r] || [];
    const studentId = String(row[colIndices.studentId] || '').trim();
    const fullName = String(row[colIndices.fullName] || '').trim();
    const courseCode = String(row[colIndices.code] || '').trim().toUpperCase();
    const courseName = colIndices.name !== undefined ? String(row[colIndices.name] || '').trim() : '';
    const rawMark = Number(row[colIndices.mark]) || 0;
    const creditOrHours = colIndices.credit !== undefined ? Number(row[colIndices.credit]) || 0 : 0;
    const academicYear = colIndices.year !== undefined && String(row[colIndices.year] || '').trim() ? String(row[colIndices.year] || '').trim() : (fallbackAcademicYear || '2025/2026');
    const semester = colIndices.semester !== undefined && String(row[colIndices.semester] || '').trim() ? String(row[colIndices.semester] || '').trim() : (fallbackSemester || 'Semester 1');
    const sex = colIndices.sex !== undefined ? String(row[colIndices.sex] || '').trim() : undefined;
    const prevGrade = colIndices.prevGrade !== undefined ? String(row[colIndices.prevGrade] || '').trim() : undefined;
    const excelGrade = colIndices.grade !== undefined ? String(row[colIndices.grade] || '').trim() : undefined;
    const theoryHours = colIndices.theory !== undefined ? Number(row[colIndices.theory]) || 0 : undefined;
    const practicalHours = colIndices.practical !== undefined ? Number(row[colIndices.practical]) || 0 : undefined;
    const ojtHours = colIndices.ojt !== undefined ? Number(row[colIndices.ojt]) || 0 : undefined;

    if (!studentId || !courseCode) continue;

    detectedStudentsSet.add(studentId);
    detectedCoursesSet.add(courseCode);
    detectedSemestersSet.add(semester);

    processSingleExtractedRow({
      rowNumber: r + 1,
      sheetName,
      studentId,
      fullName,
      sex,
      academicYear,
      semester,
      courseCode,
      courseName,
      creditOrHours,
      theoryHours,
      practicalHours,
      ojtHours,
      rawMark,
      previousGrade: prevGrade,
      excelGrade,
      database,
      allPreviewRows,
      globalErrors,
      globalWarnings,
      seenInFile,
      fallbackProgramId
    });
  }
}

/**
 * Identifies course table columns within a block
 */
function identifyCourseTableColumns(row: any[]): { [key: string]: number } | null {
  const map: { [key: string]: number } = {};
  let foundCode = false;
  let foundMarkOrGrade = false;

  for (let i = 0; i < row.length; i++) {
    const val = String(row[i] || '').trim().toUpperCase();

    if (val === 'COURSE CODE' || val === 'MODULE CODE' || val === 'CODE' || val === 'COURSE NO' || val === 'COURSE NO.') {
      map.code = i;
      foundCode = true;
    } else if (val === 'COURSE TITLE' || val === 'COURSE NAME' || val === 'MODULE TITLE' || val === 'MODULE NAME' || val === 'COURSE' || val === 'TITLE') {
      map.name = i;
    } else if (val === 'CR. HR' || val === 'CR.HR' || val === 'CR.HR.' || val === 'CREDIT HOUR' || val === 'CREDIT HOURS' || val === 'CREDITS' || val === 'CH' || val === 'TOTAL HOURS' || val === 'TOTAL TRAINING HOURS' || val === 'TOTAL HRS') {
      map.credit = i;
    } else if (val === 'MARK' || val === 'MARKS' || val === 'SCORE' || val === 'RAW MARK' || val === 'RAW SCORE' || val === '100%') {
      map.mark = i;
      foundMarkOrGrade = true;
    } else if (val === 'GRADE' || val === 'LETTER GRADE' || val === 'COMPETENCY' || val === 'RESULT') {
      map.grade = i;
      foundMarkOrGrade = true;
    } else if (val === 'PREV GRADE' || val === 'PREVIOUS GRADE' || val === 'PREV. GRADE' || val === 'REPEATED') {
      map.prevGrade = i;
    } else if (val === 'GRADE POINT' || val === 'GRADE POINTS' || val === 'POINTS' || val === 'WEIGHTED POINT' || val === 'WEIGHTED POINTS') {
      map.gradePoint = i;
    } else if (val === 'THEORY' || val === 'THEORY HOURS' || val === 'THEORY HRS') {
      map.theory = i;
    } else if (val === 'PRACTICAL' || val === 'PRACTICAL HOURS' || val === 'PRACTICAL HRS') {
      map.practical = i;
    } else if (val === 'OJT' || val === 'OJT HOURS' || val === 'WORKPLACE' || val === 'OJT / WORKPLACE') {
      map.ojt = i;
    }
  }

  if (foundCode && (map.name !== undefined || foundMarkOrGrade)) {
    // If credit column was not found explicitly, default to column after name or 2
    if (map.credit === undefined) map.credit = map.name !== undefined ? map.name + 1 : 2;
    if (map.mark === undefined && map.grade !== undefined) map.mark = map.grade;
    return map;
  }
  return null;
}

/**
 * Identifies columns in a tabular / ledger header
 */
function identifyTabularHeaderColumns(row: any[]): { [key: string]: number } | null {
  const map: { [key: string]: number } = {};
  let foundId = false;
  let foundCode = false;

  for (let i = 0; i < row.length; i++) {
    const val = String(row[i] || '').trim().toUpperCase();
    if (val === 'STUDENT ID' || val === 'ID' || val === 'ID NO' || val === 'ID NO.' || val === 'REG NO' || val === 'TRAINEE ID') {
      map.studentId = i;
      foundId = true;
    } else if (val === 'STUDENT NAME' || val === 'NAME' || val === 'FULL NAME' || val === 'TRAINEE NAME') {
      map.fullName = i;
    } else if (val === 'SEX' || val === 'GENDER') {
      map.sex = i;
    } else if (val === 'COURSE CODE' || val === 'MODULE CODE' || val === 'CODE' || val === 'COURSE') {
      map.code = i;
      foundCode = true;
    } else if (val === 'COURSE NAME' || val === 'COURSE TITLE' || val === 'MODULE NAME' || val === 'MODULE TITLE') {
      map.name = i;
    } else if (val === 'MARK' || val === 'MARKS' || val === 'SCORE' || val === 'RAW SCORE') {
      map.mark = i;
    } else if (val === 'GRADE' || val === 'LETTER GRADE' || val === 'RESULT' || val === 'COMPETENCY') {
      map.grade = i;
    } else if (val === 'CR. HR' || val === 'CREDIT' || val === 'CREDIT HOURS' || val === 'HOURS' || val === 'TOTAL HOURS') {
      map.credit = i;
    } else if (val === 'ACADEMIC YEAR' || val === 'YEAR') {
      map.year = i;
    } else if (val === 'SEMESTER' || val === 'PERIOD') {
      map.semester = i;
    } else if (val === 'PREV GRADE' || val === 'PREVIOUS GRADE') {
      map.prevGrade = i;
    } else if (val === 'THEORY' || val === 'THEORY HOURS') {
      map.theory = i;
    } else if (val === 'PRACTICAL' || val === 'PRACTICAL HOURS') {
      map.practical = i;
    } else if (val === 'OJT' || val === 'OJT HOURS') {
      map.ojt = i;
    }
  }

  if (foundId && foundCode) return map;
  return null;
}

/**
 * Validates, calculates, cross-checks against DB, and pushes to preview
 */
function processSingleExtractedRow(params: {
  rowNumber: number;
  sheetName: string;
  blockTitle?: string;
  studentId: string;
  fullName: string;
  sex?: string;
  department?: string;
  programName?: string;
  academicYear: string;
  yearOrLevel?: string;
  semester: string;
  courseCode: string;
  courseName: string;
  creditOrHours: number;
  theoryHours?: number;
  practicalHours?: number;
  ojtHours?: number;
  rawMark: number;
  previousGrade?: string;
  excelGrade?: string;
  excelGradePoint?: number;
  database: any;
  allPreviewRows: ExtractedAcademicRow[];
  globalErrors: string[];
  globalWarnings: string[];
  seenInFile: Set<string>;
  fallbackProgramId?: string;
}) {
  const {
    rowNumber,
    sheetName,
    blockTitle,
    studentId,
    fullName,
    sex,
    department,
    programName,
    academicYear,
    yearOrLevel,
    semester,
    courseCode,
    courseName,
    creditOrHours,
    theoryHours,
    practicalHours,
    ojtHours,
    rawMark,
    previousGrade,
    excelGrade,
    excelGradePoint,
    database,
    allPreviewRows,
    globalErrors,
    globalWarnings,
    seenInFile,
    fallbackProgramId
  } = params;

  // Duplicate in file check
  const fileKey = `${studentId.toUpperCase()}_${courseCode.toUpperCase()}_${academicYear}_${semester}`;
  let isDuplicate = false;
  if (seenInFile.has(fileKey)) {
    isDuplicate = true;
  } else {
    seenInFile.add(fileKey);
  }

  // Student matching
  const matchedStudent = (database.students || []).find((s: any) => 
    s.studentId === studentId || 
    s.id === studentId || 
    s.applicationNumber === studentId || 
    (s.fullName && s.fullName.toLowerCase().trim() === fullName.toLowerCase().trim())
  );

  // Target program
  let programId = fallbackProgramId || matchedStudent?.programId;
  if (!programId) {
    // Attempt match from department/programName string
    if (department && department.toLowerCase().includes('account')) {
      programId = 'acc_degree';
    } else if (department && (department.toLowerCase().includes('hns') || department.toLowerCase().includes('hardware') || department.toLowerCase().includes('network'))) {
      programId = 'ict_tvet';
    } else {
      programId = 'acc_degree'; // Default
    }
  }

  const program = (database.programs || []).find((p: any) => p.id === programId);
  const calculationType = program ? getProgramCalculationType(program.studyLevel) : 'DEGREE_CREDIT_HOUR';

  let calculatedGrade = 'F';
  let gradePoint = 0.0;
  let targetEntityId = '';
  let finalCreditOrHours = creditOrHours;
  let validationErrors: ResultValidationError[] = [];
  let isExisting = false;
  let isConflict = false;
  let existingMark: number | undefined = undefined;
  let existingGrade: string | undefined = undefined;
  let existingStatus: string | undefined = undefined;
  let markDifference: number | undefined = undefined;

  if (calculationType === 'TVET_TIME_BASED') {
    // TVET Module match
    const matchedModule = (database.tvetModules || []).find((m: any) => 
      m.code.toUpperCase() === courseCode.toUpperCase() || 
      (m.name && courseName && m.name.toLowerCase().includes(courseName.toLowerCase()))
    );

    targetEntityId = matchedModule?.id || '';
    if (finalCreditOrHours === 0 && matchedModule) {
      finalCreditOrHours = matchedModule.totalHours;
    }

    validationErrors = validateTVETModuleResult({
      studentId: matchedStudent?.id || studentId,
      moduleCode: courseCode,
      theoryHours: theoryHours !== undefined ? theoryHours : (matchedModule ? matchedModule.theoryHours : 0),
      practicalHours: practicalHours !== undefined ? practicalHours : (matchedModule ? matchedModule.practicalHours : 0),
      ojtHours: ojtHours !== undefined ? ojtHours : (matchedModule ? matchedModule.ojtHours : 0),
      academicYear,
      semesterOrPeriod: semester,
      programId: programId || '',
      mark: rawMark
    });

    const isCompetent = rawMark >= 50 || excelGrade === 'COMPETENT' || excelGrade === 'C' || excelGrade === 'PASS';
    calculatedGrade = isCompetent ? 'COMPETENT' : 'NOT_YET_COMPETENT';
    gradePoint = isCompetent ? 4.0 : 0.0;

    // Check existing TVET Module results in DB
    const existingTvet = (database.tvetModuleResults || []).find((res: any) => 
      (res.studentId === (matchedStudent?.id || studentId) || res.studentId === studentId) &&
      (res.moduleId === targetEntityId || res.moduleId === courseCode) &&
      res.academicYear === academicYear &&
      res.semesterOrPeriod === semester
    );

    if (existingTvet) {
      isExisting = true;
      existingMark = existingTvet.competencyScore;
      existingGrade = existingTvet.resultStatus;
      existingStatus = existingTvet.status;

      if (existingTvet.status === 'APPROVED' && existingTvet.competencyScore !== undefined && existingTvet.competencyScore !== rawMark) {
        isConflict = true;
        markDifference = rawMark - existingTvet.competencyScore;
      }
    }
  } else {
    // DEGREE Course match
    const matchedCourse = (database.courses || []).find((c: any) => 
      c.code.toUpperCase() === courseCode.toUpperCase() || 
      (c.name && courseName && c.name.toLowerCase().includes(courseName.toLowerCase()))
    );

    targetEntityId = matchedCourse?.id || '';
    if (finalCreditOrHours === 0 && matchedCourse) {
      finalCreditOrHours = matchedCourse.creditHours;
    }

    validationErrors = validateCourseResult({
      studentId: matchedStudent?.id || studentId,
      courseCode,
      mark: rawMark,
      academicYear,
      semester,
      programId: programId || ''
    });

    // Central calculation authority (MoE Harmonized Scale)
    const gradeCalc = calculateGradeFromMark(rawMark);
    calculatedGrade = gradeCalc.letter;
    gradePoint = gradeCalc.gradePoint;

    // Check existing Course results in DB
    const existingCourse = (database.courseResults || []).find((res: any) => 
      (res.studentId === (matchedStudent?.id || studentId) || res.studentId === studentId) &&
      (res.courseId === targetEntityId || res.courseId === courseCode) &&
      res.academicYear === academicYear &&
      res.semester === semester
    );

    if (existingCourse) {
      isExisting = true;
      existingMark = existingCourse.mark;
      existingGrade = existingCourse.letterGrade;
      existingStatus = existingCourse.status;

      if (existingCourse.status === 'APPROVED' && existingCourse.mark !== rawMark) {
        isConflict = true;
        markDifference = rawMark - existingCourse.mark;
      }
    }
  }

  const rowErrors = validationErrors.filter(e => e.type === 'ERROR').map(e => e.message);
  const rowWarnings = validationErrors.filter(e => e.type === 'WARNING').map(e => e.message);

  if (isDuplicate) {
    rowWarnings.push('Duplicate entry for this student, course, and semester in Excel file.');
  }

  if (isConflict) {
    rowWarnings.push(
      `CONFLICT WITH APPROVED RECORD: Database has mark ${existingMark} (${existingGrade}), Excel has ${rawMark} (${calculatedGrade}). Difference: ${markDifference! > 0 ? '+' : ''}${markDifference}. Requires Registrar approval.`
    );
  }

  allPreviewRows.push({
    rowNumber,
    sheetName,
    blockTitle,
    studentId,
    fullName,
    sex,
    department,
    programName,
    programId,
    academicYear,
    yearOrLevel,
    semester,
    courseCode,
    courseName,
    creditOrHours: finalCreditOrHours,
    theoryHours,
    practicalHours,
    ojtHours,
    rawMark,
    previousGrade,
    excelGrade,
    excelGradePoint,
    calculatedGrade,
    gradePoint,
    calculationType,
    targetEntityId,
    matchedStudentId: matchedStudent?.id || null,
    errors: rowErrors,
    warnings: rowWarnings,
    isDuplicate,
    isConflict,
    isExisting,
    existingMark,
    existingGrade,
    existingStatus,
    markDifference
  });
}
