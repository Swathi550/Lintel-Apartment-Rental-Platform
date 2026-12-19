import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { api, getToken, setToken } from './api.js';

const AuthCtx = createContext(null);
const ToastCtx = createContext(null);
const ThemeCtx = createContext(null);
const FavCtx = createContext(null);

export const useAuth = () => useContext(AuthCtx);
export const useToast = () => useContext(ToastCtx);
export const useTheme = () => useContext(ThemeCtx);
export const useFavorites = () => useContext(FavCtx);

const THEME_KEY = 'lintel.theme';
const FAV_KEY = 'lintel.favorites';

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || 'light');
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const toggleTheme = useCallback((event) => {
    const root = document.documentElement;
    const nextTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (reduce) {
      setTheme(nextTheme);
      return;
    }

    // Circular expanding reveal originating from the clicked Sun/Moon button
    if (typeof document.startViewTransition === 'function') {
      const btn = event?.currentTarget;
      const rect = btn?.getBoundingClientRect();
      const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 120;
      const y = rect ? rect.top + rect.height / 2 : 38;
      const endRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

      const vt = document.startViewTransition(() => {
        root.setAttribute('data-theme', nextTheme);
        localStorage.setItem(THEME_KEY, nextTheme);
        flushSync(() => setTheme(nextTheme));
      });

      vt.ready.then(() => {
        root.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 680,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          }
        );
      }).catch(() => {});
      return;
    }

    // Smooth cross-fade fallback for browsers without View Transitions API
    root.classList.add('theme-transitioning');
    setTheme(nextTheme);
    window.setTimeout(() => root.classList.remove('theme-transitioning'), 650);
  }, []);

  const value = useMemo(() => ({ theme, toggleTheme, isDark: theme === 'dark' }), [theme, toggleTheme]);
  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
}

export function FavoritesProvider({ children }) {
  const [ids, setIds] = useState(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
      return new Set(Array.isArray(raw) ? raw : []);
    } catch {
      return new Set();
    }
  });
  const toggleFavorite = useCallback((id) => {
    setIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      localStorage.setItem(FAV_KEY, JSON.stringify([...next]));
      return next;
    });
  }, []);
  const isFavorite = useCallback((id) => ids.has(id), [ids]);
  const value = useMemo(() => ({ favorites: ids, count: ids.size, toggleFavorite, isFavorite }), [ids, toggleFavorite, isFavorite]);
  return <FavCtx.Provider value={value}>{children}</FavCtx.Provider>;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!getToken());

  useEffect(() => {
    if (!getToken()) return;
    api.get('/auth/me').then((d) => setUser(d.user)).catch(() => setToken(null)).finally(() => setLoading(false));
  }, []);

  const logout = useCallback(() => { setToken(null); setUser(null); }, []);
  useEffect(() => {
    window.addEventListener('lintel:unauthorized', logout);
    return () => window.removeEventListener('lintel:unauthorized', logout);
  }, [logout]);

  const value = useMemo(() => ({
    user, loading, logout, setUser,
    async login(email, password) { const d = await api.post('/auth/login', { email, password }); setToken(d.token); setUser(d.user); return d.user; },
    async register(form) { const d = await api.post('/auth/register', form); setToken(d.token); setUser(d.user); return d.user; },
  }), [user, loading, logout]);
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((message, tone = 'ok') => {
    const id = crypto.randomUUID();
    setItems((s) => [...s, { id, message, tone }]);
    setTimeout(() => setItems((s) => s.filter((t) => t.id !== id)), 4200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {items.map((t) => <div key={t.id} className={`toast ${t.tone}`}>{t.message}</div>)}
      </div>
    </ToastCtx.Provider>
  );
}
