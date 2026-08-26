import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';

// Generate Accounting Extension Grade Report 2018 batch.xlsx
function generateAccountingWorkbook() {
  const wb = XLSX.utils.book_new();

  // Multi-student Block Slip Format (Institutional OL-BRIGHT layout)
  const data: any[][] = [
    // BLOCK 1 - Student 1
    ['OL-BRIGHT INTERNATIONAL COLLEGE'],
    ['OFFICE OF THE REGISTRAR'],
    ['STUDENT\'S GRADE REPORT'],
    [],
    ['Name:', 'Helen Hailu Mengesha', '', 'ID No:', 'APP-2026-3127', '', 'Sex:', 'F'],
    ['Department:', 'Accounting & Finance', '', 'Program:', 'Degree Extension', '', 'Academic Year:', '2025/2026'],
    ['Year:', 'Year 1', '', 'Semester:', 'Semester 1', '', 'Batch:', '2018 E.C.'],
    [],
    ['Course Code', 'Course Title', 'Credit Hours', 'Raw Mark', 'Previous Grade', 'Grade', 'Grade Point'],
    ['ACCT-101', 'Principles of Accounting I', 4, 85, '-', 'A', 4.0],
    ['ACCT-102', 'Principles of Accounting II', 4, 76, '-', 'B+', 3.5],
    ['ACCT-201', 'Intermediate Financial Accounting I', 3, 68, '-', 'B-', 2.75],
    ['CS-101', 'Introduction to Computing', 3, 82, '-', 'A-', 3.75],
    [],
    ['Total Cr.Hr:', 14, 'Total Points:', 49.25, 'SGPA:', 3.52, 'Academic Status:', 'PASS'],
    [],
    ['------------------------------------------------------------------------------------------------------------------------'],
    [],
    // BLOCK 2 - Student 2 (Semester 2 with Previous Grade / Retake)
    ['OL-BRIGHT INTERNATIONAL COLLEGE'],
    ['OFFICE OF THE REGISTRAR'],
    ['STUDENT\'S GRADE REPORT'],
    [],
    ['Name:', 'Biniam Tsegaye Alemu', '', 'ID No:', 'APP-2026-8237', '', 'Sex:', 'M'],
    ['Department:', 'Accounting & Finance', '', 'Program:', 'Degree Extension', '', 'Academic Year:', '2025/2026'],
    ['Year:', 'Year 1', '', 'Semester:', 'Semester 2', '', 'Batch:', '2018 E.C.'],
    [],
    ['Course Code', 'Course Title', 'Credit Hours', 'Raw Mark', 'Previous Grade', 'Grade', 'Grade Point'],
    ['ACCT-202', 'Intermediate Financial Accounting II', 3, 92, '-', 'A+', 4.0],
    ['CS-101', 'Introduction to Computing', 3, 80, 'C', 'A-', 3.75],
    ['MATH-101', 'Freshman Mathematics', 3, 74, '-', 'B', 3.0],
    [],
    ['Total Cr.Hr:', 9, 'Total Points:', 32.25, 'SGPA:', 3.58, 'Academic Status:', 'PASS'],
    [],
    ['------------------------------------------------------------------------------------------------------------------------'],
    [],
    // BLOCK 3 - Student 3 (Contains a deliberate conflict test vs existing DB record for safety demonstration)
    ['OL-BRIGHT INTERNATIONAL COLLEGE'],
    ['OFFICE OF THE REGISTRAR'],
    ['STUDENT\'S GRADE REPORT'],
    [],
    ['Name:', 'Chala Gutema Tolera', '', 'ID No:', 'APP-2026-2964', '', 'Sex:', 'M'],
    ['Department:', 'Accounting & Finance', '', 'Program:', 'Degree Extension', '', 'Academic Year:', '2025/2026'],
    ['Year:', 'Year 1', '', 'Semester:', 'Semester 1', '', 'Batch:', '2018 E.C.'],
    [],
    ['Course Code', 'Course Title', 'Credit Hours', 'Raw Mark', 'Previous Grade', 'Grade', 'Grade Point'],
    ['ACCT-101', 'Principles of Accounting I', 4, 88, '-', 'A', 4.0],
    ['ACCT-102', 'Principles of Accounting II', 4, 91, '-', 'A+', 4.0],
    ['CS-101', 'Introduction to Computing', 3, 78, '-', 'B+', 3.5],
    [],
    ['Total Cr.Hr:', 11, 'Total Points:', 42.5, 'SGPA:', 3.86, 'Academic Status:', 'PASS']
  ];

  const ws = XLSX.utils.aoa_to_sheet(data);
  XLSX.utils.book_append_sheet(wb, ws, 'Accounting_2018_Batch');
  
  const outPath = path.join(process.cwd(), 'Accounting Extension Grade Report 2018 batch.xlsx');
  XLSX.writeFile(wb, outPath);

  // Also copy to public/templates for easy direct download in browser
  const publicDir = path.join(process.cwd(), 'public', 'templates');
  if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
  XLSX.writeFile(wb, path.join(publicDir, 'Accounting Extension Grade Report 2018 batch.xlsx'));
  console.log('Saved:', outPath);
}

// Generate HNS Extension Grade Report 2018 batch.xlsx (TVET Level II - IV format)
function generateHNSWorkbook() {
  const wb = XLSX.utils.book_new();

  // Multi-trainee Block Slip Format with TVET Time-Based Training Hours
  const data: any[][] = [
    // BLOCK 1 - Trainee 1
    ['OL-BRIGHT INTERNATIONAL COLLEGE'],
    ['OFFICE OF THE REGISTRAR'],
    ['TRAINEE\'S ACADEMIC RECORD — TVET SLIP'],
    [],
    ['Name:', 'Biniam Tsegaye Alemu', '', 'ID No:', 'APP-2026-8237', '', 'Sex:', 'M'],
    ['Department:', 'Hardware & Networking Systems', '', 'Program:', 'TVET Level II - IV', '', 'Academic Year:', '2025/2026'],
    ['Level:', 'Level II', '', 'Semester:', 'Semester 1', '', 'Batch:', '2018 E.C.'],
    [],
    ['Module Code', 'Module Title', 'Theory Hours', 'Practical Hours', 'OJT Hours', 'Total Hours', 'Raw Mark', 'Result'],
    ['HNS-201', 'Computer Hardware Fundamentals & Assembly', 25, 45, 20, 90, 85, 'COMPETENT'],
    ['HNS-202', 'Operating Systems Installation & Config', 20, 40, 20, 80, 78, 'COMPETENT'],
    ['HNS-203', 'Basic Network Cabling & Crimping', 15, 35, 10, 60, 92, 'COMPETENT'],
    [],
    ['Total Training Hours:', 230, 'Competency Summary:', 'ALL MODULES COMPETENT', 'Status:', 'PASS'],
    [],
    ['------------------------------------------------------------------------------------------------------------------------'],
    [],
    // BLOCK 2 - Trainee 2 (Level III)
    ['OL-BRIGHT INTERNATIONAL COLLEGE'],
    ['OFFICE OF THE REGISTRAR'],
    ['TRAINEE\'S ACADEMIC RECORD — TVET SLIP'],
    [],
    ['Name:', 'Helen Hailu Mengesha', '', 'ID No:', 'APP-2026-3127', '', 'Sex:', 'F'],
    ['Department:', 'Hardware & Networking Systems', '', 'Program:', 'TVET Level II - IV', '', 'Academic Year:', '2025/2026'],
    ['Level:', 'Level III', '', 'Semester:', 'Semester 1', '', 'Batch:', '2018 E.C.'],
    [],
    ['Module Code', 'Module Title', 'Theory Hours', 'Practical Hours', 'OJT Hours', 'Total Hours', 'Raw Mark', 'Result'],
    ['HNS-301', 'LAN Switching & Router Configurations', 30, 60, 30, 120, 88, 'COMPETENT'],
    ['HNS-302', 'Network Security & Firewall Setup', 25, 50, 25, 100, 82, 'COMPETENT'],
    ['HNS-303', 'Client-Server Infrastructure Management', 20, 40, 20, 80, 75, 'COMPETENT'],
    [],
    ['Total Training Hours:', 300, 'Competency Summary:', 'ALL MODULES COMPETENT', 'Status:', 'PASS']
  ];

  const ws = XLSX.utils.aoa_to_sheet(data);
  XLSX.utils.book_append_sheet(wb, ws, 'HNS_2018_Batch_TVET');
  
  const outPath = path.join(process.cwd(), 'HNS Extension Grade Report 2018 batch.xlsx');
  XLSX.writeFile(wb, outPath);

  // Also copy to public/templates for easy direct download in browser
  const publicDir = path.join(process.cwd(), 'public', 'templates');
  if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
  XLSX.writeFile(wb, path.join(publicDir, 'HNS Extension Grade Report 2018 batch.xlsx'));
  console.log('Saved:', outPath);
}

generateAccountingWorkbook();
generateHNSWorkbook();
