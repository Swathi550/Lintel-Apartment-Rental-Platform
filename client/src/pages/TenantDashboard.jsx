import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth, useFavorites, useToast } from '../context.jsx';
import { Confirm, Field, Photo, StatusPill } from '../components/ui.jsx';
import PropertyCard from '../components/PropertyCard.jsx';
import RequestModal from '../components/RequestModal.jsx';
import FocusReveal from '../components/FocusReveal.jsx';
import {
  CheckCircleIcon,
  ClockIcon,
  HeartIcon,
  PinIcon,
  SkylineAccent,
} from '../components/Icons.jsx';
import { PROPERTY_TYPES, dateLabel, money } from '../utils.js';

export default function TenantDashboard() {
  const { user, setUser } = useAuth();
  const { favorites } = useFavorites();
  const toast = useToast();
  const [requests, setRequests] = useState(null);
  const [recs, setRecs] = useState([]);
  const [allProps, setAllProps] = useState([]);
  const [withdraw, setWithdraw] = useState(null);
  const [busy, setBusy] = useState(false);
  const [target, setTarget] = useState(null);
  const pr = user.preferences || {};
  const [prefs, setPrefs] = useState({
    locations: (pr.locations || []).join(', '),
    propertyTypes: pr.propertyTypes || [],
    minPrice: pr.minPrice ?? '',
    maxPrice: pr.maxPrice ?? '',
    bedrooms: pr.bedrooms ?? '',
  });
  const [err, setErr] = useState('');

  const load = () => {
    api.get('/requests/mine').then((d) => setRequests(d.requests)).catch((e) => setErr(e.message));
    api.get('/recommendations').then((d) => setRecs(d.recommendations)).catch(() => { });
    api.get('/properties').then((d) => setAllProps(d.properties)).catch(() => { });
  };
  useEffect(load, []);

  async function doWithdraw() {
    setBusy(true);
    try { await api.del(`/requests/${withdraw._id}`); toast('Request withdrawn.'); setWithdraw(null); load(); }
    catch (e) { toast(e.message, 'bad'); } finally { setBusy(false); }
  }

  async function savePrefs(e) {
    e.preventDefault();
    try {
      const body = {
        locations: prefs.locations.split(',').map((s) => s.trim()).filter(Boolean),
        propertyTypes: prefs.propertyTypes,
        minPrice: prefs.minPrice === '' ? null : Number(prefs.minPrice),
        maxPrice: prefs.maxPrice === '' ? null : Number(prefs.maxPrice),
        bedrooms: prefs.bedrooms === '' ? null : Number(prefs.bedrooms),
      };
      const d = await api.put('/auth/preferences', body);
      setUser(d.user); toast('Preferences saved. Recommendations updated.'); load();
    } catch (e2) { toast(e2.message, 'bad'); }
  }

  const toggleType = (t) =>
    setPrefs((s) => ({
      ...s,
      propertyTypes: s.propertyTypes.includes(t) ? s.propertyTypes.filter((x) => x !== t) : [...s.propertyTypes, t],
    }));

  const counts = (requests || []).reduce((a, r) => ({ ...a, [r.status]: (a[r.status] || 0) + 1 }), {});
  const savedHomes = allProps.filter((p) => favorites.has(p._id));
  const requestedIds = new Set((requests || []).map((r) => r.property?._id));

  return (
    <div className="dash-page">
      <section className="dash-hero dash-hero-studio">
        <div className="dash-hero-bg" aria-hidden="true" />
        <div className="dash-hero-wash" aria-hidden="true" />

        <div className="wrap dash-hero-in">
          <div className="dash-hero-left">
            <p className="hero-eyebrow dash-eyebrow">
              <span>Tenant Dashboard</span>
              <i aria-hidden="true" />
            </p>
            <h1>
              <FocusReveal text="Hello, " triggerOnView={false} blur={16} stagger={0.032} />
              <em><FocusReveal text={user.name.split(' ')[0]} triggerOnView={false} blur={18} stagger={0.04} delay={0.22} /></em>
            </h1>
            <p className="dash-sub">
              Track your viewing requests, manage saved homes, and fine-tune AI recommendations.
            </p>
          </div>

          <div className="dash-hero-right">
            <div className="dash-kpis">
              <div className="kpi">
                <span className="kpi-icon"><ClockIcon size={20} /></span>
                <strong>{counts.Pending || 0}</strong>
                <span>Pending</span>
              </div>
              <div className="kpi">
                <span className="kpi-icon"><CheckCircleIcon size={20} /></span>
                <strong>{counts.Accepted || 0}</strong>
                <span>Accepted</span>
              </div>
              <div className="kpi">
                <span className="kpi-icon"><HeartIcon size={20} /></span>
                <strong>{savedHomes.length}</strong>
                <span>Saved</span>
              </div>
            </div>
            <Link to="/#properties" className="btn gold-pill">Browse Homes</Link>
          </div>
        </div>

        {/* Sweeping wave transitioning smoothly into dashboard canvas */}
        <svg className="dash-hero-wave" viewBox="0 0 1440 96" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 78 C 220 2, 740 108, 1180 54 C 1300 40, 1380 28, 1440 22 L 1440 96 L 0 96 Z" fill="var(--dash-bg)" />
          <path d="M0 75 C 220 -1, 740 105, 1180 51 C 1300 37, 1380 25, 1440 19" fill="none" stroke="var(--dash-wave-stroke)" strokeWidth="2" />
        </svg>
      </section>

      <div className="dash-canvas">
        <div className="dash-bottom-skyline" aria-hidden="true"><SkylineAccent /></div>

        <div className="wrap dash-body">
          <section className="dash-section">
            <div className="sec-title-row compact">
              <h2 className="dash-sec-title">Your rental requests</h2>
              <Link to="/#properties" className="btn studio-pill sm">Browse Homes</Link>
            </div>
            {err && <p className="err">{err}</p>}
            {requests?.length === 0 && (
              <div className="empty-card studio-empty">
                <h3>You haven’t requested a home yet</h3>
                <p className="muted">Find one you like and send a request. It will show up right here.</p>
                <Link className="btn gold-pill" to="/">Browse Homes</Link>
              </div>
            )}
            <div className="ledger-cards">
              {requests?.map((r) => (
                <article key={r._id} className="ledger-card studio-card">
                  <Link to={`/properties/${r.property?._id}`} className="ledger-thumb">
                    <Photo src={r.property?.images?.[0]} alt="" label={r.property?.location} />
                  </Link>
                  <div className="ledger-info">
                    <h3><Link to={`/properties/${r.property?._id}`}>{r.property?.title || 'Removed listing'}</Link></h3>
                    <p className="ledger-meta-row">
                      <PinIcon size={13} />
                      <span>
                        {r.property?.location} · {r.property && <strong>{money(r.property.price)}</strong>}/month · requested {dateLabel(r.createdAt)}
                        {r.moveInDate ? ` · move-in ${dateLabel(r.moveInDate)}` : ''}
                      </span>
                    </p>
                    {r.message && <p className="quote-line">“{r.message}”</p>}
                  </div>
                  <div className="ledger-actions">
                    <StatusPill status={r.status} />
                    {r.status === 'Pending' && (
                      <button type="button" className="btn studio-danger-pill sm" onClick={() => setWithdraw(r)}>Withdraw</button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>

          {savedHomes.length > 0 && (
            <section className="dash-section">
              <h2 className="dash-sec-title">Saved homes</h2>
              <div className="card-grid">
                {savedHomes.map((p) => (
                  <PropertyCard
                    key={p._id}
                    p={p}
                    canRequest
                    requested={requestedIds.has(p._id)}
                    onRequest={setTarget}
                  />
                ))}
              </div>
            </section>
          )}

          <section className="dash-section split">
            <div>
              <h2 className="dash-sec-title">Recommended for you</h2>
              {recs.length === 0 ? (
                <p className="muted">Save a few preferences or send a request and we’ll start suggesting homes.</p>
              ) : (
                <div className="card-grid two-col">
                  {recs.slice(0, 4).map((p) => (
                    <PropertyCard key={p._id} p={p} reasons={p.reasons} canRequest requested={false} onRequest={setTarget} />
                  ))}
                </div>
              )}
            </div>
            <form className="panel-card studio-panel stack" onSubmit={savePrefs}>
              <h2>What you’re looking for</h2>
              <p className="muted">These preferences sharpen your AI recommendations.</p>
              <Field label="Preferred cities" hint="Separate with commas, e.g. Kochi, Bengaluru">
                <input value={prefs.locations} onChange={(e) => setPrefs({ ...prefs, locations: e.target.value })} />
              </Field>
              <div className="two">
                <Field label="Min rent (₹)">
                  <input type="number" min="0" value={prefs.minPrice} onChange={(e) => setPrefs({ ...prefs, minPrice: e.target.value })} />
                </Field>
                <Field label="Max rent (₹)">
                  <input type="number" min="0" value={prefs.maxPrice} onChange={(e) => setPrefs({ ...prefs, maxPrice: e.target.value })} />
                </Field>
              </div>
              <Field label="Bedrooms">
                <select value={prefs.bedrooms} onChange={(e) => setPrefs({ ...prefs, bedrooms: e.target.value })}>
                  <option value="">No preference</option>
                  {[0, 1, 2, 3, 4].map((n) => <option key={n} value={n}>{n === 0 ? 'Studio' : n}</option>)}
                </select>
              </Field>
              <fieldset className="chipset">
                <legend className="label">Home types</legend>
                {PROPERTY_TYPES.map((t) => (
                  <label key={t} className={prefs.propertyTypes.includes(t) ? 'on' : ''}>
                    <input type="checkbox" checked={prefs.propertyTypes.includes(t)} onChange={() => toggleType(t)} />
                    {t}
                  </label>
                ))}
              </fieldset>
              <button type="submit" className="btn gold-pill">Save Preferences</button>
            </form>
          </section>
        </div>
      </div>

      {withdraw && (
        <Confirm
          title="Withdraw this request?"
          body={`Your request for ${withdraw.property?.title} will be removed. You can send a new one later.`}
          confirmLabel="Withdraw request"
          onConfirm={doWithdraw}
          onClose={() => setWithdraw(null)}
          busy={busy}
        />
      )}
      {target && <RequestModal property={target} onClose={() => setTarget(null)} onDone={load} />}
    </div>
  );
}
