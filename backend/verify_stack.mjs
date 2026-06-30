// End-to-end verification harness.
// Boots a real in-memory MongoDB, starts the Express app, and exercises the
// auth APIs, JWT, and RBAC over HTTP. Run: node verify_stack.mjs
import { MongoMemoryServer } from 'mongodb-memory-server';

const results = [];
const record = (name, ok, detail = '') => {
  results.push({ name, ok, detail });
  // eslint-disable-next-line no-console
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  -> ' + detail : ''}`);
};

const PORT = 5099;
const base = `http://127.0.0.1:${PORT}`;

const j = async (res) => {
  const text = await res.text();
  try { return JSON.parse(text); } catch { return { raw: text }; }
};

let mongod;
let server;

try {
  mongod = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongod.getUri('medication_adherence');
  process.env.NODE_ENV = 'development';
  process.env.PORT = String(PORT);
  // Ensure JWT works even if .env is absent.
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'verify-secret';
  process.env.JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'verify-refresh-secret';

  const { default: connectDB } = await import('./src/config/db.js');
  const { default: app } = await import('./src/app.js');

  await connectDB();
  record('MongoDB connection', true, process.env.MONGO_URI.replace(/\/\/.*@/, '//'));

  await new Promise((resolve) => { server = app.listen(PORT, resolve); });
  record('Express server boots', true, base);

  // Health
  let r = await fetch(`${base}/api/health`);
  let b = await j(r);
  record('GET /api/health', r.status === 200 && b.success === true, `status ${r.status}`);

  const ts = Date.now();
  const patientEmail = `patient_${ts}@demo.com`;
  const doctorEmail = `doctor_${ts}@demo.com`;
  const password = 'Password123';

  // Register patient
  r = await fetch(`${base}/api/auth/register`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ firstName: 'Pat', lastName: 'Ient', email: patientEmail, phoneNumber: '+252610000001', password, role: 'patient', dateOfBirth: '1990-01-01', gender: 'male' }),
  });
  b = await j(r);
  const patientToken = b?.data?.accessToken;
  const patientRefresh = b?.data?.refreshToken;
  record('POST /api/auth/register (patient)', r.status === 201 && !!patientToken, `status ${r.status}`);

  // Register doctor
  r = await fetch(`${base}/api/auth/register`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ firstName: 'Doc', lastName: 'Tor', email: doctorEmail, phoneNumber: '+252610000002', password, role: 'doctor', licenseNumber: 'LIC-123', specialization: 'Cardiology', hospital: 'City Hospital' }),
  });
  b = await j(r);
  const doctorToken = b?.data?.accessToken;
  record('POST /api/auth/register (doctor)', r.status === 201 && !!doctorToken, `status ${r.status}`);

  // Duplicate registration rejected
  r = await fetch(`${base}/api/auth/register`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ firstName: 'Pat', lastName: 'Ient', email: patientEmail, phoneNumber: '+252610000001', password, role: 'patient' }),
  });
  record('Duplicate email rejected (409)', r.status === 409, `status ${r.status}`);

  // Validation error on bad email
  r = await fetch(`${base}/api/auth/register`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ firstName: 'X', lastName: 'Y', email: 'not-an-email', phoneNumber: '1', password: '123' }),
  });
  record('Validation rejects bad payload (400/422)', r.status === 400 || r.status === 422, `status ${r.status}`);

  // Login wrong password
  r = await fetch(`${base}/api/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: patientEmail, password: 'WrongPass1' }),
  });
  record('Login rejects wrong password (401)', r.status === 401, `status ${r.status}`);

  // Login correct
  r = await fetch(`${base}/api/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: patientEmail, password }),
  });
  b = await j(r);
  const loginToken = b?.data?.accessToken;
  record('POST /api/auth/login', r.status === 200 && !!loginToken, `status ${r.status}`);

  // JWT: protected /me with token
  r = await fetch(`${base}/api/auth/me`, { headers: { Authorization: `Bearer ${loginToken}` } });
  b = await j(r);
  record('JWT accepted on GET /api/auth/me', r.status === 200 && b?.data?.email === patientEmail, `status ${r.status}`);

  // JWT: no token rejected
  r = await fetch(`${base}/api/auth/me`);
  record('Missing token rejected (401)', r.status === 401, `status ${r.status}`);

  // JWT: tampered token rejected
  r = await fetch(`${base}/api/auth/me`, { headers: { Authorization: `Bearer ${loginToken}xx` } });
  record('Tampered token rejected (401)', r.status === 401, `status ${r.status}`);

  // Refresh token
  r = await fetch(`${base}/api/auth/refresh`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: patientRefresh }),
  });
  b = await j(r);
  record('POST /api/auth/refresh issues new access token', r.status === 200 && !!b?.data?.accessToken, `status ${r.status}`);

  // RBAC: patient forbidden on doctor-only route
  r = await fetch(`${base}/api/doctors/me/dashboard`, { headers: { Authorization: `Bearer ${patientToken}` } });
  record('RBAC blocks patient on doctor route (403)', r.status === 403, `status ${r.status}`);

  // RBAC: doctor allowed
  r = await fetch(`${base}/api/doctors/me/dashboard`, { headers: { Authorization: `Bearer ${doctorToken}` } });
  record('RBAC allows doctor on doctor route', r.status === 200, `status ${r.status}`);

  // 404 handler
  r = await fetch(`${base}/api/this-does-not-exist`);
  record('Unknown route returns 404', r.status === 404, `status ${r.status}`);
} catch (err) {
  record('Harness execution', false, err?.stack || String(err));
} finally {
  if (server) await new Promise((res) => server.close(res));
  if (mongod) await mongod.stop();
  const failed = results.filter((x) => !x.ok);
  // eslint-disable-next-line no-console
  console.log(`\n==== ${results.length - failed.length}/${results.length} checks passed ====`);
  process.exit(failed.length === 0 ? 0 : 1);
}
