// Comprehensive End-to-End Admin Frontend/Backend Sync Test
import assert from 'assert';

const BASE_URL = 'http://localhost:3000';

async function main() {
  console.log('Starting E2E Admin Synchronization Test...');

  // 1. Authenticate as Super Admin
  const loginRes = await fetch(`${BASE_URL}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'admin123' })
  });
  assert.strictEqual(loginRes.status, 200, 'Super admin login must succeed');
  const loginData = await loginRes.json();
  const token = loginData.token;
  const cookie = loginRes.headers.get('set-cookie')?.split(';')[0] || '';
  const authHeaders = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
    ...(cookie ? { 'Cookie': cookie } : {})
  };

  console.log('✓ Super Admin authenticated.');

  // 2. Test Campus & Intake Schedule
  const campusToggleRes = await fetch(`${BASE_URL}/api/admin/campuses/dire_dawa`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ status: 'ACTIVE', adminName: 'Super Admin' })
  });
  assert.strictEqual(campusToggleRes.status, 200, 'Campus update must succeed');

  const intakeCreateRes = await fetch(`${BASE_URL}/api/admin/entrances`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      campusId: 'dire_dawa',
      academicYear: '2026/2027',
      openingDate: '2026-09-01',
      closingDate: '2026-10-30',
      capacity: 250,
      name: { om: 'Galmee 2026/27', am: 'የ2026/27 ምዝገባ', en: 'Intake 2026/27' },
      adminName: 'Super Admin'
    })
  });
  assert(intakeCreateRes.status === 200 || intakeCreateRes.status === 201, 'Intake creation must succeed');
  console.log('✓ Campus & Intake schedules synchronized.');

  // 3. Test Referral Campaign Creation & Public Validation
  const refCode = 'SYNC' + Math.floor(1000 + Math.random() * 9000);
  const refCreateRes = await fetch(`${BASE_URL}/api/admin/referrals`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      campaignName: 'Test E2E Campaign',
      code: refCode,
      campus: 'ALL_CAMPUSES',
      discountMode: 'FIXED_AMOUNT',
      discountValue: 350,
      appliedFeeType: 'BOTH_REGISTRATION_AND_MONTHLY',
      usageLimit: 50,
      expiryDate: '2026-12-31',
      adminName: 'Super Admin'
    })
  });
  assert(refCreateRes.status === 200 || refCreateRes.status === 201, 'Referral creation must succeed');

  const refValRes = await fetch(`${BASE_URL}/api/referrals/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: refCode, campusId: 'dire_dawa', programId: 'cs_degree' })
  });
  assert.strictEqual(refValRes.status, 200, 'Referral validation must succeed');
  const refValData = await refValRes.json();
  assert.strictEqual(refValData.valid, true, 'Referral must be valid');
  assert.strictEqual(refValData.discountValue, 350, 'Discount value must match');
  console.log('✓ Referral campaign creation & validation synchronized.');

  // 4. Test Student Mutation & Public Canonical Sync
  const studentsRes = await fetch(`${BASE_URL}/api/admin/students`, { headers: authHeaders });
  const students = await studentsRes.json();
  const testStudent = students[0];
  assert(testStudent, 'At least one student must exist in database');

  const updatedPhone = '+251911998877';
  const updateStudentRes = await fetch(`${BASE_URL}/api/admin/students/${testStudent.id}`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ phone: updatedPhone, adminName: 'Super Admin' })
  });
  assert.strictEqual(updateStudentRes.status, 200, 'Student phone update must succeed');

  // Verify that GET /api/admin/students returns updated phone
  const verifyAdminStudentRes = await fetch(`${BASE_URL}/api/admin/students`, { headers: authHeaders });
  const updatedStudents = await verifyAdminStudentRes.json();
  const refreshedStudent = updatedStudents.find(s => s.id === testStudent.id);
  assert.strictEqual(refreshedStudent.phone, updatedPhone, 'Admin API must immediately return updated phone');

  // Verify that public verification API resolves the student
  const pubQuery = testStudent.applicationNumber || testStudent.studentId || testStudent.id;
  const pubVerifyRes = await fetch(`${BASE_URL}/api/public/verify-student?id=${encodeURIComponent(pubQuery)}`);
  assert.strictEqual(pubVerifyRes.status, 200, 'Public verify must return 200');
  const pubVerifyData = await pubVerifyRes.json();
  assert.strictEqual(pubVerifyData.verified, true, 'Public verify must return verified: true');
  console.log('✓ Student canonical mutation & public sync verified.');

  // 5. Test Settings Update & Telegram Webhook
  const settingsRes = await fetch(`${BASE_URL}/api/admin/settings`, { headers: authHeaders });
  const settingsData = await settingsRes.json();
  settingsData.announcement = {
    en: 'E2E Testing System Active',
    om: 'Sirni Qorannoo E2E Hojiirra Jira',
    am: 'የኢ2ኢ የሙከራ ስርዓት እየሰራ ነው'
  };

  const updateSettingsRes = await fetch(`${BASE_URL}/api/admin/settings`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ settings: settingsData, adminName: 'Super Admin' })
  });
  assert.strictEqual(updateSettingsRes.status, 200, 'Settings update must succeed');

  const webhookRes = await fetch(`${BASE_URL}/api/telegram/set-webhook`, { headers: authHeaders });
  assert.strictEqual(webhookRes.status, 200, 'Telegram webhook endpoint must respond 200');
  console.log('✓ Settings update & Telegram webhook verified.');

  // 6. Test Content Management (News & Events)
  const createNewsRes = await fetch(`${BASE_URL}/api/admin/news`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      title: 'E2E Test News Announcement',
      summary: 'Automated test news item',
      content: 'Detailed description of the news item for testing.',
      category: 'General',
      campusId: 'dire_dawa',
      status: 'PUBLISHED',
      published: true,
      adminName: 'Super Admin'
    })
  });
  assert(createNewsRes.status === 200 || createNewsRes.status === 201, 'News creation must succeed');
  console.log('✓ Content Management (News) synchronized.');

  console.log('\n=============================================');
  console.log('ALL E2E ADMIN SYNCHRONIZATION TESTS PASSED! 100%');
  console.log('=============================================');
}

main().catch(err => {
  console.error('E2E TEST FAILED:', err);
  process.exit(1);
});
