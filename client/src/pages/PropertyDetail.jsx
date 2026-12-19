import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth, useFavorites } from '../context.jsx';
import { Photo } from '../components/ui.jsx';
import RequestModal from '../components/RequestModal.jsx';
import FocusReveal from '../components/FocusReveal.jsx';
import { HeartIcon, PinIcon } from '../components/Icons.jsx';
import { bedLabel, money } from '../utils.js';

export default function PropertyDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [p, setP] = useState(null);
  const [err, setErr] = useState('');
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const [requested, setRequested] = useState(false);

  useEffect(() => {
    setP(null); setErr(''); setActive(0);
    api.get(`/properties/${id}`).then((d) => setP(d.property)).catch((e) => setErr(e.message));
  }, [id]);

  useEffect(() => {
    if (user?.role !== 'Tenant') return;
    api.get('/requests/mine').then((d) => setRequested(d.requests.some((r) => r.property?._id === id))).catch(() => {});
  }, [user, id]);

  if (err) {
    return (
      <div className="page center-empty">
        <h1>Property not found</h1>
        <p className="muted">{err}</p>
        <Link to="/" className="btn copper pill-btn">Back to listings</Link>
      </div>
    );
  }
  if (!p) return <div className="page"><p className="muted">Loading property…</p></div>;

  const owner = user?.role === 'Landlord' && user._id === p.landlord?._id;
  const imgs = p.images?.length ? p.images : [null];
  const fav = isFavorite(p._id);

  return (
    <div className="wrap detail-page">
      <div className="detail-top-bar">
        <Link to="/" className="back-link">← All Properties</Link>
        <button
          type="button"
          className={`chip-toggle ${fav ? 'on' : ''}`}
          aria-pressed={fav}
          onClick={() => toggleFavorite(p._id)}
        >
          <HeartIcon size={15} filled={fav} />
          <span>{fav ? 'Saved' : 'Save home'}</span>
        </button>
      </div>

      <div className="gallery">
        <div className="gallery-main">
          <Photo src={imgs[active]} alt={p.title} label={p.location} />
          <span className={`badge-rent detail-badge ${!p.available ? 'hidden' : ''}`}>
            {p.available ? 'For Rent' : 'Unavailable'}
          </span>
        </div>
        {imgs.length > 1 && (
          <div className="thumbs">
            {imgs.map((src, i) => (
              <button
                key={i}
                type="button"
                className={i === active ? 'on' : ''}
                onClick={() => setActive(i)}
                aria-label={`Show photo ${i + 1}`}
              >
                <Photo src={src} alt="" label="" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="detail-grid">
        <div className="detail-copy">
          <p className="detail-loc">
            <PinIcon size={16} />
            <span>{p.location}{p.address ? `, ${p.address}` : ''}</span>
          </p>
          <h1><FocusReveal text={p.title} triggerOnView={false} blur={16} stagger={0.025} /></h1>
          <div className="spec-pills">
            <span>{bedLabel(p.bedrooms)}</span>
            <span>{p.bathrooms} bath</span>
            {p.areaSqFt && <span>{p.areaSqFt.toLocaleString('en-IN')} sq ft</span>}
            <span>{p.propertyType}</span>
          </div>
          <p className="prose">{p.description || 'The landlord hasn’t added a description yet.'}</p>
          {p.amenities?.length > 0 && (
            <div className="amenities-block">
              <h2>Amenities &amp; highlights</h2>
              <ul className="chips">
                {p.amenities.map((a) => <li key={a}>{a}</li>)}
              </ul>
            </div>
          )}
          <p className="muted">Listed directly by <strong>{p.landlord?.name}</strong></p>
        </div>

        <aside className="ask-card">
          <p className="ask-label">Monthly Rent</p>
          <p className="price lg">{money(p.price)}<span>/month</span></p>
          {!p.available && <p className="err">This home is no longer available.</p>}
          {p.available && user?.role === 'Tenant' && (requested
            ? <p className="pill pending">You’ve requested this home</p>
            : <button type="button" className="btn copper block pill-btn" onClick={() => setOpen(true)}>Request rental</button>)}
          {p.available && !user && (
            <>
              <p className="muted">Sign in as a tenant to request a viewing directly with the landlord.</p>
              <Link className="btn copper block pill-btn" to="/login" state={{ from: `/properties/${id}` }}>Sign In to Request</Link>
            </>
          )}
          {user?.role === 'Landlord' && (
            <p className="muted">
              {owner ? 'This is your listing.' : 'Landlord accounts can’t send rental requests.'}{' '}
              {owner && <Link to="/landlord">Manage it</Link>}
            </p>
          )}
          <div className="ask-trust">
            <span>Verified direct listing · 0% brokerage</span>
          </div>
        </aside>
      </div>

      {open && <RequestModal property={p} onClose={() => setOpen(false)} onDone={() => setRequested(true)} />}
    </div>
  );
}
