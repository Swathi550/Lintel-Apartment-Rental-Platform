import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAuth } from './context.jsx';
import Navbar from './components/Navbar.jsx';
import { BrandLockup, InstagramIcon, LinkedInIcon, XIcon, YouTubeIcon } from './components/Icons.jsx';
import Listings from './pages/Listings.jsx';
import PropertyDetail from './pages/PropertyDetail.jsx';
import { Login, Register } from './pages/AuthPages.jsx';
import TenantDashboard from './pages/TenantDashboard.jsx';
import LandlordDashboard from './pages/LandlordDashboard.jsx';

function Guard({ role, children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <div className="page"><p className="muted">Loading your account…</p></div>;
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  if (user.role !== role) return <Navigate to={user.role === 'Landlord' ? '/landlord' : '/tenant'} replace />;
  return children;
}

export default function App() {
  const { pathname, hash } = useLocation();
  const [introVisible, setIntroVisible] = useState(() => (
    pathname === '/' && window.matchMedia('(max-width: 820px)').matches
  ));
  const [introError, setIntroError] = useState(false);

  const finishIntro = () => {
    setIntroVisible(false);
  };

  useEffect(() => {
    const mobileViewport = window.matchMedia('(max-width: 820px)');
    const updateIntroVisibility = () => {
      setIntroVisible(pathname === '/' && mobileViewport.matches);
    };

    updateIntroVisibility();
    mobileViewport.addEventListener('change', updateIntroVisibility);
    return () => mobileViewport.removeEventListener('change', updateIntroVisibility);
  }, [pathname]);

  useEffect(() => {
    if (!introVisible) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [introVisible]);

  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <>
      {introVisible && (
        <div className="brand-intro" role="dialog" aria-label="Lintel brand introduction">
          <video
            className="brand-intro-video"
            src="/brand-intro.mp4"
            autoPlay
            muted
            playsInline
            preload="auto"
            onEnded={finishIntro}
            onError={() => setIntroError(true)}
          />
          {introError && (
            <p className="brand-intro-error" role="alert">
              The intro video could not be played. Select Skip intro to continue.
            </p>
          )}
          <button type="button" className="brand-intro-skip" onClick={finishIntro}>
            Skip intro
          </button>
        </div>
      )}
      <div className={`app-shell${introVisible ? ' intro-hidden' : ''}`}>
        <a href="#main" className="skip">Skip to content</a>
        <Navbar />
        <main id="main" className="app-main">
          <Routes>
            <Route path="/" element={<Listings />} />
            <Route path="/properties/:id" element={<PropertyDetail />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/tenant" element={<Guard role="Tenant"><TenantDashboard /></Guard>} />
            <Route path="/landlord" element={<Guard role="Landlord"><LandlordDashboard /></Guard>} />
            <Route path="*" element={
              <div className="page center-empty">
                <h1>Page not found</h1>
                <p className="muted">That address doesn’t lead anywhere.</p>
                <a href="/" className="btn copper pill-btn">Back to listings</a>
              </div>
            } />
          </Routes>
        </main>
        <footer className="footer" id="contact">
          <svg className="footer-curve-accent" viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 142 C 260 112, 520 156, 980 132 C 1220 120, 1360 100, 1440 64" fill="none" stroke="rgba(230, 188, 130, 0.36)" strokeWidth="1.2" />
          </svg>
          <div className="wrap footer-in">
            <div className="footer-brand">
              <BrandLockup compact />
              <p className="footer-copy">Discover curated rental homes directly from verified landlords across India. Simple requests, zero broker clutter.</p>
            </div>
            <div className="footer-col bordered">
              <h4>Explore</h4>
              <a href="/#properties">Featured Properties</a>
              <a href="/#about">About Lintel</a>
              <a href="/register">Create Account</a>
            </div>
            <div className="footer-col bordered">
              <h4>Support</h4>
              <a href="mailto:support@lintel.homes">support@lintel.homes</a>
              <span className="footer-meta">Mon – Sat : 9:00 AM – 7:00 PM IST</span>
              <span className="footer-meta">Kochi · Bengaluru · Chennai · Mumbai</span>
            </div>
            <div className="footer-right-art">
              <div className="footer-socials" aria-label="Social links">
                <a href="#contact" aria-label="LinkedIn"><LinkedInIcon size={14} /></a>
                <a href="#contact" aria-label="X"><XIcon size={13} /></a>
                <a href="#contact" aria-label="Instagram"><InstagramIcon size={14} /></a>
                <a href="#contact" aria-label="YouTube"><YouTubeIcon size={15} /></a>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
