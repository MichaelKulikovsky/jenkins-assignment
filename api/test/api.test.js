const test = require('node:test');
const assert = require('node:assert');
const app = require('../server');

let server;

test.before(() => {
  server = app.listen(5001);
});

test.after(() => {
  server.close();
});

test('GET /health returns required schema and status ok', async () => {
  const res = await fetch('http://localhost:5001/health');
  const data = await res.json();
  
  assert.strictEqual(res.status, 200);
  assert.strictEqual(data.status, 'ok');
  assert.ok('build' in data);
  assert.ok('commit' in data);
});

test('GET /data returns JSON object with items', async () => {
  const res = await fetch('http://localhost:5001/data');
  const data = await res.json();
  
  assert.strictEqual(res.status, 200);
  assert.strictEqual(data.service, 'api');
  assert.ok(Array.isArray(data.items));
});