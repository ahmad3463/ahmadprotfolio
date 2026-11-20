
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { publicApi } from '../services';
import { useTheme } from './ThemeContext';

const Ctx = createContext({
  settings: {},
  loaded: false,
  refresh: () => {}
});

export const useSettings = () => useContext(Ctx);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState({});
  const [loaded, setLoaded] = useState(false);
  const { setDefault } = useTheme();

  const refresh = useCallback(() =>
    publicApi.settings()
      .then((r) => {
        const data = r.data || {};
        setSettings(data);
        setDefault(data.default_theme || 'dark');
      })
      .catch((error) => {
        console.error('Settings loading failed:', error);
      })
      .finally(() => setLoaded(true)),
    [setDefault]
  );

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <Ctx.Provider value={{ settings, loaded, refresh }}>
      {children}
    </Ctx.Provider>
  );
}
