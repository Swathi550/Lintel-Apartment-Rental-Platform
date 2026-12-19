import { useEffect, useRef, useState } from 'react';

export function Photo({ src, alt, label }) {
  const [bad, setBad] = useState(!src);
  useEffect(() => { setBad(!src); }, [src]);
  if (bad) {
    return (
      <div className="photo fallback" role="img" aria-label={alt}>
        <svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <path d="M0 62h120M18 62V28l24-14 24 14v34M66 62V38h36v24M30 62V40h12v22" fill="none" stroke="currentColor" strokeWidth="1" />
        </svg>
        <span>{label}</span>
      </div>
    );
  }
  return <img className="photo" src={src} alt={alt} loading="lazy" onError={() => setBad(true)} />;
}

export function StatusPill({ status }) {
  return <span className={`pill ${status.toLowerCase()}`}>{status}</span>;
}

export function Modal({ title, onClose, children, wide }) {
  const ref = useRef(null);
  useEffect(() => {
    const prev = document.activeElement;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    ref.current?.focus();
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prev?.focus?.(); };
  }, [onClose]);
  return (
    <div className="scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="btn ghost sm" onClick={onClose} aria-label="Close dialog">Close</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Confirm({ title, body, confirmLabel, onConfirm, onClose, busy }) {
  return (
    <Modal title={title} onClose={onClose}>
      <p>{body}</p>
      <div className="row end">
        <button className="btn ghost" onClick={onClose}>Keep it</button>
        <button className="btn danger" onClick={onConfirm} disabled={busy}>{busy ? 'Working…' : confirmLabel}</button>
      </div>
    </Modal>
  );
}

export const Field = ({ label, hint, error, children }) => (
  <label className="field">
    <span className="label">{label}</span>
    {children}
    {hint && <span className="hint">{hint}</span>}
    {error && <span className="err">{error}</span>}
  </label>
);
