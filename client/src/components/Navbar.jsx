import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { useAuth, useTheme } from '../context.jsx';
import { PROPERTY_TYPES } from '../utils.js';
import { ArrowLeftIcon, ArrowRightIcon, BrandLockup, ChevronDownIcon, MoonIcon, SunIcon } from './Icons.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const nav = useNavigate();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  const [propMenu, setPropMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const ddRef = useRef(null);

  const isHome = loc.pathname === '/login' || loc.pathname === '/register';
  const showMobileBack = loc.pathname !== '/';

  const goBack = () => {
    closeAll();
    if (window.history.length > 1) nav(-1);
    else nav('/');
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); };
  }, []);

  useEffect(() => {
    const onClick = (e) => {
      if (ddRef.current && !ddRef.current.contains(e.target)) setPropMenu(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') { setPropMenu(false); setOpen(false); }
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const closeAll = () => { setOpen(false); setPropMenu(false); };

  const goType = (type) => {
    closeAll();
    const qs = type ? `?type=${encodeURIComponent(type)}` : '';
    nav(`/${qs}#properties`);
  };

  return (
    <header className={`nav ${isHome ? 'overlay' : 'solid'} ${scrolled ? 'scrolled' : ''}`}>
      <div className="wrap nav-in">
        <div className="nav-left">
          {showMobileBack && (
            <button
              type="button"
              className="mobile-back-btn"
              onClick={goBack}
              aria-label="Go back to previous page"
            >
              <ArrowLeftIcon size={17} />
            </button>
          )}
          <Link to="/" className="brand-link" onClick={closeAll} aria-label="Lintel Live Better home">
            <BrandLockup />
          </Link>
          <span className="nav-divider hide-mobile" aria-hidden="true" />
        </div>

        <button
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="nav-links"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? 'Close' : 'Menu'}
        </button>

        <nav id="nav-links" className={`nav-links ${open ? 'open' : ''}`}>
          <div className="nav-center">
            <NavLink to="/" end className={({ isActive }) => `nav-item ${isActive && !loc.hash ? 'active' : ''}`} onClick={closeAll}>
              Home
            </NavLink>

            <div className="nav-dd" ref={ddRef}>
              <button
                type="button"
                className={`nav-item nav-dd-btn ${propMenu ? 'open' : ''}`}
                aria-expanded={propMenu}
                aria-haspopup="true"
                onClick={() => setPropMenu((v) => !v)}
              >
                Properties <ChevronDownIcon size={14} />
              </button>
              {propMenu && (
                <div className="nav-dropdown" role="menu">
                  <button type="button" role="menuitem" onClick={() => goType('')}>All Properties</button>
                  <div className="dd-sep" />
                  {PROPERTY_TYPES.map((t) => (
                    <button key={t} type="button" role="menuitem" onClick={() => goType(t)}>{t}s</button>
                  ))}
                </div>
              )}
            </div>

            {user?.role === 'Tenant' && (
              <NavLink to="/tenant" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={closeAll}>
                My Requests
              </NavLink>
            )}
            {user?.role === 'Landlord' && (
              <NavLink to="/landlord" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={closeAll}>
                My Properties
              </NavLink>
            )}

            <a href="/#about" className={`nav-item ${loc.hash === '#about' ? 'active' : ''}`} onClick={closeAll}>About</a>
            <a href="/#contact" className={`nav-item ${loc.hash === '#contact' ? 'active' : ''}`} onClick={closeAll}>Contact</a>
          </div>

          <div className="nav-right">
            <button
              type="button"
              className="theme-btn"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Light mode' : 'Dark mode'}
            >
              {isDark ? <SunIcon size={18} /> : <MoonIcon size={17} />}
            </button>

            <span className="nav-divider hide-mobile" aria-hidden="true" />

            {user ? (
              <div className="nav-user">
                <Link
                  to={user.role === 'Landlord' ? '/landlord' : '/tenant'}
                  className="who-pill"
                  onClick={closeAll}
                >
                  {user.name.split(' ')[0]} · {user.role}
                </Link>
                <button
                  type="button"
                  className="btn nav-ghost sm pill-btn"
                  onClick={() => { logout(); closeAll(); nav('/'); }}
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="nav-auth">
                <Link to="/login" className="btn nav-ghost sm pill-btn" onClick={closeAll}>Sign In</Link>
                <Link to="/register" className="btn copper sm pill-btn" onClick={closeAll}>
                  Create Account <ArrowRightIcon size={14} />
                </Link>
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
