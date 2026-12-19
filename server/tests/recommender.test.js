import { test } from 'node:test';
import assert from 'node:assert/strict';
import { recommend } from '../src/services/recommender.js';

const P = (id, o) => ({ _id: id, available: true, amenities: [], bedrooms: 2, propertyType: 'Apartment', createdAt: '2026-01-01', ...o });
const props = [
  P('a', { title: 'A', location: 'Kochi', price: 30000 }),
  P('b', { title: 'B', location: 'Kochi', price: 32000 }),
  P('c', { title: 'C', location: 'Mumbai', price: 120000, propertyType: 'Penthouse', bedrooms: 4 }),
  P('d', { title: 'D', location: 'Chennai', price: 28000 }),
  P('e', { title: 'E', location: 'Kochi', price: 31000, available: false }),
];

test('content: preferences steer ranking and exclude unavailable/seen properties', () => {
  const r = recommend({ properties: props, interactions: [{ tenant: 't', property: 'a', status: 'Accepted' }], tenantId: 't', preferences: { locations: ['Kochi'], maxPrice: 40000 } });
  assert.equal(r[0].property._id, 'b');
  assert.ok(!r.find((x) => x.property._id === 'a'), 'already requested');
  assert.ok(!r.find((x) => x.property._id === 'e'), 'unavailable');
  assert.ok(r.findIndex((x) => x.property._id === 'c') > r.findIndex((x) => x.property._id === 'b'));
});

test('collaborative filtering: co-requested items get a boost with an explanation', () => {
  const inter = [
    { tenant: 't', property: 'a', status: 'Pending' },
    { tenant: 'u1', property: 'a', status: 'Accepted' }, { tenant: 'u1', property: 'd', status: 'Accepted' },
    { tenant: 'u2', property: 'a', status: 'Pending' }, { tenant: 'u2', property: 'd', status: 'Pending' },
  ];
  const r = recommend({ properties: props, interactions: inter, tenantId: 't' });
  const d = r.find((x) => x.property._id === 'd');
  assert.equal(d.strategy, 'hybrid');
  assert.ok(d.reasons.some((s) => s.includes('also requested')));
});

test('cold start falls back to popularity', () => {
  const inter = [{ tenant: 'u', property: 'c', status: 'Pending' }, { tenant: 'v', property: 'c', status: 'Pending' }, { tenant: 'v', property: 'b', status: 'Pending' }];
  const r = recommend({ properties: props, interactions: inter, tenantId: 'new' });
  assert.equal(r[0].property._id, 'c');
  assert.equal(r[0].strategy, 'popular');
});
