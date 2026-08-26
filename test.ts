import assert from 'assert';

async function runTests() {
  const baseUrl = 'http://localhost:3000';
  let passed = 0;
  let failed = 0;

  function run(name: string, fn: () => Promise<void>) {
    return fn().then(() => {
      console.log(`✅ [PASS] ${name}`);
      passed++;
    }).catch(err => {
      console.error(`❌ [FAIL] ${name}`);
      console.error(err);
      failed++;
    });
  }

  // Helper for requests
  async function request(path: string, options: any = {}) {
    const res = await fetch(`${baseUrl}${path}`, {
      headers: { 'Content-Type': 'application/json', ...options.headers },
      ...options,
    });
    const text = await res.text();
    let body;
    try { body = JSON.parse(text); } catch { body = text; }
    return { status: res.status, body };
  }

  console.log('Running tests...');

  // 1. Login session security
  let adminSessionId = '';
  await run('Login session security (Admin Login)', async () => {
    const res = await request('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username: 'superadmin', password: 'password123' }) // Assuming seed user
    });
    assert.strictEqual(res.status, 200, 'Login failed');
    assert.ok(res.body.ok);
    // get set-cookie
  });
  
}
runTests();
