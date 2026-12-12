import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';
import { darkTheme, lightTheme, type AppTheme } from './tokens';
import {
  loadThemePreference,
  resolveThemePreference,
  saveThemePreference,
  type ResolvedTheme,
  type ThemePreference,
} from './themeStorage';

interface AppThemeContextValue {
  theme: AppTheme;
  preference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setPreference: (preference: ThemePreference) => Promise<void>;
}

const AppThemeContext = createContext<AppThemeContextValue>({
  theme: lightTheme,
  preference: 'system',
  resolvedTheme: 'light',
  setPreference: async () => undefined,
});

export function ThemeProvider({ children }: PropsWithChildren) {
  const systemScheme = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>('system');

  useEffect(() => {
    let active = true;
    loadThemePreference().then(saved => active && setPreferenceState(saved));
    return () => {
      active = false;
    };
  }, []);

  const resolvedTheme = resolveThemePreference(preference, systemScheme);
  const theme = resolvedTheme === 'dark' ? darkTheme : lightTheme;
  const setPreference = useCallback(async (next: ThemePreference) => {
    setPreferenceState(next);
    await saveThemePreference(next);
  }, []);
  const value = useMemo(
    () => ({ theme, preference, resolvedTheme, setPreference }),
    [preference, resolvedTheme, setPreference, theme],
  );

  return (
    <AppThemeContext.Provider value={value}>
      {children}
    </AppThemeContext.Provider>
  );
}

export function useAppTheme() {
  return useContext(AppThemeContext);
}
