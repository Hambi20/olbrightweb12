import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';

// This is an automated auth-verification script that spawns test servers on multiple ports to avoid EADDRINUSE conflicts
async function runVerification() {
  console.log('====================================================');
  console.log('🛡️  OL-BRIGHT ADMIN AUTHENTICATION & AUTHORIZATION AUDIT');
  console.log('====================================================\n');

  const DB_FILE = path.join(process.cwd(), 'data', 'db.json');
  if (!fs.existsSync(DB_FILE)) {
    console.error('Error: Database file db.json not found!');
    process.exit(1);
  }

  // Read original database state to restore at the end
  const originalDbContent = fs.readFileSync(DB_FILE, 'utf-8');
  const database = JSON.parse(originalDbContent);

  // Define unique tokens for each role to prevent session contamination
  const SUPER_ADMIN_TOKEN = 'test_token_super_admin_' + Date.now();
  const REG_ADMIN_NK_TOKEN = 'test_token_reg_admin_nk_' + Date.now();
  const FINANCE_ADMIN_NK_TOKEN = 'test_token_finance_admin_nk_' + Date.now();
  const CAMPUS_ADMIN_NK_TOKEN = 'test_token_campus_admin_nk_' + Date.now();

  const mockUsers = [
    {
      id: 'test_super_admin',
      username: 'test_super_admin',
      fullName: 'Test Super Admin',
      role: 'SUPER_ADMIN',
      email: 'test.super@olbright.edu.et'
    },
    {
      id: 'test_reg_admin_nk',
      username: 'test_reg_admin_nk',
      fullName: 'Test Nekemte Reg Admin',
      role: 'REGISTRATION_ADMIN',
      campusId: 'nekemte',
      email: 'test.reg.nk@olbright.edu.et'
    },
    {
      id: 'test_finance_admin_nk',
      username: 'test_finance_admin_nk',
      fullName: 'Test Nekemte Finance Admin',
      role: 'FINANCE_ADMIN',
      campusId: 'nekemte',
      email: 'test.finance.nk@olbright.edu.et'
    },
    {
      id: 'test_campus_admin_nk',
      username: 'test_campus_admin_nk',
      fullName: 'Test Nekemte Campus Admin',
      role: 'CAMPUS_ADMIN',
      campusId: 'nekemte',
      email: 'test.campus.nk@olbright.edu.et'
    }
  ];

  const expiresAt = new Date(Date.now() + 1000 * 60 * 60).toISOString(); // 1 hour expiry

  const mockSessions = [
    { token: SUPER_ADMIN_TOKEN, adminId: 'test_super_admin', expiresAt },
    { token: REG_ADMIN_NK_TOKEN, adminId: 'test_reg_admin_nk', expiresAt },
    { token: FINANCE_ADMIN_NK_TOKEN, adminId: 'test_finance_admin_nk', expiresAt },
    { token: CAMPUS_ADMIN_NK_TOKEN, adminId: 'test_campus_admin_nk', expiresAt }
  ];

  // Insert mock data for students & payments to audit scoping
  const mockStudents = [
    {
      id: 'test_stu_nekemte',
      applicationNumber: 'OLB-2026-NK0001',
      fullName: 'Nekemte Student',
      phone: '+251912000001',
      campusId: 'nekemte',
      programId: 'acc_degree',
      studyLevel: 'DEGREE',
      entranceId: '2026_ent1_nk',
      paymentStatus: 'PENDING',
      status: 'REGISTERED',
      createdAt: new Date().toISOString()
    },
    {
      id: 'test_stu_dire_dawa',
      applicationNumber: 'OLB-2026-DD0001',
      fullName: 'Dire Dawa Student',
      phone: '+251912000002',
      campusId: 'dire_dawa',
      programId: 'acc_degree',
      studyLevel: 'DEGREE',
      entranceId: '2026_ent1',
      paymentStatus: 'PENDING',
      status: 'REGISTERED',
      createdAt: new Date().toISOString()
    }
  ];

  const mockPayments = [
    {
      id: 'test_pay_nekemte',
      studentId: 'test_stu_nekemte',
      applicationNumber: 'OLB-2026-NK0001',
      amount: 1500,
      method: 'CBE Birr',
      referenceNumber: 'REF-NK-001',
      status: 'PENDING',
      createdAt: new Date().toISOString()
    },
    {
      id: 'test_pay_dire_dawa',
      studentId: 'test_stu_dire_dawa',
      applicationNumber: 'OLB-2026-DD0001',
      amount: 1500,
      method: 'CBE Birr',
      referenceNumber: 'REF-DD-001',
      status: 'PENDING',
      createdAt: new Date().toISOString()
    }
  ];

  // Update DB file with mock sessions, users, students, and payments (OPEN intakes)
  database.adminUsers = [...(database.adminUsers || []), ...mockUsers];
  database.adminSessions = [...(database.adminSessions || []), ...mockSessions];
  database.students = [...mockStudents, ...(database.students || [])];
  database.payments = [...mockPayments, ...(database.payments || [])];

  fs.writeFileSync(DB_FILE, JSON.stringify(database, null, 2), 'utf-8');
  console.log('📝 Test database primed with sessions and scoped mock records.');

  // Spawning the first test server on port 3005
  console.log('⏳ Starting isolated test server on port 3005 (OPEN intake)...');
  const serverProcess = spawn('npx', ['tsx', 'server.ts'], {
    env: { ...process.env, PORT: '3005', NODE_ENV: 'test', DISABLE_HMR: 'true' },
    detached: false
  });
  serverProcess.stdout.on('data', (data) => {
    const s = data.toString().trim();
    if (s.includes('DEBUG:')) console.log('[SERVER STDOUT]', s);
  });
  serverProcess.stderr.on('data', (data) => {
    const s = data.toString().trim();
    if (s.includes('error')) console.error('[SERVER STDERR]', s);
  });

  // Wait 4 seconds for the server to spin up
  await new Promise((resolve) => setTimeout(resolve, 4000));
  console.log('🚀 Test server running on port 3005. Initiating open-intake security assertions...');

  // Helper to make a request to a specific port
  async function makeRequest(port: number, method: string, path: string, token: string | null, body: any = null) {
    const headers: any = {};
    if (token) {
      headers['Cookie'] = `admin_token=${token}`;
    }
    if (body) {
      headers['Content-Type'] = 'application/json';
    }
    try {
      const response = await fetch(`http://localhost:${port}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined
      });
      let responseBody: any = null;
      try {
        responseBody = await response.json();
      } catch (e) {
        // Not JSON
      }
      return { status: response.status, body: responseBody };
    } catch (err: any) {
      return { status: 500, body: { error: err.message } };
    }
  }

  const results: { name: string; expected: string; actual: string; status: 'PASS' | 'FAIL'; note: string }[] = [];

  function assertRule(name: string, expectedStatus: number, response: any, validator?: (res: any) => boolean) {
    const isStatusOk = response.status === expectedStatus;
    const isValOk = validator ? validator(response) : true;
    const isPassed = isStatusOk && isValOk;

    results.push({
      name,
      expected: String(expectedStatus),
      actual: `${response.status} (${JSON.stringify(response.body)?.slice(0, 50)})`,
      status: isPassed ? 'PASS' : 'FAIL',
      note: isValOk ? 'OK' : 'Validation failed'
    });
  }

  // ----------------------------------------------------
  // TEST CASES - PORT 3005 (OPEN INTAKE)
  // ----------------------------------------------------

  // 1. Unauthenticated direct access bypass check
  const r1 = await makeRequest(3005, 'GET', '/api/telegram/status', null);
  assertRule('Direct unauthenticated access to /api/telegram/status must fail with 401', 401, r1);

  const r2 = await makeRequest(3005, 'POST', '/api/workspace/sheets/export-students', null, { title: 'Breach' });
  assertRule('Direct unauthenticated access to /api/workspace/sheets/export-students must fail with 401', 401, r2);

  const r3 = await makeRequest(3005, 'GET', '/api/admin/overview', null);
  assertRule('Direct unauthenticated access to /api/admin/overview must fail with 401', 401, r3);

  const r3b = await makeRequest(3005, 'GET', '/api/admin/users', null);
  assertRule('Direct unauthenticated access to /api/admin/users must fail with 401', 401, r3b);

  const r3c = await makeRequest(3005, 'GET', '/api/admin/payments', null);
  assertRule('Direct unauthenticated access to /api/admin/payments must fail with 401', 401, r3c);

  const r3d = await makeRequest(3005, 'GET', '/api/admin/audit-logs', null);
  assertRule('Direct unauthenticated access to /api/admin/audit-logs must fail with 401', 401, r3d);

  const r3e = await makeRequest(3005, 'POST', '/api/admin/entrances', null, {});
  assertRule('Direct unauthenticated access to /api/admin/entrances (POST) must fail with 401', 401, r3e);

  // 2. SUPER_ADMIN permissions
  const r4 = await makeRequest(3005, 'GET', '/api/admin/overview', SUPER_ADMIN_TOKEN);
  assertRule('SUPER_ADMIN can access dashboard overview metrics', 200, r4);

  const r5 = await makeRequest(3005, 'GET', '/api/admin/users', SUPER_ADMIN_TOKEN);
  assertRule('SUPER_ADMIN can manage user directory', 200, r5);

  const r5b = await makeRequest(3005, 'GET', '/api/admin/audit-logs', SUPER_ADMIN_TOKEN);
  assertRule('SUPER_ADMIN can read system audit logs', 200, r5b);

  // 3. REGISTRATION_ADMIN Nekemte scoping and intake rules
  const r6 = await makeRequest(3005, 'GET', '/api/admin/students', REG_ADMIN_NK_TOKEN);
  assertRule('REGISTRATION_ADMIN (Nekemte) can query Nekemte students list', 200, r6, (res) => {
    return Array.isArray(res.body) && res.body.every((s: any) => s.campusId === 'nekemte');
  });

  const r7 = await makeRequest(3005, 'GET', `/api/admin/students/test_stu_dire_dawa`, REG_ADMIN_NK_TOKEN);
  assertRule('REGISTRATION_ADMIN (Nekemte) is blocked from accessing Dire Dawa student details (403)', 403, r7);

  const r8 = await makeRequest(3005, 'PUT', `/api/admin/students/test_stu_dire_dawa`, REG_ADMIN_NK_TOKEN, { fullName: 'Hacked' });
  assertRule('REGISTRATION_ADMIN (Nekemte) is blocked from modifying Dire Dawa student details (403)', 403, r8);

  const r9 = await makeRequest(3005, 'GET', '/api/admin/users', REG_ADMIN_NK_TOKEN);
  assertRule('REGISTRATION_ADMIN is blocked from accessing admin user settings (403)', 403, r9);

  const r10 = await makeRequest(3005, 'GET', '/api/admin/audit-logs', REG_ADMIN_NK_TOKEN);
  assertRule('REGISTRATION_ADMIN is blocked from reading admin audit logs (403)', 403, r10);

  const r10b = await makeRequest(3005, 'GET', '/api/telegram/status', REG_ADMIN_NK_TOKEN);
  assertRule('REGISTRATION_ADMIN is blocked from accessing Telegram status (403)', 403, r10b);

  const r10c = await makeRequest(3005, 'POST', '/api/workspace/sheets/export-students', REG_ADMIN_NK_TOKEN, {});
  assertRule('REGISTRATION_ADMIN is blocked from exporting Workspace sheets (403)', 403, r10c);

  const r10d = await makeRequest(3005, 'PUT', '/api/admin/campuses/nekemte', REG_ADMIN_NK_TOKEN, {});
  assertRule('REGISTRATION_ADMIN is blocked from updating campuses (403)', 403, r10d);

  const r10e = await makeRequest(3005, 'POST', '/api/admin/entrances', REG_ADMIN_NK_TOKEN, {});
  assertRule('REGISTRATION_ADMIN is blocked from creating entrances (403)', 403, r10e);

  // ----------------------------------------------------
  // CLOSED INTAKE TEST - PORT 3006
  // ----------------------------------------------------
  console.log('\n⏳ Spinning up second isolated test server on port 3006 (CLOSED intake)...');
  
  // Create closed database JSON configuration
  const closedDb = JSON.parse(JSON.stringify(database));
  closedDb.entrances = closedDb.entrances.map((e: any) => {
    if (e.campusId === 'nekemte') {
      return { ...e, status: 'CLOSED' };
    }
    return e;
  });
  fs.writeFileSync(DB_FILE, JSON.stringify(closedDb, null, 2), 'utf-8');

  const closedServerProcess = spawn('npx', ['tsx', 'server.ts'], {
    env: { ...process.env, PORT: '3006', NODE_ENV: 'test', DISABLE_HMR: 'true' },
    detached: false
  });
  closedServerProcess.stdout.on('data', (data) => {
    const s = data.toString().trim();
    if (s.includes('DEBUG:')) console.log('[CLOSED-SERVER STDOUT]', s);
  });
  closedServerProcess.stderr.on('data', (data) => {
    const s = data.toString().trim();
    if (s.includes('error')) console.error('[CLOSED-SERVER STDERR]', s);
  });

  // Wait 4 seconds for the closed server to spin up
  await new Promise((resolve) => setTimeout(resolve, 4000));
  console.log('🚀 Test server running on port 3006. Initiating closed-intake security assertions...');

  const r11 = await makeRequest(3006, 'GET', '/api/admin/students', REG_ADMIN_NK_TOKEN);
  assertRule('REGISTRATION_ADMIN is blocked from listing students when Nekemte intake is closed (403)', 403, r11);

  const r12 = await makeRequest(3006, 'PUT', `/api/admin/students/test_stu_nekemte`, REG_ADMIN_NK_TOKEN, { fullName: 'New Name' });
  assertRule('REGISTRATION_ADMIN is blocked from updating a student when Nekemte intake is closed (403)', 403, r12);

  // ----------------------------------------------------
  // RESTORED OPEN INTAKE TEST - PORT 3007
  // ----------------------------------------------------
  console.log('\n⏳ Spinning up third isolated test server on port 3007 (OPEN intake for final assertions)...');
  fs.writeFileSync(DB_FILE, JSON.stringify(database, null, 2), 'utf-8');

  const finalServerProcess = spawn('npx', ['tsx', 'server.ts'], {
    env: { ...process.env, PORT: '3007', NODE_ENV: 'test', DISABLE_HMR: 'true' },
    detached: false
  });
  finalServerProcess.stdout.on('data', (data) => {
    const s = data.toString().trim();
    if (s.includes('DEBUG:')) console.log('[FINAL-SERVER STDOUT]', s);
  });
  finalServerProcess.stderr.on('data', (data) => {
    const s = data.toString().trim();
    if (s.includes('error')) console.error('[FINAL-SERVER STDERR]', s);
  });

  // Wait 4 seconds for final server to spin up
  await new Promise((resolve) => setTimeout(resolve, 4000));
  console.log('🚀 Test server running on port 3007. Initiating final scoping and bypass assertions...');

  // 4. FINANCE_ADMIN Nekemte scoping rules (on Port 3007)
  const r13 = await makeRequest(3007, 'GET', '/api/admin/payments', FINANCE_ADMIN_NK_TOKEN);
  assertRule('FINANCE_ADMIN (Nekemte) can query Nekemte payments list', 200, r13, (res) => {
    return Array.isArray(res.body) && res.body.every((p: any) => p.campusId === 'nekemte');
  });

  const r14 = await makeRequest(3007, 'GET', '/api/admin/students', FINANCE_ADMIN_NK_TOKEN);
  assertRule('FINANCE_ADMIN is blocked from querying students lists (403)', 403, r14);

  const r15 = await makeRequest(3007, 'POST', `/api/admin/payments/test_pay_dire_dawa/verify-reject`, FINANCE_ADMIN_NK_TOKEN, { action: 'VERIFY' });
  assertRule('FINANCE_ADMIN (Nekemte) is blocked from verifying a Dire Dawa payment (403)', 403, r15);

  const r16 = await makeRequest(3007, 'POST', `/api/admin/payments/test_pay_nekemte/verify-reject`, FINANCE_ADMIN_NK_TOKEN, { action: 'VERIFY' });
  assertRule('FINANCE_ADMIN (Nekemte) can verify a Nekemte payment', 200, r16);

  // 5. CAMPUS_ADMIN Nekemte scoping rules (on Port 3007)
  const r17 = await makeRequest(3007, 'GET', '/api/admin/students', CAMPUS_ADMIN_NK_TOKEN);
  assertRule('CAMPUS_ADMIN (Nekemte) can list Nekemte students', 200, r17, (res) => {
    return Array.isArray(res.body) && res.body.every((s: any) => s.campusId === 'nekemte');
  });

  const r18 = await makeRequest(3007, 'GET', `/api/admin/students/test_stu_dire_dawa`, CAMPUS_ADMIN_NK_TOKEN);
  assertRule('CAMPUS_ADMIN (Nekemte) is blocked from accessing Dire Dawa student details (403)', 403, r18);

  const r19 = await makeRequest(3007, 'GET', '/api/admin/users', CAMPUS_ADMIN_NK_TOKEN);
  assertRule('CAMPUS_ADMIN is blocked from accessing user management (403)', 403, r19);

  // 6. Security Bypass checks (on Port 3007)
  const r20 = await makeRequest(3007, 'PUT', `/api/admin/students/test_stu_nekemte`, REG_ADMIN_NK_TOKEN, { campusId: 'dire_dawa' });
  assertRule('REGISTRATION_ADMIN is blocked from changing a Nekemte student\'s campusId to Dire Dawa (403)', 403, r20);

  // Shut down all test servers
  serverProcess.kill();
  closedServerProcess.kill();
  finalServerProcess.kill();

  // Restore database
  fs.writeFileSync(DB_FILE, originalDbContent, 'utf-8');
  console.log('\n🧹 All test servers stopped. Database state restored and test accounts purged.');

  // Render visual report
  console.log('\n========================================================================================================================');
  console.log('| TEST CASE                                                                                   | EXPECTED | ACTUAL | STATUS |');
  console.log('========================================================================================================================');
  for (const r of results) {
    const statusSymbol = r.status === 'PASS' ? '🟢 PASS' : '🔴 FAIL';
    console.log(
      `| ${r.name.padEnd(90)} | ${r.expected.padEnd(8)} | ${String(r.actual).slice(0, 6).padEnd(6)} | ${statusSymbol.padEnd(6)} |`
    );
  }
  console.log('========================================================================================================================\n');

  const allPassed = results.every(r => r.status === 'PASS');
  if (allPassed) {
    console.log('🎉 SUCCESS: All role security and campus scoping rules passed successfully!');
    process.exit(0);
  } else {
    console.log('❌ FAILURE: Security violations or bypasses found during authorization audit.');
    process.exit(1);
  }
}

runVerification();
