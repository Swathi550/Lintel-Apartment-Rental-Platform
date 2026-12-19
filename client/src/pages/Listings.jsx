import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth, useFavorites, useToast } from '../context.jsx';
import PropertyCard from '../components/PropertyCard.jsx';
import RequestModal from '../components/RequestModal.jsx';
import RoundCarousel from '../components/RoundCarousel.jsx';
import FocusReveal from '../components/FocusReveal.jsx';
import PremiumSelect from '../components/PremiumSelect.jsx';
import { Modal } from '../components/ui.jsx';
import {
  AiChipIcon,
  ArrowRightIcon,
  BedIcon,
  BoltIcon,
  BuildingsIcon,
  GridIcon,
  HeadsetIcon,
  HeartIcon,
  HomeIcon,
  HomeKeyIcon,
  MailIcon,
  MessageIcon,
  PercentIcon,
  PhoneIcon,
  PinIcon,
  PlayIcon,
  RupeeIcon,
  SearchIcon,
  ShieldCheckIcon,
  SkylineAccent,
  StarIcon,
  UserIcon,
} from '../components/Icons.jsx';
import { PROPERTY_TYPES } from '../utils.js';

const PRICE_RANGES = [
  { value: '', label: 'Any Range', min: 0, max: Infinity },
  { value: '0-25000', label: 'Under ₹25,000', min: 0, max: 25000 },
  { value: '25000-50000', label: '₹25,000 – ₹50,000', min: 25000, max: 50000 },
  { value: '50000-80000', label: '₹50,000 – ₹80,000', min: 50000, max: 80000 },
  { value: '80000-', label: '₹80,000+', min: 80000, max: Infinity },
];

export default function Listings() {
  const { user } = useAuth();
  const { favorites, count: favCount } = useFavorites();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [all, setAll] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [recs, setRecs] = useState([]);
  const [requested, setRequested] = useState(new Set());
  const [target, setTarget] = useState(null);
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [learnOpen, setLearnOpen] = useState(false);
  const [contact, setContact] = useState({ name: '', email: '', phone: '', message: '' });
  const [contactSent, setContactSent] = useState(false);

  const submitContact = (e) => {
    e.preventDefault();
    if (!contact.name.trim() || !contact.email.trim() || !contact.message.trim()) return;
    setContactSent(true);
    toast('Thanks for reaching out! We’ll get back to you soon.');
    setContact({ name: '', email: '', phone: '', message: '' });
  };

  const [f, setF] = useState({
    query: '',
    location: params.get('location') || '',
    type: params.get('type') || '',
    bedrooms: '',
    priceRange: '',
    sort: 'newest',
  });

  // Sync navbar dropdown type selection into filter state
  useEffect(() => {
    const t = params.get('type') || '';
    const l = params.get('location') || '';
    setF((s) => (s.type === t && s.location === l ? s : { ...s, type: t, location: l }));
    if (t || l) setOnlyFavs(false);
  }, [params]);

  const set = (k) => (e) => {
    const value = e.target.value;
    setF((s) => ({ ...s, [k]: value }));
  };

  useEffect(() => {
    api.get('/properties')
      .then((d) => { setAll(d.properties); setStatus('ready'); })
      .catch((e) => { setError(e.message); setStatus('error'); });
  }, []);

  const isTenant = user?.role === 'Tenant';
  useEffect(() => {
    if (!isTenant) { setRecs([]); setRequested(new Set()); return; }
    api.get('/recommendations').then((d) => setRecs(d.recommendations)).catch(() => { });
    api.get('/requests/mine').then((d) => setRequested(new Set(d.requests.map((r) => r.property?._id)))).catch(() => { });
  }, [isTenant]);

  const cities = useMemo(() => [...new Set(all.map((p) => p.location).filter(Boolean))].sort(), [all]);

  // Filter & sort live properties feeding the 3D carousel
  const shown = useMemo(() => {
    const loc = f.location.trim().toLowerCase();
    const q = f.query.trim().toLowerCase();
    const range = PRICE_RANGES.find((r) => r.value === f.priceRange) || PRICE_RANGES[0];

    const out = all.filter((p) => {
      if (onlyFavs && !favorites.has(p._id)) return false;
      if (loc && p.location.toLowerCase() !== loc && !`${p.location} ${p.address || ''}`.toLowerCase().includes(loc)) return false;
      if (q && !`${p.title} ${p.location} ${p.address || ''} ${p.propertyType}`.toLowerCase().includes(q)) return false;
      if (p.price < range.min || p.price > range.max) return false;
      if (f.bedrooms !== '' && p.bedrooms < Number(f.bedrooms)) return false;
      if (f.type && p.propertyType !== f.type) return false;
      return true;
    });

    const sorters = {
      newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
      price_asc: (a, b) => a.price - b.price,
      price_desc: (a, b) => b.price - a.price,
    };
    return out.sort(sorters[f.sort]);
  }, [all, f, onlyFavs, favorites]);

  const filtered = Boolean(f.query || f.location || f.type || f.bedrooms || f.priceRange || onlyFavs);

  const reset = () => {
    setF({ query: '', location: '', type: '', bedrooms: '', priceRange: '', sort: 'newest' });
    setOnlyFavs(false);
    if (params.toString()) setParams({});
  };

  const scrollToListings = () => {
    const el = document.getElementById('properties');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const cardProps = (p) => ({ canRequest: isTenant, requested: requested.has(p._id), onRequest: setTarget });
  const markRequested = (id) => {
    setRequested((s) => new Set(s).add(id));
    setRecs((r) => r.filter((x) => x._id !== id));
  };

  return (
    <>
      {/* Seamless open-canvas hero: live video dissolves directly into page canvas */}
      <section className="hero-stage">
        <div className="hero-blend-video" aria-hidden="true">
          <video
            className="hero-video"
            src="/hero-video.mp4"
            poster="/hero-home.jpg"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
          />
          <span className="hero-blend-fade" />
        </div>

        <div className="wrap hero-content">
          <div className="hero-copy hero-arch-copy">
            <p className="hero-eyebrow hero-theme-eyebrow">
              <span>Premium Rental Homes</span>
              <i aria-hidden="true" />
            </p>
            <h1 className="hero-title hero-theme-title">
              <FocusReveal text="Find Your" triggerOnView={false} blur={18} stagger={0.035} delay={0.08} /><br />
              <FocusReveal text="Perfect " triggerOnView={false} blur={18} stagger={0.035} delay={0.32} />
              <em><FocusReveal text="Home" triggerOnView={false} blur={20} stagger={0.045} delay={0.56} /></em>
            </h1>
            <p className="hero-sub hero-theme-sub">
              Discover premium rental properties with ease. Search, explore and live your best life.
            </p>
            {!user && (
              <div className="hero-mobile-auth">
                <Link to="/login" className="btn nav-ghost sm pill-btn">Sign In</Link>
                <Link to="/register" className="btn copper sm pill-btn">
                  Create Account <ArrowRightIcon size={14} />
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Single seamless flowing canvas for Trust Bar, Properties Coverflow, Recommendations & About */}
      <div className="unified-flow">
        {/* Full-width edge-to-edge infinite horizontal marquee ticker */}
        <div className="band-trust-wrap overlap-hero">
          <div className="band-trust-pill trust-marquee" aria-label="Lintel highlights">
            <div className="marquee-track">
              {[0, 1].map((dup) => (
                <div className="marquee-group" key={dup} aria-hidden={dup === 1}>
                  <div className="trust-item">
                    <span className="trust-icon"><ShieldCheckIcon size={24} /></span>
                    <div>
                      <strong>Trusted &amp; Secure</strong>
                      <span>Your safety, our priority</span>
                    </div>
                  </div>
                  <span className="trust-sep" aria-hidden="true" />
                  <div className="trust-item">
                    <span className="trust-icon"><BoltIcon size={23} /></span>
                    <div>
                      <strong>Instant Requests</strong>
                      <span>Quick and easy</span>
                    </div>
                  </div>
                  <span className="trust-sep" aria-hidden="true" />
                  <div className="trust-item">
                    <span className="trust-icon"><StarIcon size={23} /></span>
                    <div>
                      <strong>Smart Recommendations</strong>
                      <span>Find homes you’ll love</span>
                    </div>
                  </div>
                  <span className="trust-sep" aria-hidden="true" />
                  <div className="trust-item">
                    <span className="trust-icon"><HeadsetIcon size={23} /></span>
                    <div>
                      <strong>Dedicated Support</strong>
                      <span>Always here for you</span>
                    </div>
                  </div>
                  <span className="trust-sep" aria-hidden="true" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Properties 3D Coverflow section */}
        <section className="carousel-section-band" id="properties" aria-live="polite">
          <div className="carousel-band-arcs" aria-hidden="true" />
          <div className="carousel-band-skyline" aria-hidden="true"><SkylineAccent /></div>

          <div className="wrap carousel-band-head">
            <div>
              <p className="hero-eyebrow about-eyebrow">
                <span>Our Properties</span>
                <i aria-hidden="true" />
              </p>
              <h2 className="band-title">
                <FocusReveal text="Find Your Ideal " blur={16} stagger={0.028} />
                <em><FocusReveal text="Home" blur={18} stagger={0.04} delay={0.35} /></em>
              </h2>
            </div>

            <div className="band-filters">
              <PremiumSelect
                icon={<GridIcon size={15} />}
                value={f.location}
                onChange={(val) => setF((s) => ({ ...s, location: val }))}
                options={[{ value: '', label: 'All Cities' }, ...cities.map((c) => ({ value: c, label: c }))]}
                ariaLabel="Filter by city"
                mobileLabel="City"
              />

              <PremiumSelect
                icon={<HomeIcon size={15} />}
                value={f.type}
                onChange={(val) => setF((s) => ({ ...s, type: val }))}
                options={[{ value: '', label: 'All Types' }, ...PROPERTY_TYPES.map((t) => ({ value: t, label: t }))]}
                ariaLabel="Filter by property type"
                mobileLabel="Type"
              />

              <PremiumSelect
                icon={<RupeeIcon size={14} />}
                value={f.priceRange}
                onChange={(val) => setF((s) => ({ ...s, priceRange: val }))}
                options={PRICE_RANGES.map((r) => ({ value: r.value, label: r.value ? r.label : 'Any Price' }))}
                ariaLabel="Filter by price range"
                mobileLabel="Price"
              />

              <button
                type="button"
                className={`pill-filter-btn ${onlyFavs ? 'on' : ''}`}
                aria-pressed={onlyFavs}
                aria-label={onlyFavs ? 'Show all homes' : 'Show saved homes'}
                onClick={() => setOnlyFavs((v) => !v)}
              >
                <HeartIcon size={15} filled={onlyFavs} />
                <span>Saved{favCount > 0 ? ` (${favCount})` : ''}</span>
              </button>

              <label className="pill-filter-search" aria-label="Search homes by keyword">
                <SearchIcon size={14} />
                <input
                  value={f.query}
                  onChange={set('query')}
                  placeholder="Search…"
                />
              </label>

              {filtered && (
                <button type="button" className="pill-filter-btn clear" onClick={reset}>
                  Clear ({shown.length})
                </button>
              )}
            </div>
          </div>

          {status === 'loading' && (
            <div className="wrap"><div className="prop-card skeleton" /></div>
          )}

          {status === 'error' && (
            <div className="wrap">
              <div className="empty-card">
                <h3>We couldn’t load the listings</h3>
                <p className="muted">{error}</p>
                <button type="button" className="btn copper pill-btn" onClick={() => location.reload()}>Try again</button>
              </div>
            </div>
          )}

          {status === 'ready' && shown.length === 0 && (
            <div className="wrap">
              <div className="empty-card">
                <h3>{onlyFavs ? 'No saved homes yet' : filtered ? 'Nothing matches those filters' : 'No homes are listed yet'}</h3>
                <p className="muted">
                  {onlyFavs
                    ? 'Tap the heart icon on any home to save it here.'
                    : filtered
                      ? 'Try a different keyword, city, or price range.'
                      : 'Landlords can publish the first listing from their dashboard.'}
                </p>
                {filtered && <button type="button" className="btn copper pill-btn" onClick={reset}>Clear filters</button>}
              </div>
            </div>
          )}

          {status === 'ready' && shown.length > 0 && (
            <RoundCarousel
              properties={shown}
              canRequest={isTenant}
              requestedIds={requested}
              onRequest={setTarget}
            />
          )}
        </section>

        {/* AI Recommendations strip for signed-in Tenants */}
        {isTenant && recs.length > 0 && !filtered && (
          <section className="wrap section-block">
            <div className="section-center-head">
              <p className="sec-eyebrow"><i /><span>Personalized by AI</span><i /></p>
              <div className="sec-title-row">
                <h2 className="sec-title"><FocusReveal text="Picked for You" blur={16} stagger={0.03} /></h2>
                <Link to="/tenant" className="btn outline-pill">
                  Edit Preferences <ArrowRightIcon size={15} />
                </Link>
              </div>
            </div>
            <div className="card-grid">
              {recs.slice(0, 3).map((p) => (
                <PropertyCard key={p._id} p={p} reasons={p.reasons} {...cardProps(p)} />
              ))}
            </div>
          </section>
        )}

        {/* About Lintel full-bleed editorial showcase */}
        <section className="about-stage" id="about">
          <div className="about-bg" aria-hidden="true" />
          <div className="about-bg-wash" aria-hidden="true" />
          <svg className="about-left-ribbon" viewBox="0 0 260 560" fill="none" aria-hidden="true">
            <path d="M-20 40 C 120 120, 40 340, 210 520" stroke="rgba(230, 188, 130, 0.36)" strokeWidth="1.4" />
            <path d="M-30 120 C 90 210, 20 390, 175 560" stroke="rgba(31, 115, 125, 0.2)" strokeWidth="1.2" />
          </svg>

          <div className="wrap about-wrap">
            <div className="about-card">
              <div className="about-left">
                <p className="hero-eyebrow about-eyebrow">
                  <span>About Lintel</span>
                  <i aria-hidden="true" />
                </p>
                <h2 className="about-title">
                  <FocusReveal text="Direct rentals, thoughtfully " blur={16} stagger={0.022} />
                  <em><FocusReveal text="curated." blur={18} stagger={0.038} delay={0.45} /></em>
                </h2>
                <p className="about-copy">
                  Lintel connects tenants directly with verified property owners across India. Browse transparent monthly rents,
                  get AI-powered home recommendations tailored to your budget and taste, and send viewing requests in one click —
                  with landlords crafting clear descriptions powered by Gemini.
                </p>
                <div className="about-ctas">
                  <button type="button" className="btn copper pill-btn about-learn-btn" onClick={() => setLearnOpen(true)}>
                    <span>Learn More</span>
                    <ArrowRightIcon size={15} />
                  </button>
                </div>
              </div>

              <div className="about-stats-grid">
                <div className="about-stat-card">
                  <span className="about-stat-icon"><HomeKeyIcon size={28} /></span>
                  <strong>{all.length || '—'}</strong>
                  <span>Active Listings</span>
                </div>
                <div className="about-stat-card">
                  <span className="about-stat-icon"><BuildingsIcon size={28} /></span>
                  <strong>{cities.length || '—'}</strong>
                  <span>Cities Covered</span>
                </div>
                <div className="about-stat-card">
                  <span className="about-stat-icon"><PercentIcon size={25} /></span>
                  <strong>0%</strong>
                  <span>Broker Fee</span>
                </div>
                <div className="about-stat-card">
                  <span className="about-stat-icon"><AiChipIcon size={28} /></span>
                  <strong>AI</strong>
                  <span>Smart Matching</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Contact section — "Let's Connect with Lintel" */}
        <section className="contact-stage" id="contact">
          <div className="contact-bg" aria-hidden="true" />
          <div className="contact-bg-wash" aria-hidden="true" />
          <svg className="contact-left-ribbon" viewBox="0 0 320 620" fill="none" aria-hidden="true">
            <path d="M-20 40 C 160 130, 80 390, 250 590" stroke="rgba(230, 188, 130, 0.42)" strokeWidth="1.5" />
            <path d="M-40 160 C 120 240, 40 430, 180 610" stroke="rgba(31, 115, 125, 0.22)" strokeWidth="1.2" />
          </svg>

          <div className="wrap contact-wrap">
            <div className="contact-left">
              <p className="hero-eyebrow contact-eyebrow">
                <span>Get in Touch</span>
                <i aria-hidden="true" />
              </p>
              <h2 className="contact-title">
                <FocusReveal text="Let’s Connect" blur={16} stagger={0.03} /><br />
                <em><FocusReveal text="with Lintel" blur={18} stagger={0.035} delay={0.32} /></em>
              </h2>
              <p className="contact-copy">
                Have questions or need assistance? We’re here to help you find your perfect home.
              </p>

              <form className="contact-card" onSubmit={submitContact}>
                <div className="contact-row">
                  <label className="contact-input">
                    <UserIcon size={15} />
                    <input
                      required
                      value={contact.name}
                      onChange={(e) => { setContact((s) => ({ ...s, name: e.target.value })); setContactSent(false); }}
                      placeholder="Name"
                      aria-label="Your name"
                    />
                  </label>
                  <label className="contact-input">
                    <MailIcon size={15} />
                    <input
                      type="email"
                      required
                      value={contact.email}
                      onChange={(e) => { setContact((s) => ({ ...s, email: e.target.value })); setContactSent(false); }}
                      placeholder="Email"
                      aria-label="Your email"
                    />
                  </label>
                </div>

                <label className="contact-input">
                  <PhoneIcon size={15} />
                  <input
                    type="tel"
                    value={contact.phone}
                    onChange={(e) => { setContact((s) => ({ ...s, phone: e.target.value })); setContactSent(false); }}
                    placeholder="Phone Number"
                    aria-label="Phone number"
                  />
                </label>

                <label className="contact-input textarea">
                  <MessageIcon size={15} />
                  <textarea
                    required
                    rows={3}
                    value={contact.message}
                    onChange={(e) => { setContact((s) => ({ ...s, message: e.target.value })); setContactSent(false); }}
                    placeholder="Message"
                    aria-label="Your message"
                  />
                </label>

                <div className="contact-actions">
                  <button type="submit" className="btn copper pill-btn contact-submit">
                    <span>Send Message</span>
                    <ArrowRightIcon size={15} />
                  </button>
                  {contactSent && <span className="contact-sent">Message received — thank you!</span>}
                </div>
              </form>
            </div>
          </div>

          {/* Sweeping organic dark wave bridging seamlessly into the Footer */}
          <svg className="about-footer-wave" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 95 C 240 20, 920 118, 1250 72 C 1345 58, 1405 32, 1440 4 L 1440 120 L 0 120 Z" fill="#071219" />
            <path d="M0 92 C 240 17, 920 115, 1250 69 C 1345 55, 1405 29, 1440 1" fill="none" stroke="rgba(230, 188, 130, 0.45)" strokeWidth="1.4" />
          </svg>
        </section>
      </div>

      {learnOpen && (
        <Modal title="How Lintel Works" onClose={() => setLearnOpen(false)} wide>
          <div className="learn-grid">
            <div className="learn-col">
              <h3>For Tenants</h3>
              <p className="muted">Browse verified homes directly from landlords with zero brokerage. Save favorites, get personalized AI recommendations based on your preferences and history, and send rental requests in one click.</p>
            </div>
            <div className="learn-col">
              <h3>For Landlords</h3>
              <p className="muted">Publish homes in minutes with photo uploads and Gemini-powered property descriptions. Manage all incoming requests strictly for your own listings with instant Accept and Decline controls.</p>
            </div>
          </div>
          <div className="row end" style={{ marginTop: '1.2rem' }}>
            <button type="button" className="btn ghost pill-btn" onClick={() => setLearnOpen(false)}>Close</button>
            <Link to="/register" className="btn copper pill-btn" onClick={() => setLearnOpen(false)}>
              Create Account <ArrowRightIcon size={15} />
            </Link>
          </div>
        </Modal>
      )}

      {target && <RequestModal property={target} onClose={() => setTarget(null)} onDone={markRequested} />}
    </>
  );
}
