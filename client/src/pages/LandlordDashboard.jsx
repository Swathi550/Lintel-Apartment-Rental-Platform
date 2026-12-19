import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth, useToast } from '../context.jsx';
import { Confirm, Photo, StatusPill } from '../components/ui.jsx';
import PropertyForm from '../components/PropertyForm.jsx';
import FocusReveal from '../components/FocusReveal.jsx';
import { SparkIcon } from '../components/Icons.jsx';
import { dateLabel, money } from '../utils.js';

export default function LandlordDashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState('requests');
  const [filter, setFilter] = useState('Pending');
  const [props, setProps] = useState(null);
  const [reqs, setReqs] = useState(null);
  const [form, setForm] = useState(null); // null | {} (new) | property (edit)
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const load = useCallback(() => {
    api.get('/properties/mine').then((d) => setProps(d.properties)).catch((e) => setErr(e.message));
    api.get('/requests/my-properties').then((d) => setReqs(d.requests)).catch((e) => setErr(e.message));
  }, []);
  useEffect(load, [load]);

  async function decide(r, status) {
    try { await api.patch(`/requests/${r._id}`, { status }); toast(`Request ${status.toLowerCase()}.`); load(); }
    catch (e) { toast(e.message, 'bad'); load(); }
  }
  async function toggleAvail(p) {
    try {
      await api.put(`/properties/${p._id}`, { available: !p.available });
      toast(p.available ? 'Hidden from public listings.' : 'Now visible in public listings.');
      load();
    } catch (e) { toast(e.message, 'bad'); }
  }
  async function remove() {
    setBusy(true);
    try { await api.del(`/properties/${del._id}`); toast('Property deleted.'); setDel(null); load(); }
    catch (e) { toast(e.message, 'bad'); } finally { setBusy(false); }
  }

  const pending = (reqs || []).filter((r) => r.status === 'Pending').length;
  const accepted = (reqs || []).filter((r) => r.status === 'Accepted').length;
  const shown = (reqs || []).filter((r) => filter === 'All' || r.status === filter);

  return (
    <>
      <section className="dash-hero">
        <div className="wrap dash-hero-in">
          <div>
            <p className="hero-eyebrow"><span>Landlord Studio</span><i /></p>
            <h1>
              <FocusReveal text="Your " triggerOnView={false} blur={16} stagger={0.032} />
              <em><FocusReveal text="Properties" triggerOnView={false} blur={18} stagger={0.035} delay={0.18} /></em>
            </h1>
            <p className="dash-sub">Welcome back, {user.name.split(' ')[0]}. Manage your listings, respond to tenant requests, and write descriptions with AI.</p>
          </div>
          <div className="dash-hero-right">
            <div className="dash-kpis">
              <div className="kpi"><strong>{props ? props.length : '—'}</strong><span>Listed</span></div>
              <div className="kpi"><strong>{pending}</strong><span>Pending</span></div>
              <div className="kpi"><strong>{accepted}</strong><span>Accepted</span></div>
            </div>
            <button type="button" className="btn copper pill-btn" onClick={() => setForm({})}>
              <SparkIcon size={15} /> Add a Property
            </button>
          </div>
        </div>
      </section>

      <div className="wrap dash-body">
        {err && <p className="err" role="alert">{err}</p>}

        <div className="tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'requests'}
            className={tab === 'requests' ? 'on' : ''}
            onClick={() => setTab('requests')}
          >
            Rental Requests{pending > 0 && <b>{pending}</b>}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'listings'}
            className={tab === 'listings' ? 'on' : ''}
            onClick={() => setTab('listings')}
          >
            Listings{props ? <span className="tab-count">{props.length}</span> : null}
          </button>
        </div>

        {tab === 'requests' && (
          <section className="dash-section">
            <div className="segment" role="group" aria-label="Filter by status">
              {['Pending', 'Accepted', 'Rejected', 'All'].map((s) => (
                <button
                  type="button"
                  key={s}
                  className={filter === s ? 'on' : ''}
                  aria-pressed={filter === s}
                  onClick={() => setFilter(s)}
                >
                  {s === 'Rejected' ? 'Declined' : s}
                </button>
              ))}
            </div>

            {reqs && shown.length === 0 && (
              <div className="empty-card">
                <h3>{filter === 'Pending' ? 'No requests waiting' : 'Nothing here'}</h3>
                <p className="muted">
                  {reqs.length === 0 ? 'When a tenant asks about one of your homes, it will appear here.' : 'Try switching to another status filter.'}
                </p>
              </div>
            )}

            <div className="ledger-cards">
              {shown.map((r) => (
                <article key={r._id} className="ledger-card">
                  <Link to={`/properties/${r.property?._id}`} className="ledger-thumb">
                    <Photo src={r.property?.images?.[0]} alt="" label={r.property?.location} />
                  </Link>
                  <div className="ledger-info">
                    <h3>
                      {r.tenant?.name} <span className="muted">for</span>{' '}
                      <Link to={`/properties/${r.property?._id}`}>{r.property?.title}</Link>
                    </h3>
                    <p className="muted">
                      {r.tenant?.email}{r.tenant?.phone ? ` · ${r.tenant.phone}` : ''} · {dateLabel(r.createdAt)}
                      {r.moveInDate ? ` · wants to move in ${dateLabel(r.moveInDate)}` : ''}
                    </p>
                    {r.message && <p className="quote-line">“{r.message}”</p>}
                  </div>
                  <div className="ledger-actions">
                    <StatusPill status={r.status} />
                    {r.status === 'Pending' && (
                      <div className="row">
                        <button type="button" className="btn copper sm pill-btn" onClick={() => decide(r, 'Accepted')}>Accept</button>
                        <button type="button" className="btn outline-pill sm" onClick={() => decide(r, 'Rejected')}>Decline</button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {tab === 'listings' && (
          <section className="dash-section">
            {props?.length === 0 && (
              <div className="empty-card">
                <h3>You haven’t listed a home yet</h3>
                <p className="muted">Add your first property. Gemini AI can draft the description from your keywords.</p>
                <button type="button" className="btn copper pill-btn" onClick={() => setForm({})}>Add a Property</button>
              </div>
            )}
            <div className="ledger-cards">
              {props?.map((p) => (
                <article key={p._id} className="ledger-card">
                  <Link to={`/properties/${p._id}`} className="ledger-thumb">
                    <Photo src={p.images?.[0]} alt="" label={p.location} />
                    <span className={`badge-rent mini ${p.available ? '' : 'hidden'}`}>
                      {p.available ? 'For Rent' : 'Hidden'}
                    </span>
                  </Link>
                  <div className="ledger-info">
                    <h3><Link to={`/properties/${p._id}`}>{p.title}</Link></h3>
                    <p className="muted">{p.location} · <strong>{money(p.price)}</strong>/month · {p.available ? 'Visible to tenants' : 'Hidden from tenants'}</p>
                    <p className="muted">{p.requestCounts?.Pending || 0} pending · {p.requestCounts?.Accepted || 0} accepted · {p.requestCounts?.Rejected || 0} declined</p>
                  </div>
                  <div className="ledger-actions">
                    <div className="row wrapit">
                      <button type="button" className="btn outline-pill sm" onClick={() => setForm(p)}>Edit</button>
                      <button type="button" className="btn outline-pill sm" onClick={() => toggleAvail(p)}>{p.available ? 'Hide' : 'Show'}</button>
                      <button type="button" className="btn danger-pill sm" onClick={() => setDel(p)}>Delete</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {form && <PropertyForm property={form._id ? form : null} onClose={() => setForm(null)} onSaved={load} />}
        {del && (
          <Confirm
            title="Delete this property?"
            body={`“${del.title}” and all of its rental requests will be permanently removed. To pause it instead, use Hide.`}
            confirmLabel="Delete property"
            onConfirm={remove}
            onClose={() => setDel(null)}
            busy={busy}
          />
        )}
      </div>
    </>
  );
}
