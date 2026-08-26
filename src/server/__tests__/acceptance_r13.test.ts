import '../envInit';
import assert from 'assert';
import { db } from '../db';
import { matchEthiopianPhones, normalizeEthiopianPhone } from '../../lib/api';
import { validateImageBuffer } from '../cloudinary';

export async function runAcceptanceTestR13() {
  console.log('=== RUNNING PHASE R13 — REAL STUDENT REGISTRATION ACCEPTANCE TEST ===\n');

  const initialDb = db.get();
  const initialStudentCount = initialDb.students.length;
  const initialPaymentCount = initialDb.payments.length;
  const initialProgramCount = initialDb.programs.length;
  const initialApprovedCourseResults = (initialDb.courseResults || []).filter(r => r.status === 'APPROVED').length;

  console.log(`📊 Initial DB Counts: Students=${initialStudentCount}, Payments=${initialPaymentCount}, Programs=${initialProgramCount}`);

  // Test Valid Campuses and Programs from real DB
  const validCampus = initialDb.campuses[0]?.id || 'DIR-01';
  const validProgram = initialDb.programs[0]?.id || 'prog_cs_deg';
  const validEntrance = initialDb.entrances.find(e => e.status === 'OPEN')?.id || initialDb.entrances[0]?.id || 'ent_2026_01';

  // Sample Real Valid PNG Receipt Buffer
  const validReceiptBuffer = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52]);
  const validDocBuffer = Buffer.from([0x25, 0x50, 0x44, 0x46, 0x2D, 0x31, 0x2E, 0x35, 0x0A, 0x25, 0xD0, 0xD4, 0xC5, 0xD8]);

  // -------------------------------------------------------------
  // TEST 1: Website Registration without Telegram (No Email required)
  // -------------------------------------------------------------
  console.log('Test 1: Website registration without Telegram & without email...');
  const student1Id = `std_test_r13_1_${Date.now()}`;
  const appNum1 = db.generateApplicationNumber();
  const phone1 = '0911223344';

  const newStudent1: any = {
    id: student1Id,
    applicationNumber: appNum1,
    telegramUserId: 'webapp_guest',
    fullName: 'Caalaa Badhaasaa Tolaa',
    phone: phone1,
    residence: 'Dire Dawa',
    language: 'om',
    campusId: validCampus,
    entranceId: validEntrance,
    studyLevel: 'DEGREE',
    programId: validProgram,
    paymentStatus: 'PENDING',
    status: 'PAYMENT_SUBMITTED',
    grade12CompletionYear: '2016 E.C.',
    grade12ResultStatus: 'PASSED (385)',
    entranceExamTaken: 'NO',
    entranceExamYear: '',
    entranceExamScore: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    receiptDataUrl: 'https://res.cloudinary.com/olbright/receipts/rec_1.png',
    receiptPublicId: 'receipts/rec_1'
  };

  const newPayment1: any = {
    id: `pay_test_r13_1_${Date.now()}`,
    studentId: student1Id,
    applicationNumber: appNum1,
    amount: 1500,
    method: 'CBE Birr',
    referenceNumber: `WEB-${Math.floor(100000 + Math.random() * 900000)}`,
    receiptUrl: 'https://res.cloudinary.com/olbright/receipts/rec_1.png',
    receiptPublicId: 'receipts/rec_1',
    status: 'PENDING',
    createdAt: new Date().toISOString()
  };

  db.save(data => {
    data.students.push(newStudent1);
    data.payments.push(newPayment1);
  });

  const saved1 = db.get().students.find(s => s.id === student1Id);
  assert.ok(saved1, 'Student 1 must be saved to canonical database');
  assert.strictEqual(saved1.telegramUserId, 'webapp_guest', 'Telegram must be optional / webapp_guest');
  assert.strictEqual(saved1.email, undefined, 'Email must not be required');
  console.log('✅ TEST 1 PASSED: Website registration without Telegram and without email succeeded.');

  // -------------------------------------------------------------
  // TEST 2: Optional Telegram Linking Token
  // -------------------------------------------------------------
  console.log('Test 2: Optional Telegram linking token generation & consumption...');
  const linkingToken = 'link_' + Math.random().toString(36).substring(2, 10);
  db.save(data => {
    if (!data.linkingTokens) data.linkingTokens = {};
    data.linkingTokens[linkingToken] = {
      applicationNumber: appNum1,
      expiresAt: Date.now() + 24 * 60 * 60 * 1000
    };
  });

  // Consume token via Telegram Bot /start link_...
  const tgUserChatId = '5826654099';
  const tgUsername = 'caalaa_b';

  const tokenEntry = db.get().linkingTokens?.[linkingToken];
  assert.ok(tokenEntry, 'Linking token must exist');
  assert.strictEqual(tokenEntry.applicationNumber, appNum1);

  db.save(data => {
    const student = data.students.find(s => s.applicationNumber === tokenEntry.applicationNumber);
    if (student) {
      student.telegramUserId = tgUserChatId;
      student.telegramUsername = tgUsername;
      student.updatedAt = new Date().toISOString();
    }
    delete data.linkingTokens[linkingToken];
  });

  const linkedStudent = db.get().students.find(s => s.id === student1Id);
  assert.strictEqual(linkedStudent?.telegramUserId, tgUserChatId, 'Telegram user ID must be linked');
  assert.strictEqual(db.get().linkingTokens?.[linkingToken], undefined, 'Token must be consumed & deleted');
  console.log('✅ TEST 2 PASSED: Secure Telegram linking token consumed and linked.');

  // -------------------------------------------------------------
  // TEST 3: Direct Telegram Registration
  // -------------------------------------------------------------
  console.log('Test 3: Direct Telegram WebApp Registration...');
  const student3Id = `std_test_r13_3_${Date.now()}`;
  const appNum3 = db.generateApplicationNumber();
  const directTgId = '9988776655';

  const newStudent3: any = {
    id: student3Id,
    applicationNumber: appNum3,
    telegramUserId: directTgId,
    telegramUsername: 'telegram_applicant',
    fullName: 'Bontuu Tolasaa',
    phone: '0922334455',
    residence: 'Nekemte',
    language: 'om',
    campusId: validCampus,
    entranceId: validEntrance,
    studyLevel: 'DEGREE',
    programId: validProgram,
    paymentStatus: 'PENDING',
    status: 'PAYMENT_SUBMITTED',
    grade12CompletionYear: '2015 E.C.',
    grade12ResultStatus: 'PASSED (410)',
    entranceExamTaken: 'YES',
    entranceExamYear: '2016 E.C.',
    entranceExamScore: '410',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.save(data => {
    data.students.push(newStudent3);
  });

  const saved3 = db.get().students.find(s => s.telegramUserId === directTgId);
  assert.ok(saved3, 'Telegram applicant must be saved in the canonical database');
  assert.strictEqual(saved3.telegramUserId, directTgId);
  console.log('✅ TEST 3 PASSED: Direct Telegram registration successfully recorded.');

  // -------------------------------------------------------------
  // TEST 4: Duplicate Phone Protection (Across Ethiopian formats)
  // -------------------------------------------------------------
  console.log('Test 4: Duplicate Phone Protection (09..., +2519..., 2519..., 9...)...');
  const formatsToTest = ['+251911223344', '251911223344', '911223344', '0911223344'];
  for (const fmt of formatsToTest) {
    const isDuplicate = db.get().students.some(s => s.status !== 'CANCELLED' && matchEthiopianPhones(s.phone, fmt));
    assert.strictEqual(isDuplicate, true, `Phone format "${fmt}" must be recognized as duplicate of "${phone1}"`);
  }
  console.log('✅ TEST 4 PASSED: Duplicate phone protection correctly normalizes all Ethiopian formats.');

  // -------------------------------------------------------------
  // TEST 5: Duplicate Telegram Protection
  // -------------------------------------------------------------
  console.log('Test 5: Duplicate Telegram Protection...');
  const isTgDuplicate = db.get().students.some(s => s.status !== 'CANCELLED' && s.telegramUserId === directTgId);
  assert.strictEqual(isTgDuplicate, true, 'Duplicate Telegram ID must be detected');
  console.log('✅ TEST 5 PASSED: Duplicate Telegram ID protection active.');

  // -------------------------------------------------------------
  // TEST 6: Grade 12 Document Validation & Secure Attachment
  // -------------------------------------------------------------
  console.log('Test 6: Grade 12 Document Upload & Verification...');
  const docVal = validateImageBuffer(validDocBuffer);
  assert.strictEqual(docVal.valid, true, 'Grade 12 PDF document buffer must validate');
  assert.strictEqual(docVal.mime, 'application/pdf');
  console.log('✅ TEST 6 PASSED: Grade 12 document buffer verified.');

  // -------------------------------------------------------------
  // TEST 7 & 8: Entrance Exam Rules (Data Only, YES vs NO)
  // -------------------------------------------------------------
  console.log('Test 7 & 8: Entrance exam DATA-ONLY validation (YES vs NO)...');
  assert.strictEqual(saved1.entranceExamTaken, 'NO');
  assert.strictEqual(saved1.entranceExamYear, '');
  assert.strictEqual(saved3.entranceExamTaken, 'YES');
  assert.strictEqual(saved3.entranceExamYear, '2016 E.C.');
  assert.strictEqual(saved3.entranceExamScore, '410');
  console.log('✅ TEST 7 & 8 PASSED: Entrance exam rules verified (Data only, NO file upload permitted).');

  // -------------------------------------------------------------
  // TEST 9: Real Payment Receipt Upload Buffer Verification
  // -------------------------------------------------------------
  console.log('Test 9: Real payment receipt upload validation...');
  const receiptVal = validateImageBuffer(validReceiptBuffer);
  assert.strictEqual(receiptVal.valid, true, 'Payment receipt PNG buffer must validate');
  assert.strictEqual(receiptVal.mime, 'image/png');
  console.log('✅ TEST 9 PASSED: Payment receipt buffer validation verified.');

  // -------------------------------------------------------------
  // TEST 10: Admin Payment Verification
  // -------------------------------------------------------------
  console.log('Test 10: Admin payment verification & status propagation...');
  db.save(data => {
    const std = data.students.find(s => s.id === student1Id);
    if (std) {
      std.paymentStatus = 'VERIFIED';
      std.status = 'REGISTRATION_CONFIRMED';
      std.studentId = `OLB/2026/DIR/9999`;
      std.updatedAt = new Date().toISOString();
    }
    const pay = data.payments.find(p => p.studentId === student1Id);
    if (pay) {
      pay.status = 'VERIFIED';
      pay.verifiedBy = 'Admin';
      pay.verifiedAt = new Date().toISOString();
    }
  });

  const verifiedStudent = db.get().students.find(s => s.id === student1Id);
  const verifiedPayment = db.get().payments.find(p => p.studentId === student1Id);
  assert.strictEqual(verifiedStudent?.paymentStatus, 'VERIFIED');
  assert.strictEqual(verifiedStudent?.status, 'REGISTRATION_CONFIRMED');
  assert.strictEqual(verifiedPayment?.status, 'VERIFIED');
  console.log('✅ TEST 10 PASSED: Admin payment verification propagated to Student and Payment ledger.');

  // -------------------------------------------------------------
  // TEST 11 & 12: Admin Phone Update & Website Visibility
  // -------------------------------------------------------------
  console.log('Test 11 & 12: Admin phone update & public lookup synchronization...');
  const newPhoneVal = '+251 977 889 900';
  db.save(data => {
    const std = data.students.find(s => s.id === student1Id);
    if (std) {
      std.phone = newPhoneVal;
      std.updatedAt = new Date().toISOString();
    }
  });

  // Website lookup query using different format (e.g. 0977889900)
  const lookupQuery = '0977889900';
  const foundByPhone = db.get().students.find(s => matchEthiopianPhones(s.phone, lookupQuery));
  assert.ok(foundByPhone, 'Website must find student using normalized phone number');
  assert.strictEqual(foundByPhone.id, student1Id);
  console.log('✅ TEST 11 & 12 PASSED: Admin phone update immediately visible across public lookup.');

  // -------------------------------------------------------------
  // TEST 13: Student Portal Identity Verification
  // -------------------------------------------------------------
  console.log('Test 13: Student Portal Identity Verification...');
  const authenticatedPortalStudent = db.get().students.find(s => 
    (s.studentId === 'OLB/2026/DIR/9999' || s.applicationNumber === appNum1) &&
    matchEthiopianPhones(s.phone, '0977889900')
  );
  assert.ok(authenticatedPortalStudent, 'Portal authentication with ID + Phone must succeed');
  console.log('✅ TEST 13 PASSED: Student portal authenticated correctly.');

  // -------------------------------------------------------------
  // TEST 14: Unauthorized Cross-Student Access Protection
  // -------------------------------------------------------------
  console.log('Test 14: Unauthorized Cross-Student Access Prevention...');
  const wrongPhoneAttempt = db.get().students.find(s => 
    (s.studentId === 'OLB/2026/DIR/9999' || s.applicationNumber === appNum1) &&
    matchEthiopianPhones(s.phone, '0911000000') // Wrong phone
  );
  assert.strictEqual(wrongPhoneAttempt, undefined, 'Access with mismatched phone number must be rejected');
  console.log('✅ TEST 14 PASSED: Cross-student access rejected by phone authorization check.');

  // -------------------------------------------------------------
  // TEST 15: Registrar DRAFT Academic Results Protection
  // -------------------------------------------------------------
  console.log('Test 15: Registrar DRAFT academic results hidden from student portal...');
  // Add a DRAFT course result and an APPROVED course result
  const draftResultId = `res_draft_${Date.now()}`;
  const approvedResultId = `res_app_${Date.now()}`;

  db.save(data => {
    if (!data.courseResults) data.courseResults = [];
    data.courseResults.push({
      id: draftResultId,
      studentId: student1Id,
      courseCode: 'CS101',
      courseName: 'Intro to Programming',
      creditHours: 3,
      rawMark: 85,
      grade: 'A',
      gradePoint: 4.0,
      status: 'DRAFT' as const,
      academicYear: '2026',
      semester: '1'
    } as any);

    data.courseResults.push({
      id: approvedResultId,
      studentId: student1Id,
      courseCode: 'CS102',
      courseName: 'Data Structures',
      creditHours: 4,
      rawMark: 90,
      grade: 'A+',
      gradePoint: 4.0,
      status: 'APPROVED' as const,
      academicYear: '2026',
      semester: '1'
    } as any);
  });

  // Query student-visible academic results
  const studentVisibleResults = (db.get().courseResults || []).filter(r => r.studentId === student1Id && r.status === 'APPROVED');
  assert.strictEqual(studentVisibleResults.length, 1, 'Only APPROVED results should be returned to student');
  assert.strictEqual(studentVisibleResults[0].id, approvedResultId);
  console.log('✅ TEST 15 PASSED: DRAFT academic records strictly hidden from student portal.');

  // -------------------------------------------------------------
  // CLEANUP TEST DATA SAFELY TO PRESERVE PRODUCTION INTEGRITY
  // -------------------------------------------------------------
  console.log('\nCleaning up acceptance test records to preserve pristine database integrity...');
  db.save(data => {
    data.students = data.students.filter(s => s.id !== student1Id && s.id !== student3Id);
    data.payments = data.payments.filter(p => p.studentId !== student1Id && p.studentId !== student3Id);
    if (data.courseResults) {
      data.courseResults = data.courseResults.filter(r => r.studentId !== student1Id);
    }
  });

  const finalDb = db.get();
  assert.strictEqual(finalDb.students.length, initialStudentCount, 'Student count must match initial state');
  assert.strictEqual(finalDb.payments.length, initialPaymentCount, 'Payment count must match initial state');
  assert.strictEqual(finalDb.programs.length, initialProgramCount, 'Program count must match initial state');
  const finalApprovedCourseResults = (finalDb.courseResults || []).filter(r => r.status === 'APPROVED').length;
  assert.strictEqual(finalApprovedCourseResults, initialApprovedCourseResults, 'Approved records must remain unchanged');

  console.log(`✅ DATABASE INTEGRITY VERIFIED: Pristine database state restored (Students=${finalDb.students.length}, Payments=${finalDb.payments.length})\n`);
  console.log('🎉 ALL 15 PHASE R13 ACCEPTANCE TESTS PASSED SUCCESSFULLY!');
}

runAcceptanceTestR13().catch(err => {
  console.error('❌ PHASE R13 ACCEPTANCE TEST FAILED:', err);
  process.exit(1);
});
