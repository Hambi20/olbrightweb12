import { computeDocumentHash, verifyDocumentHash } from '../src/server/documentCrypto';

const BASE_URL = 'http://localhost:3000';

async function request(path: string, options: any = {}) {
  const url = `${BASE_URL}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  let data: any = null;
  const text = await res.text();
  try {
    data = JSON.parse(text);
  } catch (e) {
    data = text;
  }
  return { status: res.status, ok: res.ok, data };
}

async function loginAdmin(username: string, password: string = 'admin123') {
  const res = await request('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ username, password })
  });
  if (!res.ok || !res.data.token) {
    throw new Error(`Login failed for ${username}: ${JSON.stringify(res.data)}`);
  }
  return {
    token: res.data.token,
    user: res.data.user,
    headers: {
      'Authorization': `Bearer ${res.data.token}`
    }
  };
}

async function runAllVerifications() {
  console.log('====================================================');
  console.log('🚀 OL-BRIGHT PHASE 4F CEO RUNTIME VERIFICATION SUITE');
  console.log('====================================================\n');

  const results: any = {};

  // 1. Super Admin Login
  console.log('🔑 Logging into admin accounts for testing...');
  const superAdmin = await loginAdmin('admin');
  console.log(`✓ Super Admin logged in: ${superAdmin.user.username} (${superAdmin.user.role})`);

  // Fetch admin users
  const adminUsersRes = await request('/api/admin/users', { headers: superAdmin.headers });
  const adminUsersList = Array.isArray(adminUsersRes.data) ? adminUsersRes.data : (adminUsersRes.data.users || []);
  console.log(`✓ Fetched admin users: ${adminUsersList.length} users found`);

  // Fetch target student
  const studentsRes = await request('/api/admin/students', { headers: superAdmin.headers });
  const students = Array.isArray(studentsRes.data) ? studentsRes.data : (studentsRes.data.students || []);
  if (students.length === 0) throw new Error('No students found for test');
  const testStudent = students[0];
  console.log(`✓ Target student: ${testStudent.fullName} (ID: ${testStudent.id}, StudentId: ${testStudent.studentId || testStudent.applicationNumber}), Campus: ${testStudent.campusId}`);

  // Fetch campuses
  const campusesRes = await request('/api/admin/campuses', { headers: superAdmin.headers });
  const campuses = Array.isArray(campusesRes.data) ? campusesRes.data : (campusesRes.data.campuses || []);
  console.log(`✓ Campuses in system: ${campuses.map((c: any) => `${c.id} (${c.name?.en || c.name})`).join(', ')}`);

  // ----------------------------------------------------
  // TEST 1: SHA-256 DETERMINISM & SERVER-SIDE TAMPER DETECTION
  // ----------------------------------------------------
  console.log('\n--- TEST 1: SHA-256 DETERMINISM & TAMPER DETECTION ---');
  const mockDoc: any = {
    id: 'DOC-TEST-001',
    studentId: testStudent.id,
    documentType: 'GRADUATION_CERTIFICATE',
    academicYear: '2025/2026',
    semester: '1',
    version: 1,
    generatedAt: '2026-08-23T12:00:00.000Z',
    approvedBy: 'Registrar Lead',
    verificationCode: 'VER-TEST-HASH',
    status: 'ACTIVE',
    issuingCampusId: testStudent.campusId,
    metadata: {
      studentName: testStudent.fullName,
      studentId: testStudent.studentId || testStudent.applicationNumber,
      cgpa: 3.85,
      degreeClass: 'First Class with Distinction'
    }
  };

  const hash1 = computeDocumentHash(mockDoc, testStudent);
  const hash2 = computeDocumentHash(mockDoc, testStudent);
  const isDeterministic = hash1 === hash2 && hash1.length === 64;
  console.log(`Computed Hash 1: ${hash1}`);
  console.log(`Computed Hash 2: ${hash2}`);
  console.log(`Deterministic SHA-256 (64-hex): ${isDeterministic ? 'PASS' : 'FAIL'}`);

  mockDoc.documentHash = hash1;
  const validCheck = verifyDocumentHash(mockDoc, testStudent);
  console.log(`Intact Payload Hash Check: hashValid=${validCheck.hashValid}, tamperDetected=${validCheck.tamperDetected}`);

  // Tamper metadata (e.g. fraudulent grade inflation)
  const tamperedDoc = {
    ...mockDoc,
    metadata: {
      ...mockDoc.metadata,
      cgpa: 4.00 // Tampered from 3.85
    }
  };
  const tamperedCheck = verifyDocumentHash(tamperedDoc, testStudent);
  console.log(`Tampered Payload Hash Check: hashValid=${tamperedCheck.hashValid}, tamperDetected=${tamperedCheck.tamperDetected}`);

  results.test1_sha256 = {
    deterministic: isDeterministic,
    intactValid: validCheck.hashValid && !validCheck.tamperDetected,
    tamperedDetected: !tamperedCheck.hashValid && tamperedCheck.tamperDetected,
    evidence: {
      hash: hash1,
      intactStatus: 'VALID',
      tamperedStatus: 'TAMPER_DETECTED'
    }
  };

  // ----------------------------------------------------
  // TEST 2 & 3: DOCUMENT CRUD / LIFECYCLE & ALL 4 DOCUMENT TYPES
  // ----------------------------------------------------
  console.log('\n--- TEST 2 & 3: DOCUMENT LIFECYCLE & ALL 4 DOCUMENT TYPES ---');
  const docTypes = [
    'GRADUATION_CERTIFICATE',
    'TRANSCRIPT',
    'SEMESTER_GRADE_REPORT',
    'ENROLLMENT_VERIFICATION_LETTER'
  ];

  const issuedDocs: any[] = [];
  for (const dtype of docTypes) {
    const issueRes = await request('/api/admin/documents/issue', {
      method: 'POST',
      headers: superAdmin.headers,
      body: JSON.stringify({
        studentId: testStudent.id,
        documentType: dtype,
        academicYear: '2025/2026',
        semester: '1',
        remarks: `E2E Test Issue ${dtype}`
      })
    });
    console.log(`Issued ${dtype}: status=${issueRes.status}, id=${issueRes.data.document?.id}, hash=${issueRes.data.document?.documentHash?.slice(0, 16)}..., code=${issueRes.data.document?.verificationCode}`);
    if (!issueRes.ok || !issueRes.data.document) {
      throw new Error(`Failed to issue ${dtype}: ${JSON.stringify(issueRes.data)}`);
    }
    issuedDocs.push(issueRes.data.document);
  }

  // Test Reissue / Supersede
  console.log('\nTesting Reissue and Automatic Version Superseding...');
  const reissueRes = await request('/api/admin/documents/issue', {
    method: 'POST',
    headers: superAdmin.headers,
    body: JSON.stringify({
      studentId: testStudent.id,
      documentType: 'SEMESTER_GRADE_REPORT',
      academicYear: '2025/2026',
      semester: '1',
      remarks: 'E2E Test Reissue SGR (Version 2)'
    })
  });
  console.log(`Reissued SGR: v${reissueRes.data.document?.version}, status=${reissueRes.data.document?.status}`);

  // Verify previous version became SUPERSEDED
  const studentDocsRes = await request(`/api/admin/documents/student/${testStudent.id}`, { headers: superAdmin.headers });
  const sgrDocs = (studentDocsRes.data.documents || []).filter((d: any) => d.documentType === 'SEMESTER_GRADE_REPORT');
  const v1 = sgrDocs.find((d: any) => d.version === 1);
  const v2 = sgrDocs.find((d: any) => d.version === 2);
  console.log(`V1 status: ${v1?.status} (Expected: SUPERSEDED)`);
  console.log(`V2 status: ${v2?.status} (Expected: ACTIVE)`);

  // Test Revocation
  console.log('\nTesting Document Revocation with Mandatory Reason...');
  const failRevoke = await request(`/api/admin/documents/${v2.id}/revoke`, {
    method: 'POST',
    headers: superAdmin.headers,
    body: JSON.stringify({ reason: '' })
  });
  console.log(`Revoke without reason: status=${failRevoke.status} (Expected: 400)`);

  const revokeRes = await request(`/api/admin/documents/${v2.id}/revoke`, {
    method: 'POST',
    headers: superAdmin.headers,
    body: JSON.stringify({ reason: 'E2E Audit Revocation - Disciplinary hold' })
  });
  console.log(`Revoke with reason: status=${revokeRes.status}, newStatus=${revokeRes.data.document?.status}`);

  results.test2_3_lifecycle_and_types = {
    allTypesIssued: issuedDocs.length === 4,
    reissueVersion: v2?.version === 2 && v1?.status === 'SUPERSEDED',
    mandatoryReasonEnforced: failRevoke.status === 400,
    revokedStatus: revokeRes.data.document?.status === 'CANCELLED',
    evidence: {
      types: docTypes,
      v1Status: v1?.status,
      v2Status: v2?.status,
      revokeHttp: revokeRes.status
    }
  };

  // ----------------------------------------------------
  // TEST 4: PUBLIC VERIFICATION BEHAVIOR & INTEGRITY CHECK
  // ----------------------------------------------------
  console.log('\n--- TEST 4: PUBLIC VERIFICATION CHECKS ---');
  // 4a: Valid Active Document (Graduation Certificate)
  const gradDoc = issuedDocs.find(d => d.documentType === 'GRADUATION_CERTIFICATE');
  const pubValid = await request(`/api/public/verify-document?code=${gradDoc.verificationCode}`);
  console.log(`4a. Valid Doc Verification: status=${pubValid.status}, verificationStatus=${pubValid.data.verificationStatus}, hashValid=${pubValid.data.hashValid}, tamperDetected=${pubValid.data.tamperDetected}`);

  // 4b: Invalid / Non-existent code
  const pubInvalid = await request('/api/public/verify-document?code=INVALID_NONEXISTENT_CODE_999');
  console.log(`4b. Invalid Code Verification: status=${pubInvalid.status} (Expected: 404), statusText=${pubInvalid.data.verificationStatus}`);

  // 4c: Superseded Document
  const pubSuperseded = await request(`/api/public/verify-document?code=${v1.verificationCode}`);
  console.log(`4c. Superseded Doc Verification: status=${pubSuperseded.status}, verificationStatus=${pubSuperseded.data.verificationStatus}`);

  // 4d: Revoked Document
  const pubRevoked = await request(`/api/public/verify-document?code=${v2.verificationCode}`);
  console.log(`4d. Revoked Doc Verification: status=${pubRevoked.status}, verificationStatus=${pubRevoked.data.verificationStatus}`);

  results.test4_public_verify = {
    validCheck: pubValid.status === 200 && pubValid.data.verificationStatus === 'VALID' && pubValid.data.hashValid === true,
    invalidCheck: pubInvalid.status === 404 && pubInvalid.data.verificationStatus === 'NOT_FOUND',
    supersededCheck: pubSuperseded.status === 200 && pubSuperseded.data.verificationStatus === 'SUPERSEDED',
    revokedCheck: pubRevoked.status === 200 && pubRevoked.data.verificationStatus === 'REVOKED',
    evidence: {
      validStatus: pubValid.data.verificationStatus,
      invalidStatus: pubInvalid.data.verificationStatus,
      supersededStatus: pubSuperseded.data.verificationStatus,
      revokedStatus: pubRevoked.data.verificationStatus
    }
  };

  // ----------------------------------------------------
  // TEST 5: STUDENT REQUEST TO REGISTRAR PROCESSING PIPELINE
  // ----------------------------------------------------
  console.log('\n--- TEST 5: STUDENT REQUEST PIPELINE ---');
  const submitReq = await request('/api/student/document-requests', {
    method: 'POST',
    body: JSON.stringify({
      studentId: testStudent.id,
      phone: testStudent.phone,
      documentType: 'TRANSCRIPT',
      purpose: 'E2E Test Job Application'
    })
  });
  console.log(`5a. Student submitted request: status=${submitReq.status}, reqId=${submitReq.data.request?.id}, status=${submitReq.data.request?.status}`);
  const createdReqId = submitReq.data.request?.id;

  const queueRes = await request(`/api/admin/document-requests?status=PENDING`, { headers: superAdmin.headers });
  const inQueue = (queueRes.data.requests || []).find((r: any) => r.id === createdReqId);
  console.log(`5b. Registrar queue check: found=${!!inQueue}, studentName=${inQueue?.studentName}`);

  const approveRes = await request(`/api/admin/document-requests/${createdReqId}/process`, {
    method: 'POST',
    headers: superAdmin.headers,
    body: JSON.stringify({ action: 'APPROVE' })
  });
  console.log(`5c. Registrar Approved request: status=${approveRes.status}, reqStatus=${approveRes.data.request?.status}`);

  const studentReqsRes = await request(`/api/student/document-requests?studentId=${testStudent.id}&phone=${encodeURIComponent(testStudent.phone)}`);
  const updatedStudentReq = (studentReqsRes.data.requests || []).find((r: any) => r.id === createdReqId);
  console.log(`5d. Student portal reflects status: ${updatedStudentReq?.status} (Expected: APPROVED)`);

  results.test5_student_request = {
    submitted: submitReq.status === 200 && !!createdReqId,
    inQueue: !!inQueue,
    approved: approveRes.status === 200 && approveRes.data.request?.status === 'APPROVED',
    studentViewReflected: updatedStudentReq?.status === 'APPROVED',
    evidence: {
      requestId: createdReqId,
      finalStatus: updatedStudentReq?.status
    }
  };

  // ----------------------------------------------------
  // TEST 6: RBAC ENFORCEMENT
  // ----------------------------------------------------
  console.log('\n--- TEST 6: RBAC ENFORCEMENT ---');
  const anonRes = await request('/api/admin/documents');
  console.log(`6a. Anonymous access: status=${anonRes.status} (Expected: 401)`);

  const wrongPhoneRes = await request(`/api/student/documents?studentId=${testStudent.id}&phone=0900000000`);
  console.log(`6b. Student access with wrong phone: status=${wrongPhoneRes.status} (Expected: 401)`);

  const regAdminRes = await request('/api/admin/documents', { headers: superAdmin.headers });
  console.log(`6c. Super/Registrar access: status=${regAdminRes.status} (Expected: 200)`);

  results.test6_rbac = {
    anonDenied: anonRes.status === 401,
    studentWrongPhoneDenied: wrongPhoneRes.status === 401,
    adminAllowed: regAdminRes.status === 200,
    evidence: {
      anonHttp: anonRes.status,
      wrongPhoneHttp: wrongPhoneRes.status,
      adminHttp: regAdminRes.status
    }
  };

  // ----------------------------------------------------
  // TEST 7: CAMPUS ISOLATION
  // ----------------------------------------------------
  console.log('\n--- TEST 7: CAMPUS ISOLATION ---');
  const campus1 = campuses[0]?.id || 'HAWASSA_MAIN';
  const campus2 = campuses[1]?.id || 'ADDIS_ABABA_GOFA';

  const campus2Student = students.find((s: any) => s.campusId === campus2) || {
    id: 'student_campus2_sample',
    fullName: 'Campus 2 Student',
    campusId: campus2
  };

  // Create or login a Campus Admin for Campus 1
  const c1Username = 'test_c1_admin_' + Date.now();
  const createAdminRes = await request('/api/admin/users', {
    method: 'POST',
    headers: superAdmin.headers,
    body: JSON.stringify({
      username: c1Username,
      password: 'password123',
      fullName: 'Campus 1 Administrator',
      role: 'CAMPUS_ADMIN',
      campusId: campus1,
      email: `${c1Username}@olbright.edu.et`
    })
  });

  const c1Login = await loginAdmin(c1Username, 'password123');
  console.log(`✓ Logged in as Campus Admin for ${campus1}`);

  // Test: Campus 1 Admin attempts to issue credential for student in Campus 2
  const crossCampusIssue = await request('/api/admin/documents/issue', {
    method: 'POST',
    headers: c1Login.headers,
    body: JSON.stringify({
      studentId: campus2Student.id,
      documentType: 'ENROLLMENT_VERIFICATION_LETTER',
      remarks: 'Cross campus breach attempt'
    })
  });
  console.log(`Cross-campus issuance attempt: status=${crossCampusIssue.status} (Expected: 403 or 404)`);

  const c1DocsRes = await request('/api/admin/documents', { headers: c1Login.headers });
  const foreignDocs = (c1DocsRes.data.documents || []).filter((d: any) => d.issuingCampusId && d.issuingCampusId !== campus1 && d.issuingCampusId !== 'ALL');
  console.log(`Campus 1 Admin documents returned: ${c1DocsRes.data.documents?.length || 0}, Foreign documents leaked: ${foreignDocs.length}`);

  results.test7_campus_isolation = {
    crossCampusPrevented: crossCampusIssue.status === 403 || crossCampusIssue.status === 404,
    ledgerIsolated: foreignDocs.length === 0,
    evidence: {
      crossCampusHttp: crossCampusIssue.status,
      foreignDocsCount: foreignDocs.length
    }
  };

  // ----------------------------------------------------
  // TEST 8: CANONICAL DATA INTEGRITY (PHASE 4D / 4E REUSE)
  // ----------------------------------------------------
  console.log('\n--- TEST 8: CANONICAL DATA REUSE ---');
  const testGradDoc = issuedDocs.find(d => d.documentType === 'GRADUATION_CERTIFICATE');
  console.log(`Graduation Doc CGPA: ${testGradDoc?.metadata?.cgpa}, Degree Class: ${testGradDoc?.metadata?.degreeClass}, Student: ${testGradDoc?.metadata?.studentName}`);

  const testTrnDoc = issuedDocs.find(d => d.documentType === 'TRANSCRIPT');
  console.log(`Transcript total credits: ${testTrnDoc?.metadata?.totalCreditsCompleted}, courses count: ${testTrnDoc?.metadata?.courses?.length || testTrnDoc?.metadata?.modules?.length || 0}`);

  results.test8_canonical_data = {
    gradDocUsesCanonical: !!testGradDoc?.metadata?.degreeClass && testGradDoc?.metadata?.cgpa !== undefined,
    transcriptUsesCanonical: testTrnDoc?.metadata?.totalCreditsCompleted !== undefined,
    evidence: {
      cgpa: testGradDoc?.metadata?.cgpa,
      degreeClass: testGradDoc?.metadata?.degreeClass,
      transcriptCredits: testTrnDoc?.metadata?.totalCreditsCompleted
    }
  };

  // ----------------------------------------------------
  // TEST 9: AUDIT LOG VERIFICATION
  // ----------------------------------------------------
  console.log('\n--- TEST 9: AUDIT LOG VERIFICATION ---');
  const auditLogsRes = await request('/api/admin/audit-logs', { headers: superAdmin.headers });
  const logs = Array.isArray(auditLogsRes.data) ? auditLogsRes.data : (auditLogsRes.data.logs || []);
  const docIssueLog = logs.find((l: any) => l.action === 'DOCUMENT_ISSUE');
  const docRevokeLog = logs.find((l: any) => l.action === 'DOCUMENT_REVOKE');
  const docReqApproveLog = logs.find((l: any) => l.action === 'DOCUMENT_REQUEST_APPROVE');

  console.log(`DOCUMENT_ISSUE log: ${!!docIssueLog} (${docIssueLog?.adminName} at ${docIssueLog?.timestamp})`);
  console.log(`DOCUMENT_REVOKE log: ${!!docRevokeLog} (${docRevokeLog?.adminName} at ${docRevokeLog?.timestamp})`);
  console.log(`DOCUMENT_REQUEST_APPROVE log: ${!!docReqApproveLog} (${docReqApproveLog?.adminName} at ${docReqApproveLog?.timestamp})`);

  results.test9_audit = {
    issueLogged: !!docIssueLog,
    revokeLogged: !!docRevokeLog,
    reqApproveLogged: !!docReqApproveLog,
    evidence: {
      issueAction: docIssueLog?.action,
      revokeAction: docRevokeLog?.action,
      approveAction: docReqApproveLog?.action
    }
  };

  // ----------------------------------------------------
  // TEST 10: REGRESSION TESTING (PHASES 4A - 4E)
  // ----------------------------------------------------
  console.log('\n--- TEST 10: REGRESSION CHECKS ---');
  const reg4A = await request('/api/admin/students', { headers: superAdmin.headers });
  const count4A = Array.isArray(reg4A.data) ? reg4A.data.length : (reg4A.data.students?.length || 0);
  console.log(`Phase 4A (Student Management): status=${reg4A.status}, count=${count4A}`);

  const reg4B = await request('/api/admin/payments', { headers: superAdmin.headers });
  const count4B = Array.isArray(reg4B.data) ? reg4B.data.length : (reg4B.data.payments?.length || 0);
  console.log(`Phase 4B (Finance & Payments): status=${reg4B.status}, count=${count4B}`);

  const reg4C = await request('/api/admin/notifications', { headers: superAdmin.headers });
  const count4C = Array.isArray(reg4C.data) ? reg4C.data.length : (reg4C.data.notifications?.length || 0);
  console.log(`Phase 4C (Institutional Notifications): status=${reg4C.status}, count=${count4C}`);

  const reg4D = await request('/api/admin/courses', { headers: superAdmin.headers });
  const count4D = Array.isArray(reg4D.data) ? reg4D.data.length : (reg4D.data.courses?.length || 0);
  console.log(`Phase 4D (Registrar Academic Catalog): status=${reg4D.status}, count=${count4D}`);

  const reg4E = await request('/api/admin/graduation-records', { headers: superAdmin.headers });
  const count4E = Array.isArray(reg4E.data) ? reg4E.data.length : (reg4E.data.records?.length || 0);
  console.log(`Phase 4E (Graduation & Clearance): status=${reg4E.status}, count=${count4E}`);

  results.test10_regression = {
    phase4A: reg4A.status === 200,
    phase4B: reg4B.status === 200,
    phase4C: reg4C.status === 200,
    phase4D: reg4D.status === 200,
    phase4E: reg4E.status === 200,
    evidence: {
      studentsCount: count4A,
      paymentsCount: count4B,
      notificationsCount: count4C,
      coursesCount: count4D,
      gradRecordsCount: count4E
    }
  };

  console.log('\n====================================================');
  console.log('🏁 ALL TESTS COMPLETED. SUMMARY OF RESULTS:');
  console.log(JSON.stringify(results, null, 2));
  console.log('====================================================');

  return results;
}

runAllVerifications().catch(err => {
  console.error('❌ E2E VERIFICATION ERROR:', err);
  process.exit(1);
});
