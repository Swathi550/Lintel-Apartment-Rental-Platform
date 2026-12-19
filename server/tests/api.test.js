// Integration tests: boots the real Express app against a real MongoDB.
// Run with: npm test   (needs MONGODB_URI pointing at a throwaway database)
process.env.NODE_ENV = 'test';
process.env.GEMINI_API_KEY = 'test-key';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';

let server, base, mock, mockCalls = [];
const call = async (method, path, { token, body } = {}) => {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json().catch(() => ({})) };
};
const reg = async (role, n) => (await call('POST', '/api/auth/register', { body: { name: `${role} ${n}`, email: `${role}${n}@x.test`.toLowerCase(), password: 'Secret123', role } })).data;

before(async () => {
  // Fake Gemini endpoint (tests only) so we can verify request shape and response parsing
  mock = http.createServer((req, res) => {
    let b = '';
    req.on('data', (c) => (b += c));
    req.on('end', () => {
      mockCalls.push({ url: req.url, key: req.headers['x-goog-api-key'], body: JSON.parse(b) });
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ candidates: [{ content: { parts: [{ text: 'A bright, well-kept home.' }] } }] }));
    });
  }).listen(0);
  process.env.GEMINI_API_BASE = `http://127.0.0.1:${mock.address().port}/v1beta`;
  const { default: app } = await import('../src/app.js');
  await mongoose.connect(process.env.MONGODB_URI);
  await mongoose.connection.dropDatabase();
  await Promise.all(mongoose.modelNames().map((m) => mongoose.model(m).init()));
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  server.close();
  mock.close();
});

const state = {};

test('registration validates input and hashes passwords', async () => {
  assert.equal((await call('POST', '/api/auth/register', { body: { name: 'A', email: 'bad', password: '1', role: 'Admin' } })).status, 400);
  state.landlord = await reg('Landlord', 1);
  state.other = await reg('Landlord', 2);
  state.tenant = await reg('Tenant', 1);
  state.tenant2 = await reg('Tenant', 2);
  assert.ok(state.landlord.token);
  assert.equal(state.landlord.user.password, undefined);
  const raw = await mongoose.connection.collection('users').findOne({ email: 'landlord1@x.test' });
  assert.match(raw.password, /^\$2[aby]\$12\$/);
  assert.equal((await call('POST', '/api/auth/register', { body: { name: 'Dup', email: 'landlord1@x.test', password: 'Secret123', role: 'Tenant' } })).status, 409);
});

test('login succeeds, fails generically, and /me needs a valid token', async () => {
  const ok = await call('POST', '/api/auth/login', { body: { email: 'tenant1@x.test', password: 'Secret123' } });
  assert.equal(ok.status, 200);
  assert.equal((await call('POST', '/api/auth/login', { body: { email: 'tenant1@x.test', password: 'wrong' } })).status, 401);
  assert.equal((await call('POST', '/api/auth/login', { body: { email: 'nobody@x.test', password: 'Secret123' } })).data.message, 'Incorrect email or password.');
  assert.equal((await call('GET', '/api/auth/me')).status, 401);
  assert.equal((await call('GET', '/api/auth/me', { token: 'garbage' })).status, 401);
  assert.equal((await call('GET', '/api/auth/me', { token: ok.data.token })).data.user.role, 'Tenant');
});

test('only landlords create properties; public can list them', async () => {
  const body = { title: 'Test Flat', location: 'Kochi', price: 20000, bedrooms: 2, amenities: ['Lift'], propertyType: 'Apartment' };
  assert.equal((await call('POST', '/api/properties', { body })).status, 401);
  assert.equal((await call('POST', '/api/properties', { token: state.tenant.token, body })).status, 403);
  assert.equal((await call('POST', '/api/properties', { token: state.landlord.token, body: { ...body, price: 'abc' } })).status, 400);
  const created = await call('POST', '/api/properties', { token: state.landlord.token, body });
  assert.equal(created.status, 201);
  state.prop = created.data.property;
  await call('POST', '/api/properties', { token: state.landlord.token, body: { ...body, title: 'Pricey Villa', location: 'Mumbai', price: 90000, propertyType: 'Villa' } });
  const list = await call('GET', '/api/properties');
  assert.equal(list.status, 200);
  assert.equal(list.data.count, 2);
  assert.equal((await call('GET', '/api/properties?minPrice=50000')).data.count, 1);
  assert.equal((await call('GET', '/api/properties?location=koch')).data.count, 1);
  assert.equal((await call('GET', '/api/properties?location[$ne]=x')).status, 400); // NoSQL operator injection rejected
  assert.equal((await call('GET', `/api/properties/${state.prop._id}`)).data.property.title, 'Test Flat');
});

test('landlord ownership is enforced on update/delete', async () => {
  const id = state.prop._id;
  assert.equal((await call('PUT', `/api/properties/${id}`, { token: state.other.token, body: { price: 1 } })).status, 403);
  assert.equal((await call('DELETE', `/api/properties/${id}`, { token: state.other.token })).status, 403);
  assert.equal((await call('PUT', `/api/properties/${id}`, { token: state.tenant.token, body: { price: 1 } })).status, 403);
  const upd = await call('PUT', `/api/properties/${id}`, { token: state.landlord.token, body: { price: 21000 } });
  assert.equal(upd.status, 200);
  assert.equal(upd.data.property.price, 21000);
  // landlord field cannot be reassigned through the body
  const hijack = await call('PUT', `/api/properties/${id}`, { token: state.landlord.token, body: { landlord: state.other.user._id } });
  assert.equal(hijack.data.property.landlord, state.landlord.user._id);
});

test('tenant rental requests: create, no duplicates, role-gated', async () => {
  const body = { propertyId: state.prop._id, message: 'Hello' };
  assert.equal((await call('POST', '/api/requests', { token: state.landlord.token, body })).status, 403);
  const r = await call('POST', '/api/requests', { token: state.tenant.token, body });
  assert.equal(r.status, 201);
  assert.equal(r.data.request.status, 'Pending');
  state.request = r.data.request;
  assert.equal((await call('POST', '/api/requests', { token: state.tenant.token, body })).status, 409);
  assert.equal((await call('POST', '/api/requests', { token: state.tenant2.token, body: { propertyId: '123' } })).status, 400);
  assert.equal((await call('GET', '/api/requests/mine', { token: state.tenant.token })).data.requests.length, 1);
});

test('landlord sees only requests for their own properties', async () => {
  const mine = await call('GET', '/api/requests/my-properties?status=Pending', { token: state.landlord.token });
  assert.equal(mine.status, 200);
  assert.equal(mine.data.count, 1);
  assert.equal(mine.data.requests[0].tenant.email, 'tenant1@x.test');
  assert.equal((await call('GET', '/api/requests/my-properties', { token: state.other.token })).data.count, 0);
  assert.equal((await call('GET', '/api/requests/my-properties', { token: state.tenant.token })).status, 403);
  assert.equal((await call('GET', '/api/requests/my-properties')).status, 401);
  assert.equal((await call('GET', `/api/properties/${state.prop._id}/requests`, { token: state.other.token })).status, 403);
  assert.equal((await call('GET', `/api/properties/${state.prop._id}/requests`, { token: state.landlord.token })).data.count, 1);
});

test('only the owning landlord can accept or reject; decisions are final', async () => {
  const id = state.request._id;
  assert.equal((await call('PATCH', `/api/requests/${id}`, { token: state.other.token, body: { status: 'Accepted' } })).status, 403);
  assert.equal((await call('PATCH', `/api/requests/${id}`, { token: state.tenant.token, body: { status: 'Accepted' } })).status, 403);
  assert.equal((await call('PATCH', `/api/requests/${id}`, { token: state.landlord.token, body: { status: 'Pending' } })).status, 400);
  const ok = await call('PATCH', `/api/requests/${id}`, { token: state.landlord.token, body: { status: 'Accepted' } });
  assert.equal(ok.data.request.status, 'Accepted');
  assert.equal((await call('PATCH', `/api/requests/${id}`, { token: state.landlord.token, body: { status: 'Rejected' } })).status, 400);
  assert.equal((await call('DELETE', `/api/requests/${id}`, { token: state.tenant.token })).status, 400); // accepted can't be withdrawn
});

test('tenant can withdraw a pending request; only their own', async () => {
  const p2 = (await call('GET', '/api/properties')).data.properties.find((p) => p.title === 'Pricey Villa');
  const r = await call('POST', '/api/requests', { token: state.tenant2.token, body: { propertyId: p2._id } });
  assert.equal((await call('DELETE', `/api/requests/${r.data.request._id}`, { token: state.tenant.token })).status, 403);
  assert.equal((await call('DELETE', `/api/requests/${r.data.request._id}`, { token: state.tenant2.token })).status, 200);
});

test('AI description calls Gemini with the key and returns the generated text', async () => {
  const body = { keywords: 'sea view, quiet, near metro', location: 'Kochi' };
  assert.equal((await call('POST', '/api/ai/description', { token: state.tenant.token, body })).status, 403);
  assert.equal((await call('POST', '/api/ai/description', { token: state.landlord.token, body: { keywords: [] } })).status, 400);
  const res = await call('POST', '/api/ai/description', { token: state.landlord.token, body });
  assert.equal(res.status, 200);
  assert.equal(res.data.description, 'A bright, well-kept home.');
  const sent = mockCalls.at(-1);
  assert.match(sent.url, /models\/gemini-3\.5-flash-lite:generateContent$/);
  assert.equal(sent.key, 'test-key');
  assert.match(sent.body.contents[0].parts[0].text, /sea view, quiet, near metro/);
});

test('recommendations are role-gated and personalised', async () => {
  assert.equal((await call('GET', '/api/recommendations', { token: state.landlord.token })).status, 403);
  const t = await call('GET', '/api/recommendations', { token: state.tenant2.token });
  assert.equal(t.status, 200);
  assert.ok(Array.isArray(t.data.recommendations));
});

test('deleting a property removes its requests and respects ownership', async () => {
  assert.equal((await call('DELETE', `/api/properties/${state.prop._id}`, { token: state.landlord.token })).status, 200);
  assert.equal((await call('GET', `/api/properties/${state.prop._id}`)).status, 404);
  assert.equal(await mongoose.model('RentalRequest').countDocuments({ property: state.prop._id }), 0);
});

test('AI endpoint reports a clear 503 when no API key is configured', async () => {
  const { env } = await import('../src/config/env.js');
  const saved = env.geminiKey;
  env.geminiKey = '';
  const res = await call('POST', '/api/ai/description', { token: state.landlord.token, body: { keywords: 'quiet' } });
  env.geminiKey = saved;
  assert.equal(res.status, 503);
  assert.match(res.data.message, /GEMINI_API_KEY/);
});
