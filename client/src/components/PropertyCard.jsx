import { Link } from 'react-router-dom';
import { Photo } from './ui.jsx';
import { useFavorites } from '../context.jsx';
import { HeartIcon, PinIcon } from './Icons.jsx';
import { bedLabel, money } from '../utils.js';

export default function PropertyCard({ p, canRequest, requested, onRequest, reasons }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const fav = isFavorite(p._id);
  const locText = p.address ? `${p.address.split(',')[0]}, ${p.location}` : p.location;

  return (
    <article className="prop-card">
      <div className="prop-media">
        <Link to={`/properties/${p._id}`} className="prop-img-link" aria-label={`View ${p.title}`}>
          <Photo src={p.images?.[0]} alt={p.title} label={p.location} />
          <span className="prop-scrim" aria-hidden="true" />
        </Link>

        <span className={`badge-rent ${p.available === false ? 'hidden' : ''}`}>
          {p.available === false ? 'Hidden' : 'For Rent'}
        </span>

        <button
          type="button"
          className={`fav-btn ${fav ? 'on' : ''}`}
          aria-pressed={fav}
          aria-label={fav ? `Remove ${p.title} from saved homes` : `Save ${p.title}`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleFavorite(p._id);
          }}
        >
          <HeartIcon size={16} filled={fav} />
        </button>

        <div className="prop-overlay-meta">
          <span className="prop-loc-pill">
            <PinIcon size={14} />
            <span>{locText}</span>
          </span>
          <span className="prop-price-overlay">
            <strong>{money(p.price)}</strong>
            <small>/month</small>
          </span>
        </div>
      </div>

      <div className="prop-body">
        <h3 className="prop-title">
          <Link to={`/properties/${p._id}`}>{p.title}</Link>
        </h3>
        <p className="prop-specs">
          {bedLabel(p.bedrooms)} · {p.bathrooms} bath{p.areaSqFt ? ` · ${p.areaSqFt.toLocaleString('en-IN')} sq ft` : ''} · {p.propertyType}
        </p>
        {reasons?.length > 0 && <p className="why">{reasons[0]}</p>}

        <div className="prop-foot">
          <Link to={`/properties/${p._id}`} className="text-link">View details</Link>
          {canRequest && (requested
            ? <span className="pill pending">Requested</span>
            : <button type="button" className="btn copper sm pill-btn" onClick={() => onRequest(p)}>Request rental</button>)}
        </div>
      </div>
    </article>
  );
}
