import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const Ctx = createContext({ theme: 'dark', toggle: () => {}, setDefault: () => {} });
export const useTheme = () => useContext(Ctx);

export function ThemeProvider({ children }) {
  const stored = () => { try { return localStorage.getItem('theme'); } catch { return null; } };
  const [theme, setTheme] = useState(stored() || 'dark');

  useEffect(() => { document.documentElement.classList.toggle('dark', theme === 'dark'); }, [theme]);

  const toggle = useCallback(() => {
    setTheme((t) => {
      const n = t === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('theme', n); } catch { /* ignore */ }
      return n;
    });
  }, []);
  // Admin-configured default applies only until the visitor picks a theme.
  const setDefault = useCallback((t) => { if (!stored() && (t === 'dark' || t === 'light')) setTheme(t); }, []);

  return <Ctx.Provider value={{ theme, toggle, setDefault }}>{children}</Ctx.Provider>;
}
