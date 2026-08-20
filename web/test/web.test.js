const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');

// הגדרת כתובת ה-API המקומית לפני טעינת השרת
process.env.API_URL = 'http://localhost:5000';
const app = require('../server');

let webServer;
let mockApiServer;

test.before(async () => {
  // הקמת שרת API דמי לצורך בדיקת היחידה של WEB
  mockApiServer = http.createServer((req, res) => {
    if (req.url === '/data') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ service: 'api', items: ['data1'] }));
    } else {
      res.writeHead(404);
      res.end();
    }
  });

  await new Promise((resolve) => mockApiServer.listen(5000, resolve));
  webServer = app.listen(3001);
});

test.after(async () => {
  await new Promise((resolve) => webServer.close(resolve));
  await new Promise((resolve) => mockApiServer.close(resolve));
});

test('GET /health returns required schema and status ok', async () => {
  const res = await fetch('http://localhost:3001/health');
  const data = await res.json();
  
  assert.strictEqual(res.status, 200);
  assert.strictEqual(data.status, 'ok');
  assert.ok('build' in data);
  assert.ok('commit' in data);
});

test('GET / returns HTML dashboard with API data', async () => {
  const res = await fetch('http://localhost:3001/');
  const text = await res.text();

  assert.strictEqual(res.status, 200);
  assert.ok(text.includes('Web Dashboard'));
  assert.ok(text.includes('data1'));
});