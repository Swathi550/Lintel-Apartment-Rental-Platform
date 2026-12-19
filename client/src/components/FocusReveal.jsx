import { useEffect, useMemo, useRef, useState } from 'react';

const MAX_BLUR = 20;

function buildDelays(count, each, from, baseDelay) {
  if (count === 0) return [];
  if (from === 'random') {
    const order = Array.from({ length: count }, (_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = (i * 7 + 3) % (i + 1); // deterministic shuffle to avoid flicker
      [order[i], order[j]] = [order[j], order[i]];
    }
    return order.map((rank) => baseDelay + rank * each);
  }
  if (from === 'end') {
    return Array.from({ length: count }, (_, i) => baseDelay + (count - 1 - i) * each);
  }
  if (from === 'center') {
    const mid = (count - 1) / 2;
    return Array.from({ length: count }, (_, i) => baseDelay + Math.abs(i - mid) * each);
  }
  return Array.from({ length: count }, (_, i) => baseDelay + i * each);
}

/**
 * Focus Reveal — per-character blur + scale-in editorial text reveal
 * inspired by Originkit's Focus Reveal. Uses GPU-friendly CSS keyframes
 * + IntersectionObserver (triggers as headings enter the viewport) and
 * respects prefers-reduced-motion automatically.
 */
export default function FocusReveal({
  text = '',
  as: Tag = 'span',
  className = '',
  blur = 20,
  staggerFrom = 'start',
  duration = 0.42,
  delay = 0,
  stagger = 0.032,
  triggerOnView = true,
  style,
}) {
  const ref = useRef(null);
  const [shown, setShown] = useState(!triggerOnView);

  useEffect(() => {
    if (!triggerOnView || shown) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.2, rootMargin: '0px 0px -40px 0px' }
    );
    io.observe(el);
    return () => { io.disconnect(); };
  }, [triggerOnView, shown]);

  const safeBlur = Math.min(Math.max(blur, 0), MAX_BLUR);

  const words = useMemo(() => {
    const parts = [];
    let startIndex = 0;
    const tokens = String(text).split(/(\s+)/);
    for (const token of tokens) {
      if (!token) continue;
      parts.push({ chars: token.split(''), startIndex });
      startIndex += token.length;
    }
    return parts;
  }, [text]);

  const totalChars = useMemo(() => String(text).length, [text]);
  const delays = useMemo(
    () => buildDelays(totalChars, stagger, staggerFrom, delay),
    [totalChars, stagger, staggerFrom, delay]
  );

  return (
    <Tag
      ref={ref}
      aria-label={text}
      className={`focus-reveal ${shown ? 'is-in' : ''} ${className}`.trim()}
      style={{
        '--fr-blur': `${safeBlur}px`,
        '--fr-dur': `${duration}s`,
        ...style,
      }}
    >
      {words.map((word, wIdx) => {
        const isSpace = word.chars.every((c) => /\s/.test(c));
        return (
          <span
            key={`w-${wIdx}`}
            className={isSpace ? 'fr-space' : 'fr-word'}
            aria-hidden="true"
          >
            {word.chars.map((char, cIdx) => {
              const index = word.startIndex + cIdx;
              return (
                <span
                  key={`${index}-${char}`}
                  className="fr-char"
                  style={{ animationDelay: `${(delays[index] ?? 0).toFixed(3)}s` }}
                >
                  {char === ' ' ? '\u00A0' : char}
                </span>
              );
            })}
          </span>
        );
      })}
    </Tag>
  );
}
