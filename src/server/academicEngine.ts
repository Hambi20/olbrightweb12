import { db } from './db';
import { Course, CourseResult, TVETModule, TVETModuleResult, GradeScale } from '../types';

/**
 * Gets the configured grade scale rules or defaults.
 */
export function getGradeScaleRules(): GradeScale[] {
  const currentDb = db.get();
  return currentDb.gradeScales || [
    { id: 'scale_1', letter: 'A+', minMark: 90, maxMark: 100, gradePoint: 4.0, description: 'Outstanding', status: 'PASS' },
    { id: 'scale_2', letter: 'A', minMark: 85, maxMark: 89, gradePoint: 4.0, description: 'Excellent', status: 'PASS' },
    { id: 'scale_3', letter: 'A-', minMark: 80, maxMark: 84, gradePoint: 3.75, description: 'Very Good', status: 'PASS' },
    { id: 'scale_4', letter: 'B+', minMark: 75, maxMark: 79, gradePoint: 3.5, description: 'Very Good', status: 'PASS' },
    { id: 'scale_5', letter: 'B', minMark: 70, maxMark: 74, gradePoint: 3.0, description: 'Good', status: 'PASS' },
    { id: 'scale_6', letter: 'B-', minMark: 65, maxMark: 69, gradePoint: 2.75, description: 'Good', status: 'PASS' },
    { id: 'scale_7', letter: 'C+', minMark: 60, maxMark: 64, gradePoint: 2.5, description: 'Satisfactory', status: 'PASS' },
    { id: 'scale_8', letter: 'C', minMark: 50, maxMark: 59, gradePoint: 2.0, description: 'Minimum Pass', status: 'PASS' },
    { id: 'scale_9', letter: 'C-', minMark: 45, maxMark: 49, gradePoint: 1.75, description: 'Unsatisfactory / Conditional', status: 'CONDITIONAL' },
    { id: 'scale_10', letter: 'D', minMark: 40, maxMark: 44, gradePoint: 1.0, description: 'Very Poor', status: 'FAIL' },
    { id: 'scale_11', letter: 'Fx', minMark: 30, maxMark: 39, gradePoint: 0.0, description: 'Supplementary Exam Required', status: 'FAIL' },
    { id: 'scale_12', letter: 'F', minMark: 0, maxMark: 29, gradePoint: 0.0, description: 'Fail / Repeat Course', status: 'FAIL' }
  ];
}

/**
 * Map raw score (0-100) to Letter Grade and Grade Point using current configurable rules.
 */
export function calculateGradeFromMark(mark: number): { letter: string; gradePoint: number; status: 'PASS' | 'CONDITIONAL' | 'FAIL' } {
  const rules = getGradeScaleRules();
  const roundedMark = Math.round(mark);
  const match = rules.find(r => roundedMark >= r.minMark && roundedMark <= r.maxMark);
  if (match) {
    return { letter: match.letter, gradePoint: match.gradePoint, status: match.status };
  }
  // Default fallback if scale is out of range
  if (roundedMark >= 50) return { letter: 'C', gradePoint: 2.0, status: 'PASS' };
  return { letter: 'F', gradePoint: 0.0, status: 'FAIL' };
}

/**
 * Calculate GPA (SGPA) for a given set of course results.
 */
export function calculateSGPA(results: Pick<CourseResult, 'gradePoint' | 'creditHours'>[]): number {
  if (results.length === 0) return 0.0;
  let totalCredits = 0;
  let totalWeightedPoints = 0;

  for (const res of results) {
    totalCredits += res.creditHours;
    totalWeightedPoints += res.gradePoint * res.creditHours;
  }

  if (totalCredits === 0) return 0.0;
  const sgpa = totalWeightedPoints / totalCredits;
  return Math.round(sgpa * 100) / 100;
}

/**
 * Determine academic status based on CGPA / SGPA thresholds.
 */
export function determineAcademicStatus(cgpa: number): 'PASS' | 'PROBATION' | 'WARNING' | 'DISMISSED' {
  if (cgpa >= 2.0) return 'PASS';
  if (cgpa >= 1.75) return 'WARNING';
  if (cgpa >= 1.5) return 'PROBATION';
  return 'DISMISSED';
}

/**
 * Auto-select calculations type based on program studyLevel.
 */
export function getProgramCalculationType(studyLevel: 'DEGREE' | 'DIPLOMA' | 'SHORT_TRAINING' | string): 'DEGREE_CREDIT_HOUR' | 'TVET_TIME_BASED' | 'SHORT_TERM' {
  if (studyLevel === 'DEGREE') return 'DEGREE_CREDIT_HOUR';
  if (studyLevel === 'DIPLOMA') return 'TVET_TIME_BASED';
  return 'SHORT_TERM';
}

/**
 * Main Validation Suite for Single Course Result manual or excel entry.
 */
export interface ResultValidationError {
  type: 'ERROR' | 'WARNING';
  field?: string;
  message: string;
}

export function validateCourseResult(data: {
  studentId: string;
  courseCode: string;
  mark: number;
  academicYear: string;
  semester: string;
  programId: string;
}): ResultValidationError[] {
  const anomalies: ResultValidationError[] = [];
  const currentDb = db.get();

  // Check student existence
  const student = currentDb.students.find(s => s.studentId === data.studentId || s.id === data.studentId || s.applicationNumber === data.studentId || (s.fullName && s.fullName.toLowerCase().trim() === data.studentId.toLowerCase().trim()));
  if (!student) {
    anomalies.push({ type: 'ERROR', field: 'studentId', message: `Unknown Student ID: "${data.studentId}"` });
  } else if (student.programId && data.programId && student.programId !== data.programId) {
    anomalies.push({ type: 'WARNING', field: 'programId', message: `Student ${data.studentId} is enrolled in program "${student.programId}", differing from target program "${data.programId}".` });
  }

  // Check course existence
  const courses = currentDb.courses || [];
  const course = courses.find(c => c.code.toUpperCase() === data.courseCode.toUpperCase() && (!data.programId || c.programId === data.programId)) || courses.find(c => c.code.toUpperCase() === data.courseCode.toUpperCase());
  if (!course) {
    anomalies.push({ type: 'ERROR', field: 'courseCode', message: `Course code "${data.courseCode}" is not registered in this program.` });
  } else {
    if (!course.creditHours || course.creditHours <= 0) {
      anomalies.push({ type: 'ERROR', field: 'creditHours', message: `Course "${data.courseCode}" has missing or invalid credit hours.` });
    }
  }

  // Validate mark limits
  if (data.mark < 0 || data.mark > 100 || isNaN(data.mark)) {
    anomalies.push({ type: 'ERROR', field: 'mark', message: `Invalid Mark: ${data.mark}. Must be between 0 and 100.` });
  }

  // Validate academic context
  if (!data.academicYear || data.academicYear.trim().length < 4) {
    anomalies.push({ type: 'ERROR', field: 'academicYear', message: `Invalid Academic Year (e.g. "2025/2026" or "2018 E.C.")` });
  }
  if (!data.semester || data.semester.trim().length === 0) {
    anomalies.push({ type: 'ERROR', field: 'semester', message: `Missing semester specification` });
  }

  // Look for existing approved/review results in db
  const results = currentDb.courseResults || [];
  const existingResult = results.find(r => 
    (r.studentId === (student?.id || data.studentId) || r.studentId === data.studentId) && 
    r.courseId === (course?.id || '') && 
    r.academicYear === data.academicYear && 
    r.semester === data.semester
  );

  if (existingResult) {
    if (['APPROVED', 'REVIEW'].includes(existingResult.status)) {
      if (existingResult.mark !== data.mark) {
        anomalies.push({ 
          type: 'WARNING', 
          field: 'conflict', 
          message: `CONFLICT: Student already has APPROVED result with mark ${existingResult.mark} (${existingResult.letterGrade}), but Excel has mark ${data.mark}. Requires Registrar review.` 
        });
      } else {
        anomalies.push({ 
          type: 'WARNING', 
          field: 'courseCode', 
          message: `Identical approved result for course "${data.courseCode}" (Mark: ${existingResult.mark}) already exists in database.` 
        });
      }
    }
  }

  // Check for failed results / repeated courses
  const grades = calculateGradeFromMark(data.mark);
  if (grades.status === 'FAIL') {
    anomalies.push({ type: 'WARNING', field: 'mark', message: `Student failed course (Grade ${grades.letter}, raw mark ${data.mark}). Supplementary or repeating required.` });
  }

  return anomalies;
}

/**
 * TVET Module Validation Suite.
 */
export function validateTVETModuleResult(data: {
  studentId: string;
  moduleCode: string;
  theoryHours: number;
  practicalHours: number;
  ojtHours: number;
  academicYear: string;
  semesterOrPeriod: string;
  programId: string;
  mark?: number;
}): ResultValidationError[] {
  const anomalies: ResultValidationError[] = [];
  const currentDb = db.get();

  // Check student existence
  const student = currentDb.students.find(s => s.studentId === data.studentId || s.id === data.studentId || s.applicationNumber === data.studentId || (s.fullName && s.fullName.toLowerCase().trim() === data.studentId.toLowerCase().trim()));
  if (!student) {
    anomalies.push({ type: 'ERROR', field: 'studentId', message: `Unknown Student ID: "${data.studentId}"` });
  } else if (student.programId && data.programId && student.programId !== data.programId) {
    anomalies.push({ type: 'WARNING', field: 'programId', message: `Student ${data.studentId} is enrolled in program "${student.programId}", differing from target TVET program "${data.programId}".` });
  }

  // Check module existence
  const modules = currentDb.tvetModules || [];
  const tvetModule = modules.find(m => m.code.toUpperCase() === data.moduleCode.toUpperCase() && (!data.programId || m.programId === data.programId)) || modules.find(m => m.code.toUpperCase() === data.moduleCode.toUpperCase());
  if (!tvetModule) {
    anomalies.push({ type: 'ERROR', field: 'moduleCode', message: `TVET Module code "${data.moduleCode}" is not registered in this program.` });
  } else {
    const totalHours = Number(data.theoryHours) + Number(data.practicalHours) + Number(data.ojtHours);
    if (totalHours <= 0 && tvetModule.totalHours <= 0) {
      anomalies.push({ type: 'ERROR', field: 'totalHours', message: `Missing TVET training hours. Total training hours must be greater than zero.` });
    }
  }

  // Validate parameters
  if (data.theoryHours < 0 || data.practicalHours < 0 || data.ojtHours < 0) {
    anomalies.push({ type: 'ERROR', message: `Training hours cannot be negative.` });
  }

  if (data.mark !== undefined && (data.mark < 0 || data.mark > 100 || isNaN(data.mark))) {
    anomalies.push({ type: 'ERROR', field: 'mark', message: `Invalid TVET Score: ${data.mark}. Must be between 0 and 100.` });
  }

  // Check existing module results
  const results = currentDb.tvetModuleResults || [];
  const existingResult = results.find(r => 
    (r.studentId === (student?.id || data.studentId) || r.studentId === data.studentId) && 
    r.moduleId === (tvetModule?.id || '') && 
    r.academicYear === data.academicYear && 
    r.semesterOrPeriod === data.semesterOrPeriod
  );

  if (existingResult && ['APPROVED', 'REVIEW'].includes(existingResult.status)) {
    if (data.mark !== undefined && existingResult.competencyScore !== undefined && existingResult.competencyScore !== data.mark) {
      anomalies.push({
        type: 'WARNING',
        field: 'conflict',
        message: `CONFLICT: Existing APPROVED TVET competency score is ${existingResult.competencyScore}, Excel has ${data.mark}. Requires Registrar review.`
      });
    } else {
      anomalies.push({
        type: 'WARNING',
        field: 'moduleCode',
        message: `Identical approved result for module "${data.moduleCode}" already exists in database.`
      });
    }
  }

  return anomalies;
}

export interface ImportBatchSummary {
  totalExcelRows: number;
  validRows: number;
  errorRows: number;
  warningRows: number;
  duplicateRows: number;
  existingResultsCount: number;
  newResultsCount: number;
  conflictsCount: number;
}
