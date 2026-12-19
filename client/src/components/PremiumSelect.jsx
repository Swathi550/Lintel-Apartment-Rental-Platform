import { useEffect, useRef, useState } from 'react';
import { ChevronDownIcon } from './Icons.jsx';

/**
 * Custom frosted-glass dropdown select for Lintel's premium filter bar.
 * Replaces native OS <select> menus with smooth animation, active teal highlights,
 * keyboard navigation, and click-outside dismissal.
 */
export default function PremiumSelect({
  icon,
  value,
  onChange,
  options = [],
  placeholder = 'Select',
  ariaLabel,
  mobileLabel,
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  const selected = options.find((o) => o.value === value) || options[0];
  const isFiltered = value !== '';

  useEffect(() => {
    if (!open) return;
    const onDocDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    const onDocKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocDown);
    document.addEventListener('keydown', onDocKey);
    return () => {
      document.removeEventListener('mousedown', onDocDown);
      document.removeEventListener('keydown', onDocKey);
    };
  }, [open]);

  const pick = (val) => {
    onChange(val);
    setOpen(false);
  };

  return (
    <div className={`ps-wrap ${open ? 'is-open' : ''} ${isFiltered ? 'has-value' : ''}`} ref={rootRef}>
      <button
        type="button"
        className="ps-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((v) => !v)}
      >
        {icon && <span className="ps-icon">{icon}</span>}
        <span className="ps-label">{selected ? selected.label : placeholder}</span>
        <span className="ps-mobile-label">{value ? selected?.label : mobileLabel}</span>
        <span className="ps-chevron"><ChevronDownIcon size={14} /></span>
      </button>

      {open && (
        <ul className="ps-menu" role="listbox" aria-label={ariaLabel}>
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <li key={opt.value || '__all__'} role="option" aria-selected={active}>
                <button
                  type="button"
                  className={`ps-option ${active ? 'active' : ''}`}
                  onClick={() => pick(opt.value)}
                >
                  <span>{opt.label}</span>
                  {active && (
                    <svg className="ps-check" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m5 12.5 4.2 4.2L19 7" />
                    </svg>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
