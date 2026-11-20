import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { adminApi } from '../services';
import { setCsrf } from '../services/api';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);

  const apply = (d) => { setCsrf(d?.csrf); setAdmin(d?.admin || null); };

  useEffect(() => {
    adminApi.me().then((r) => apply(r.data)).catch(() => apply(null)).finally(() => setChecking(false));
    const expired = () => apply(null);
    window.addEventListener('auth:expired', expired);
    return () => window.removeEventListener('auth:expired', expired);
  }, []);

  const login = useCallback(async (email, password) => { const r = await adminApi.login(email, password); apply(r.data); }, []);
  const logout = useCallback(async () => { try { await adminApi.logout(); } finally { apply(null); } }, []);

  return <Ctx.Provider value={{ admin, checking, login, logout }}>{children}</Ctx.Provider>;
}
