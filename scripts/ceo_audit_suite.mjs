import http from 'http';

function request(options, data, cookie) {
  return new Promise((resolve, reject) => {
    const headers = { ...(options.headers || {}) };
    if (data) headers['Content-Type'] = 'application/json';
    if (cookie) headers['Cookie'] = cookie;

    const req = http.request({ ...options, headers }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        let setCookie = res.headers['set-cookie'];
        let parsed = null;
        try { parsed = body ? JSON.parse(body) : body; } catch (e) { parsed = body; }
        resolve({ status: res.statusCode, headers: res.headers, setCookie, data: parsed, raw: body });
      });
    });
    req.on('error', (err) => {
      reject(err);
    });
    if (data) req.write(typeof data === 'string' ? data : JSON.stringify(data));
    req.end();
  });
}

async function runCeoAudit() {
  console.log('================================================================');
  console.log('OL-BRIGHT INTERNATIONAL COLLEGE — FORENSIC RUNTIME AUDIT SUITE');
  console.log('================================================================\n');

  const testMatrix = [];

  // 1. HEALTH & RUNTIME
  try {
    const health = await request({ host: 'localhost', port: 3000, path: '/api/health', method: 'GET' });
    testMatrix.push({
      category: 'Runtime & Health',
      test: 'GET /api/health responds with status ok',
      status: health.status === 200 && health.data?.status === 'ok' ? 'PASS' : 'FAIL',
      details: `HTTP ${health.status}, database status: ${health.data?.database}`
    });
  } catch (e) {
    testMatrix.push({ category: 'Runtime & Health', test: 'GET /api/health', status: 'FAIL', details: e.message });
  }

  // 2. AUTHENTICATION & SESSIONS
  let superCookie = '';
  let finCookie = '';
  let regCookie = '';
  let campusCookie = '';

  try {
    const superLogin = await request({ host: 'localhost', port: 3000, path: '/api/admin/login', method: 'POST' }, { username: 'admin', password: 'admin123' });
    superCookie = superLogin.setCookie ? superLogin.setCookie[0].split(';')[0] : '';
    testMatrix.push({
      category: 'Authentication',
      test: 'Super Admin Login & Cookie Issuance',
      status: superLogin.status === 200 && superLogin.data?.user?.role === 'SUPER_ADMIN' ? 'PASS' : 'FAIL',
      details: `Role: ${superLogin.data?.user?.role}, User: ${superLogin.data?.user?.username}`
    });

    const finLogin = await request({ host: 'localhost', port: 3000, path: '/api/admin/login', method: 'POST' }, { username: 'finance_admin', password: 'admin123' });
    finCookie = finLogin.setCookie ? finLogin.setCookie[0].split(';')[0] : '';

    const campusLogin = await request({ host: 'localhost', port: 3000, path: '/api/admin/login', method: 'POST' }, { username: 'diredawa_admin', password: 'admin123' });
    campusCookie = campusLogin.setCookie ? campusLogin.setCookie[0].split(';')[0] : '';

    // Invalid credentials
    const badLogin = await request({ host: 'localhost', port: 3000, path: '/api/admin/login', method: 'POST' }, { username: 'admin', password: 'wrongpassword' });
    testMatrix.push({
      category: 'Authentication',
      test: 'Reject Invalid Password (401)',
      status: badLogin.status === 401 ? 'PASS' : 'FAIL',
      details: `HTTP ${badLogin.status}`
    });
  } catch (e) {
    testMatrix.push({ category: 'Authentication', test: 'Login suite', status: 'FAIL', details: e.message });
  }

  // 3. PERSISTENCE & CRUD CYCLE: CAMPUSES
  let testCampusId = `audit_campus_${Date.now()}`;
  try {
    // Create
    const createCampus = await request({ host: 'localhost', port: 3000, path: '/api/admin/campuses', method: 'POST' }, {
      id: testCampusId,
      code: 'AC',
      name: { en: 'Audit Campus', om: 'Kaampasii Qorannoo', am: 'የኦዲት ካምፓስ' },
      status: 'ACTIVE',
      phone: '+251 91 578 3741',
      email: 'audit@olbright.edu.et',
      address: { en: 'Dire Dawa Test Blvd', om: 'Dire Dawa', am: 'ድሬ ዳዋ' }
    }, superCookie);

    // Read via Public API
    const getPublicCampuses = await request({ host: 'localhost', port: 3000, path: '/api/public/campuses', method: 'GET' });
    const foundCampus = getPublicCampuses.data?.find(c => c.id === testCampusId);

    // Update
    const updateCampus = await request({ host: 'localhost', port: 3000, path: `/api/admin/campuses/${testCampusId}`, method: 'PUT' }, {
      phone: '+251 91 999 8888',
      status: 'COMING_SOON'
    }, superCookie);

    // Verify update
    const verifyPublic = await request({ host: 'localhost', port: 3000, path: '/api/public/campuses', method: 'GET' });
    const updatedFound = verifyPublic.data?.find(c => c.id === testCampusId);

    // Delete
    const deleteCampus = await request({ host: 'localhost', port: 3000, path: `/api/admin/campuses/${testCampusId}`, method: 'DELETE' }, null, superCookie);
    const postDelete = await request({ host: 'localhost', port: 3000, path: '/api/public/campuses', method: 'GET' });
    const deletedFound = postDelete.data?.find(c => c.id === testCampusId);

    const campusPass = createCampus.status === 201 &&
                       foundCampus !== undefined &&
                       updateCampus.status === 200 &&
                       updatedFound?.phone === '+251 91 999 8888' &&
                       updatedFound?.status === 'COMING_SOON' &&
                       deleteCampus.status === 200 &&
                       deletedFound === undefined;

    testMatrix.push({
      category: 'Campus CRUD & Persistence',
      test: 'Create -> Read -> Update -> Read -> Delete -> Verify Absence',
      status: campusPass ? 'PASS' : 'FAIL',
      details: `Create HTTP ${createCampus.status}, Update HTTP ${updateCampus.status}, Delete HTTP ${deleteCampus.status}`
    });
  } catch (e) {
    testMatrix.push({ category: 'Campus CRUD & Persistence', test: 'Campus CRUD Cycle', status: 'FAIL', details: e.message });
  }

  // 4. PERSISTENCE & CRUD CYCLE: PROGRAMS & FEE ENGINE
  let testProgId = `audit_prog_${Date.now()}`;
  try {
    // Create Program
    const createProg = await request({ host: 'localhost', port: 3000, path: '/api/admin/programs', method: 'POST' }, {
      id: testProgId,
      name: { en: 'BSc Software Systems', om: 'BSc Software Systems', am: 'BSc ሶፍትዌር ሲስተምస్' },
      studyLevel: 'DEGREE',
      tuitionFee: 4200,
      registrationFee: 0,
      active: true,
      campusIds: ['dire_dawa', 'nekemte'],
      campusFees: {
        dire_dawa: { registrationFee: 0, tuitionFee: 4200 },
        nekemte: { registrationFee: 0, tuitionFee: 4200 }
      }
    }, superCookie);

    // Query Fee Engine
    const feeCheck = await request({ host: 'localhost', port: 3000, path: '/api/bot/calculate-fee', method: 'POST' }, {
      programId: testProgId,
      campusId: 'dire_dawa'
    });

    // Update Program Fee
    const updateProg = await request({ host: 'localhost', port: 3000, path: `/api/admin/programs/${testProgId}`, method: 'PUT' }, {
      tuitionFee: 4600,
      campusFees: {
        dire_dawa: { registrationFee: 0, tuitionFee: 4600 },
        nekemte: { registrationFee: 0, tuitionFee: 4600 }
      }
    }, superCookie);

    // Query Fee Engine Again to confirm immediate synchronization
    const feeCheckUpdated = await request({ host: 'localhost', port: 3000, path: '/api/bot/calculate-fee', method: 'POST' }, {
      programId: testProgId,
      campusId: 'dire_dawa'
    });

    // Delete test program
    const deleteProg = await request({ host: 'localhost', port: 3000, path: `/api/admin/programs/${testProgId}`, method: 'DELETE' }, null, superCookie);

    const progPass = (createProg.status === 200 || createProg.status === 201) &&
                     feeCheck.data?.totalFee === 4200 &&
                     updateProg.status === 200 &&
                     feeCheckUpdated.data?.totalFee === 4600 &&
                     deleteProg.status === 200;

    testMatrix.push({
      category: 'Program & Tuition Sync',
      test: 'Admin Program Fee Mutation -> Immediate Fee Engine Sync',
      status: progPass ? 'PASS' : 'FAIL',
      details: `Initial: ${feeCheck.data?.totalFee} ETB, After Admin Edit: ${feeCheckUpdated.data?.totalFee} ETB`
    });
  } catch (e) {
    testMatrix.push({ category: 'Program & Tuition Sync', test: 'Program Fee Cycle', status: 'FAIL', details: e.message });
  }

  // 5. CANONICAL STUDENT IDENTITY RESOLUTION & SYNCHRONIZATION
  try {
    const studentsRes = await request({ host: 'localhost', port: 3000, path: '/api/admin/students', method: 'GET' }, null, superCookie);
    const existingStudent = studentsRes.data[0];

    // Check resolution by:
    // 1) Database ID
    const byDbId = await request({ host: 'localhost', port: 3000, path: `/api/student/lookup?query=${existingStudent.id}`, method: 'GET' });
    // 2) Application Number
    const byAppNum = await request({ host: 'localhost', port: 3000, path: `/api/student/lookup?query=${existingStudent.applicationNumber}`, method: 'GET' });
    // 3) Phone Number
    const byPhone = await request({ host: 'localhost', port: 3000, path: `/api/student/lookup?query=${existingStudent.phone}`, method: 'GET' });

    const identityPass = byDbId.status === 200 &&
                         byAppNum.status === 200 &&
                         byPhone.status === 200 &&
                         byDbId.data?.student?.id === existingStudent.id &&
                         byAppNum.data?.student?.id === existingStudent.id &&
                         byPhone.data?.student?.id === existingStudent.id;

    testMatrix.push({
      category: 'Student Canonical Identity',
      test: 'Lookup by DB ID, App Number, and Registered Phone resolves to SAME canonical student',
      status: identityPass ? 'PASS' : 'FAIL',
      details: `Resolved Student: ${existingStudent.fullName} (${existingStudent.applicationNumber})`
    });
  } catch (e) {
    testMatrix.push({ category: 'Student Canonical Identity', test: 'Student Identity Resolution', status: 'FAIL', details: e.message });
  }

  // 6. FINANCE & PAYMENT VERIFICATION PIPELINE
  try {
    const studentsRes = await request({ host: 'localhost', port: 3000, path: '/api/admin/students', method: 'GET' }, null, superCookie);
    const targetStudent = studentsRes.data[0];

    // Add Charge
    const addCharge = await request({ host: 'localhost', port: 3000, path: `/api/admin/students/${targetStudent.id}/charges`, method: 'POST' }, {
      category: 'TUITION',
      amount: 3200,
      description: 'Audit Test Tuition Charge',
      adminName: 'Lead Auditor'
    }, superCookie);

    // Verify Payment
    const verifyPay = await request({ host: 'localhost', port: 3000, path: `/api/admin/students/${targetStudent.id}/verify-reject`, method: 'POST' }, {
      action: 'VERIFY',
      verifiedAmount: 3200,
      adminName: 'Lead Auditor'
    }, superCookie);

    // Confirm Student view reflects canonical status
    const studentView = await request({ host: 'localhost', port: 3000, path: `/api/student/lookup?query=${targetStudent.applicationNumber}`, method: 'GET' });

    const financePass = addCharge.status === 200 &&
                        verifyPay.status === 200 &&
                        verifyPay.data?.student?.paymentStatus === 'VERIFIED' &&
                        studentView.data?.student?.paymentStatus === 'VERIFIED';

    testMatrix.push({
      category: 'Finance & Payments',
      test: 'Charge -> Verify -> Canonical Record & Student View Payment Status Sync',
      status: financePass ? 'PASS' : 'FAIL',
      details: `Payment Status: ${studentView.data?.student?.paymentStatus}, Charges: ${addCharge.data?.charges?.length || 1}`
    });
  } catch (e) {
    testMatrix.push({ category: 'Finance & Payments', test: 'Finance Verification', status: 'FAIL', details: e.message });
  }

  // 7. REGISTRAR & ACADEMIC ENGINE
  try {
    const studentsRes = await request({ host: 'localhost', port: 3000, path: '/api/admin/students', method: 'GET' }, null, superCookie);
    const targetStudent = studentsRes.data[0];

    const coursesRes = await request({ host: 'localhost', port: 3000, path: '/api/admin/academic/courses', method: 'GET' }, null, superCookie);
    const course = coursesRes.data?.courses?.[0] || { id: 'course_test_1', code: 'ACCT-101', creditHours: 3 };

    // Record Mark = 95 -> A+ (4.0 GP, 12 Weighted GP for 3 CrHr)
    const gradeEntry = await request({ host: 'localhost', port: 3000, path: '/api/admin/academic/results/manual-entry', method: 'POST' }, {
      studentId: targetStudent.id,
      courseId: course.id,
      mark: 95,
      academicYear: '2025/2026',
      semester: 'Semester 1',
      programId: targetStudent.programId || 'acc_degree',
      status: 'APPROVED',
      adminName: 'Registrar Officer'
    }, superCookie);

    // Query Student Academic Record
    const recordRes = await request({ host: 'localhost', port: 3000, path: `/api/admin/academic/student-record/${targetStudent.id}`, method: 'GET' }, null, superCookie);
    const result = recordRes.data?.degreeResults?.find(r => r.courseId === course.id);

    const registrarPass = gradeEntry.status === 200 &&
                          recordRes.status === 200 &&
                          result?.letterGrade === 'A+' &&
                          result?.gradePoint === 4.0;

    testMatrix.push({
      category: 'Registrar Engine',
      test: 'Degree Grade Calculation: Mark 95 -> Letter A+ -> 4.0 GP -> Weighted GP',
      status: registrarPass ? 'PASS' : 'FAIL',
      details: `Letter: ${result?.letterGrade}, GradePoint: ${result?.gradePoint}, CH: ${result?.creditHours}`
    });
  } catch (e) {
    testMatrix.push({ category: 'Registrar Engine', test: 'Registrar Engine', status: 'FAIL', details: e.message });
  }

  // 8. RBAC SECURITY MATRIX
  try {
    // 1) Anonymous request to admin settings (Expect 401)
    const anonReq = await request({ host: 'localhost', port: 3000, path: '/api/admin/settings', method: 'GET' });

    // 2) Finance Admin attempting Super Admin mutation (Expect 403)
    const financeIllegal = await request({ host: 'localhost', port: 3000, path: '/api/admin/users', method: 'POST' }, {
      username: 'illegal_user',
      role: 'SUPER_ADMIN'
    }, finCookie);

    // 3) Campus Admin attempting cross-campus or super-admin mutation (Expect 403)
    const campusIllegal = await request({ host: 'localhost', port: 3000, path: '/api/admin/settings', method: 'PUT' }, {
      settings: { collegeName: { en: 'Hacked College', om: 'Hacked', am: 'Hacked' } }
    }, campusCookie);

    const rbacPass = anonReq.status === 401 && financeIllegal.status === 403 && campusIllegal.status === 403;

    testMatrix.push({
      category: 'RBAC Security Matrix',
      test: 'Server-side 401 (Anonymous) & 403 (Role Violations)',
      status: rbacPass ? 'PASS' : 'FAIL',
      details: `Anonymous: ${anonReq.status}, Finance->UserCreate: ${financeIllegal.status}, CampusAdmin->CollegeSettings: ${campusIllegal.status}`
    });
  } catch (e) {
    testMatrix.push({ category: 'RBAC Security Matrix', test: 'RBAC Security', status: 'FAIL', details: e.message });
  }

  // 9. PUBLIC STUDENT VERIFICATION & QR LOOKUP
  try {
    const studentsRes = await request({ host: 'localhost', port: 3000, path: '/api/admin/students', method: 'GET' }, null, superCookie);
    const targetStudent = studentsRes.data[0];

    // Valid student lookup
    const validVerify = await request({ host: 'localhost', port: 3000, path: `/api/public/verify-student?code=${targetStudent.applicationNumber}`, method: 'GET' });

    // Invalid lookup
    const invalidVerify = await request({ host: 'localhost', port: 3000, path: '/api/public/verify-student?code=NONEXISTENT_999', method: 'GET' });

    const publicPass = validVerify.status === 200 &&
                       validVerify.data?.verified === true &&
                       validVerify.data?.fullName === targetStudent.fullName &&
                       invalidVerify.status === 404;

    testMatrix.push({
      category: 'Public Verification API',
      test: 'Public Student Verification (/api/public/verify-student)',
      status: publicPass ? 'PASS' : 'FAIL',
      details: `Valid: HTTP 200 (${validVerify.data?.fullName}), Invalid: HTTP ${invalidVerify.status}`
    });
  } catch (e) {
    testMatrix.push({ category: 'Public Verification API', test: 'Public Verification', status: 'FAIL', details: e.message });
  }

  // 10. AUDIT LOG LEDGER
  try {
    const auditRes = await request({ host: 'localhost', port: 3000, path: '/api/admin/audit-logs', method: 'GET' }, null, superCookie);
    const hasLogs = auditRes.status === 200 && Array.isArray(auditRes.data) && auditRes.data.length > 0;
    const latest = auditRes.data?.[0];

    testMatrix.push({
      category: 'Audit Logs',
      test: 'Audit Log Ledger Records Sensitive Actions',
      status: hasLogs ? 'PASS' : 'FAIL',
      details: `Captured ${auditRes.data?.length} audit logs. Latest: [${latest?.action}] by ${latest?.adminName} on ${latest?.target}`
    });
  } catch (e) {
    testMatrix.push({ category: 'Audit Logs', test: 'Audit Logs', status: 'FAIL', details: e.message });
  }

  console.table(testMatrix);

  const allPassed = testMatrix.every(t => t.status === 'PASS');
  console.log(`\nAUDIT STATUS: ${allPassed ? 'ALL TESTS PASSED WITH 100% SUCCESS' : 'SOME TESTS FAILED'}`);
}

runCeoAudit();
