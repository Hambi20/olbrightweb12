import * as fs from 'fs';
import * as path from 'path';
import { parseInstitutionalRegistrarWorkbook } from '../src/server/registrarWorkbookParser';

function testParser() {
  console.log('========================================================');
  console.log('TESTING REAL REGISTRAR EXCEL WORKBOOKS EXTRACTION');
  console.log('========================================================');

  // Test 1: Accounting Extension Grade Report 2018 batch.xlsx
  const accPath = path.join(process.cwd(), 'Accounting Extension Grade Report 2018 batch.xlsx');
  const accBuffer = fs.readFileSync(accPath);
  const accResult = parseInstitutionalRegistrarWorkbook(
    accBuffer,
    'Accounting Extension Grade Report 2018 batch.xlsx',
    'acc_degree',
    '2025/2026',
    'Semester 1'
  );

  console.log('\n--- 1. ACCOUNTING EXTENSION WORKBOOK ---');
  console.log('Structure Type Detected:', accResult.structureType);
  console.log('Sheets Detected:', accResult.sheetsDetected);
  console.log('Students Detected:', accResult.studentsDetectedCount);
  console.log('Courses Detected:', accResult.coursesDetectedCount);
  console.log('Semesters Detected:', accResult.semestersDetected);
  console.log('Total Extracted Rows:', accResult.totalExtractedRows);
  console.log('Valid Rows:', accResult.validRowsCount);
  console.log('Errors:', accResult.errorRowsCount);
  console.log('Warnings:', accResult.warningRowsCount);
  console.log('Duplicates:', accResult.duplicateRowsCount);
  console.log('Existing DB Matches:', accResult.existingResultsCount);
  console.log('Conflicts:', accResult.conflictsCount);
  console.log('Sample Extracted Records:');
  console.table(
    accResult.samples.map(s => ({
      Student: s.fullName,
      ID: s.studentId,
      Program: s.programName || s.department,
      Semester: s.semester,
      Course: s.courseCode,
      RawMark: s.rawMark,
      PrevGrade: s.previousGrade,
      CalcGrade: s.calculatedGrade,
      CrHr: s.creditOrHours,
      Status: s.isConflict ? 'CONFLICT' : s.errors.length > 0 ? 'ERROR' : 'READY'
    }))
  );

  // Test 2: HNS Extension Grade Report 2018 batch.xlsx
  const hnsPath = path.join(process.cwd(), 'HNS Extension Grade Report 2018 batch.xlsx');
  const hnsBuffer = fs.readFileSync(hnsPath);
  const hnsResult = parseInstitutionalRegistrarWorkbook(
    hnsBuffer,
    'HNS Extension Grade Report 2018 batch.xlsx',
    'ict_tvet',
    '2025/2026',
    'Semester 1'
  );

  console.log('\n--- 2. HNS EXTENSION WORKBOOK (TVET) ---');
  console.log('Structure Type Detected:', hnsResult.structureType);
  console.log('Sheets Detected:', hnsResult.sheetsDetected);
  console.log('Students Detected:', hnsResult.studentsDetectedCount);
  console.log('Modules Detected:', hnsResult.coursesDetectedCount);
  console.log('Semesters/Periods Detected:', hnsResult.semestersDetected);
  console.log('Total Extracted Rows:', hnsResult.totalExtractedRows);
  console.log('Valid Rows:', hnsResult.validRowsCount);
  console.log('Sample Extracted Records (TVET):');
  console.table(
    hnsResult.samples.map(s => ({
      Student: s.fullName,
      ID: s.studentId,
      Level: s.yearOrLevel,
      Module: s.courseCode,
      Theory: s.theoryHours,
      Practical: s.practicalHours,
      OJT: s.ojtHours,
      TotalHours: s.creditOrHours,
      RawMark: s.rawMark,
      Result: s.calculatedGrade
    }))
  );
}

testParser();
