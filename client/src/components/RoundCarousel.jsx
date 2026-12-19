import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFavorites } from '../context.jsx';
import { ArrowLeftIcon, ArrowRightIcon, HeartIcon, PinIcon } from './Icons.jsx';
import { bedLabel, money } from '../utils.js';

const PERSPECTIVE = 1600;
const SCALE_STEP = 0.16;
const MAX_VISIBLE = 2;
const DEPTH = 240;
const TRANSITION_DUR = 0.6;
const TRANSITION_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

/**
 * Smooth 3D Coverflow Gallery (adapted from Originkit Coverflow Gallery)
 * styled on Lintel's warm champagne showcase canvas.
 * - Active center card sits upright in full spotlight; clicking it opens /properties/:id.
 * - Side cards tilt gracefully back in 3D perspective; clicking any side card smoothly
 *   brings it to the center spotlight.
 * - Supports edge arrow buttons, keyboard Left/Right arrows, and horizontal swipe.
 * - Shows ONLY exact matching properties (no duplicate fakes).
 */
export default function RoundCarousel({
  properties = [],
  cardWidth = 420,
  cardHeight = 400,
  tilt = 12,
  sideTilt = 5,
  gap = 10,
  inactiveOpacity = 74,
  canRequest = false,
  requestedIds = new Set(),
  onRequest,
}) {
  const nav = useNavigate();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [active, setActive] = useState(0);
  const [dims, setDims] = useState({ w: cardWidth, h: cardHeight, gap });

  useEffect(() => {
    const sync = () => {
      const vw = window.innerWidth;
      if (vw < 520) setDims({ w: Math.min(280, vw - 76), h: 310, gap: 6 });
      else if (vw < 860) setDims({ w: 330, h: 340, gap: 7.5 });
      else if (vw < 1200) setDims({ w: 375, h: 370, gap: 8.8 });
      else setDims({ w: cardWidth, h: cardHeight, gap });
    };
    sync();
    window.addEventListener('resize', sync);
    return () => { window.removeEventListener('resize', sync); };
  }, [cardWidth, cardHeight, gap]);

  const items = properties;
  const n = items.length;

  useEffect(() => {
    setActive((a) => (n === 0 ? 0 : Math.min(a, n - 1)));
  }, [n]);

  // Lock input briefly mid-transition so rapid clicks/swipes stay silky smooth
  const lockRef = useRef(false);
  const timerRef = useRef(null);
  const lock = useCallback(() => {
    lockRef.current = true;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => { lockRef.current = false; }, TRANSITION_DUR * 1000 * 0.72);
  }, []);

  useEffect(() => {
    return () => { if (timerRef.current) window.clearTimeout(timerRef.current); };
  }, []);

  const step = useCallback((dir) => {
    if (n < 2 || lockRef.current) return;
    lock();
    setActive((a) => (((a + dir) % n) + n) % n);
  }, [n, lock]);

  const handleCardClick = useCallback((i, p) => {
    if (i === active) {
      nav(`/properties/${p._id}`);
      return;
    }
    if (lockRef.current) return;
    lock();
    setActive(i);
  }, [active, nav, lock]);

  // Swipe support for touch & mouse drag
  const swipeRef = useRef({ down: false, x: 0 });
  const onPointerDown = (e) => {
    if (e.target.closest('button')) return;
    swipeRef.current = { down: true, x: e.clientX };
  };
  const onPointerUp = (e) => {
    if (!swipeRef.current.down) return;
    const dx = e.clientX - swipeRef.current.x;
    swipeRef.current.down = false;
    if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1);
  };

  const onKeyDown = useCallback((e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  }, [step]);

  if (n === 0) return null;

  const transitionCss = `transform ${TRANSITION_DUR}s ${TRANSITION_EASE}, opacity ${TRANSITION_DUR}s ${TRANSITION_EASE}, box-shadow ${TRANSITION_DUR}s ${TRANSITION_EASE}`;
  const dimOverlay = 1 - Math.max(0, Math.min(100, inactiveOpacity)) / 100;

  return (
    <div className="carousel-open-stage coverflow-stage">
      {n > 1 && (
        <>
          <button
            type="button"
            className="ring-arrow ring-arrow-left"
            onClick={() => step(-1)}
            aria-label="Previous property"
          >
            <ArrowLeftIcon size={17} />
          </button>
          <button
            type="button"
            className="ring-arrow ring-arrow-right"
            onClick={() => step(1)}
            aria-label="Next property"
          >
            <ArrowRightIcon size={17} />
          </button>
        </>
      )}

      <div
        className="coverflow-viewport"
        style={{ perspective: `${PERSPECTIVE}px`, minHeight: dims.h + 76 }}
        tabIndex={0}
        role="group"
        aria-roledescription="carousel"
        aria-label="Showcase of matching rental homes"
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => { swipeRef.current.down = false; }}
      >
        <div
          className="coverflow-track"
          style={{
            position: 'relative',
            width: dims.w,
            height: dims.h,
            transformStyle: 'preserve-3d',
          }}
        >
          {items.map((p, i) => {
            let rel = i - active;
            if (n > 2) {
              if (rel > n / 2) rel -= n;
              if (rel < -n / 2) rel += n;
            }
            const ax = Math.abs(rel);
            const visible = ax <= MAX_VISIBLE;
            const isActive = rel === 0;
            const sc = Math.max(0.42, 1 - ax * SCALE_STEP);
            const tx = rel * (dims.gap * 34);
            const tz = -ax * DEPTH;
            const ry = -rel * tilt;
            const rz = rel * sideTilt;
            const src = p.images?.[0];
            const fav = isFavorite(p._id);
            const isReq = requestedIds.has(p._id);

            return (
              <div
                key={p._id}
                className={`carousel-face coverflow-card ${isActive ? 'is-active' : ''}`}
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  width: dims.w,
                  height: dims.h,
                  borderRadius: 22,
                  overflow: 'hidden',
                  transformStyle: 'preserve-3d',
                  transformOrigin: 'center center',
                  transform: `translate(-50%, -50%) translateX(${tx}px) translateZ(${tz}px) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${sc})`,
                  transition: transitionCss,
                  opacity: visible ? 1 : 0,
                  pointerEvents: visible ? 'auto' : 'none',
                  cursor: 'pointer',
                  backgroundColor: '#1a2736',
                  backgroundImage: src
                    ? `url(${src})`
                    : 'linear-gradient(135deg, #273b52 0%, #111c29 100%)',
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
                role="link"
                tabIndex={visible ? 0 : -1}
                aria-label={`${p.title}, ${p.location}, ${money(p.price)} per month${isActive ? '. Click to view details' : '. Click to focus'}`}
                aria-hidden={!visible}
                onClick={() => handleCardClick(i, p)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleCardClick(i, p);
                  }
                }}
              >
                <span className="carousel-scrim" aria-hidden="true" />

                <div className="carousel-top-row">
                  <span className="badge-rent carousel-badge-inline">For Rent</span>
                  <button
                    type="button"
                    className={`carousel-heart ${fav ? 'on' : ''}`}
                    aria-pressed={fav}
                    aria-label={fav ? `Remove ${p.title} from saved homes` : `Save ${p.title}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(p._id);
                    }}
                  >
                    <HeartIcon size={17} filled={fav} />
                  </button>
                </div>

                <div className="carousel-meta">
                  <div className="carousel-loc-row">
                    <span className="carousel-loc"><PinIcon size={13} /> {p.location}</span>
                    {canRequest && (
                      isReq
                        ? <span className="pill pending carousel-req-inline">Requested</span>
                        : (
                          <button
                            type="button"
                            className="btn copper sm pill-btn carousel-req-inline-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              onRequest?.(p);
                            }}
                          >
                            Request
                          </button>
                        )
                    )}
                  </div>
                  <strong className="carousel-title">{p.title}</strong>
                  <div className="carousel-bottom">
                    <span className="carousel-spec">{bedLabel(p.bedrooms)} · {p.propertyType}</span>
                    <span className="carousel-price">{money(p.price)}<small>/mo</small></span>
                  </div>
                </div>

                {/* Soft dim overlay on inactive tilted cards */}
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: '#0a121c',
                    opacity: isActive ? 0 : dimOverlay,
                    transition: `opacity ${TRANSITION_DUR}s ${TRANSITION_EASE}`,
                    pointerEvents: 'none',
                    zIndex: 2,
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
