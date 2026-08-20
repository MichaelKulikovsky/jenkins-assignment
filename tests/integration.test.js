const test = require('node:test');
const assert = require('node:assert');

const WEB_URL = process.env.WEB_URL || 'http://localhost:3000';

test('Integration Test: web service successfully fetches data from api service', async () => {
  const res = await fetch(WEB_URL);
  const text = await res.text();

  assert.strictEqual(res.status, 200);
  assert.ok(text.includes('Web Dashboard'));
  assert.ok(text.includes('data1'));
});