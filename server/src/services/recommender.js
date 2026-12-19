/**
 * Hybrid property recommender: content-based profile matching blended with
 * item-item collaborative filtering. Pure functions, no database access, so it
 * can be unit-tested directly.
 *
 * Inputs
 *   properties   – candidate/all properties (plain objects with _id)
 *   interactions – [{ tenant, property, status }] for ALL tenants (CF signal)
 *   tenantId     – the tenant we recommend for
 *   preferences  – the tenant's saved preferences (optional)
 */
const STATUS_WEIGHT = { Accepted: 3, Pending: 2, Rejected: 0.5 };
const norm = (s) => String(s || '').trim().toLowerCase();
const id = (v) => String(v);

function addTo(map, key, w) {
  if (!key) return;
  map.set(key, (map.get(key) || 0) + w);
}
function normalise(map) {
  const max = Math.max(0, ...map.values());
  if (!max) return map;
  for (const [k, v] of map) map.set(k, v / max);
  return map;
}

export function buildProfile(seedProperties, preferences = {}) {
  // seedProperties: [{ property, weight }]
  const loc = new Map(), type = new Map(), amen = new Map();
  let priceSum = 0, bedSum = 0, wSum = 0;
  for (const { property: p, weight: w } of seedProperties) {
    addTo(loc, norm(p.location), w);
    addTo(type, norm(p.propertyType), w);
    for (const a of p.amenities || []) addTo(amen, norm(a), w);
    priceSum += p.price * w;
    bedSum += (p.bedrooms ?? 0) * w;
    wSum += w;
  }
  // Explicit preferences count as strong signals
  const PREF_W = 2.5;
  for (const l of preferences.locations || []) addTo(loc, norm(l), PREF_W);
  for (const t of preferences.propertyTypes || []) addTo(type, norm(t), PREF_W);
  return {
    loc: normalise(loc),
    type: normalise(type),
    amen: normalise(amen),
    meanPrice: wSum ? priceSum / wSum : null,
    meanBedrooms: wSum ? bedSum / wSum : null,
    minPrice: preferences.minPrice ?? null,
    maxPrice: preferences.maxPrice ?? null,
    bedrooms: preferences.bedrooms ?? null,
    hasSignal: wSum > 0 || (preferences.locations || []).length > 0 || (preferences.propertyTypes || []).length > 0 ||
      preferences.minPrice != null || preferences.maxPrice != null || preferences.bedrooms != null,
  };
}

function priceFit(price, profile) {
  const { minPrice, maxPrice, meanPrice } = profile;
  if (minPrice != null || maxPrice != null) {
    const lo = minPrice ?? 0, hi = maxPrice ?? Infinity;
    if (price >= lo && price <= hi) return 1;
    const edge = price < lo ? lo : hi;
    return Math.exp(-Math.abs(price - edge) / Math.max(edge, 1) / 0.25); // soft decay outside range
  }
  if (meanPrice) {
    const z = (price - meanPrice) / (meanPrice * 0.35);
    return Math.exp(-0.5 * z * z); // gaussian around what the tenant has shown interest in
  }
  return 0.5;
}

export function contentScore(p, profile) {
  const locM = profile.loc.get(norm(p.location)) || 0;
  const typeM = profile.type.get(norm(p.propertyType)) || 0;
  const target = profile.bedrooms ?? profile.meanBedrooms;
  const bedM = target == null ? 0.5 : Math.max(0, 1 - Math.abs((p.bedrooms ?? 0) - target) / 3);
  const amenities = (p.amenities || []).map(norm);
  const amenM = amenities.length && profile.amen.size
    ? amenities.reduce((s, a) => s + (profile.amen.get(a) || 0), 0) / amenities.length
    : 0;
  return 0.35 * locM + 0.15 * typeM + 0.25 * priceFit(p.price, profile) + 0.1 * bedM + 0.15 * amenM;
}

/** Item-item cosine similarity over tenant×property interaction vectors. */
export function buildItemSimilarity(interactions) {
  const byTenant = new Map();
  const itemNorm = new Map();
  for (const it of interactions) {
    const w = STATUS_WEIGHT[it.status] ?? 1;
    if (!byTenant.has(id(it.tenant))) byTenant.set(id(it.tenant), new Map());
    byTenant.get(id(it.tenant)).set(id(it.property), w);
    itemNorm.set(id(it.property), (itemNorm.get(id(it.property)) || 0) + w * w);
  }
  const dot = new Map(); // "a|b" -> sum
  for (const items of byTenant.values()) {
    const list = [...items.entries()];
    for (let i = 0; i < list.length; i++)
      for (let j = i + 1; j < list.length; j++) {
        const [a, wa] = list[i], [b, wb] = list[j];
        const key = a < b ? `${a}|${b}` : `${b}|${a}`;
        dot.set(key, (dot.get(key) || 0) + wa * wb);
      }
  }
  return (a, b) => {
    const key = id(a) < id(b) ? `${id(a)}|${id(b)}` : `${id(b)}|${id(a)}`;
    const d = dot.get(key);
    if (!d) return 0;
    return d / Math.sqrt(itemNorm.get(id(a)) * itemNorm.get(id(b)));
  };
}

export function recommend({ properties, interactions, tenantId, preferences = {}, limit = 6 }) {
  const byId = new Map(properties.map((p) => [id(p._id), p]));
  const mine = interactions.filter((i) => id(i.tenant) === id(tenantId));
  const seen = new Set(mine.map((i) => id(i.property)));
  const seeds = mine
    .map((i) => ({ property: byId.get(id(i.property)), weight: STATUS_WEIGHT[i.status] ?? 1 }))
    .filter((s) => s.property);
  const profile = buildProfile(seeds, preferences);

  const candidates = properties.filter((p) => p.available !== false && !seen.has(id(p._id)));
  const popularity = new Map();
  for (const it of interactions) addTo(popularity, id(it.property), 1);
  normalise(popularity);

  const sim = buildItemSimilarity(interactions);
  const seedWeight = seeds.reduce((s, x) => s + x.weight, 0);

  const scored = candidates.map((p) => {
    const content = profile.hasSignal ? contentScore(p, profile) : 0;
    let cf = 0, bestSeed = null, bestSim = 0;
    if (seedWeight) {
      for (const s of seeds) {
        const v = sim(s.property._id, p._id);
        cf += s.weight * v;
        if (v > bestSim) { bestSim = v; bestSeed = s.property; }
      }
      cf /= seedWeight;
    }
    const pop = popularity.get(id(p._id)) || 0;
    let score, strategy;
    if (!profile.hasSignal) { score = 0.8 * pop + 0.2 * (new Date(p.createdAt || 0).getTime() ? 0.5 : 0); strategy = 'popular'; }
    else if (cf > 0) { score = 0.6 * content + 0.4 * cf + 0.05 * pop; strategy = 'hybrid'; }
    else { score = content + 0.05 * pop; strategy = 'content'; }

    const reasons = [];
    if (profile.loc.get(norm(p.location)) >= 0.5) reasons.push(`Located in ${p.location}, where you've been looking`);
    if (profile.type.get(norm(p.propertyType)) >= 0.5) reasons.push(`${/^[aeiou]/i.test(p.propertyType) ? 'An' : 'A'} ${p.propertyType.toLowerCase()}, like the ones you favour`);
    if (profile.minPrice != null || profile.maxPrice != null) { if (priceFit(p.price, profile) === 1) reasons.push('Within your budget'); }
    else if (priceFit(p.price, profile) > 0.8 && profile.meanPrice) reasons.push('Priced close to your usual range');
    if (bestSeed && bestSim > 0) reasons.push(`Tenants who requested “${bestSeed.title}” also requested this`);
    if (!reasons.length && strategy === 'popular') reasons.push('Popular with tenants right now');
    return { property: p, score: Number(score.toFixed(4)), strategy, reasons: reasons.slice(0, 3) };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
