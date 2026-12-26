import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { UI, type Lang, type UIKey } from './locales';
import type { Loc } from '../data/types';

export type Theme = 'system' | 'light' | 'dark';
export type NavPosition = 'top' | 'left' | 'bottom';

interface AppContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  theme: Theme;
  setTheme: (t: Theme) => void;
  resolvedTheme: 'light' | 'dark';
  navPosition: NavPosition;
  setNavPosition: (p: NavPosition) => void;
  t: (key: UIKey) => string;
  L: (loc: Loc) => string;
  selectedTerm: string | null;
  jumpToTerm: (id: string) => void;
  clearTerm: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function readStored<T extends string>(key: string, fallback: T, allowed: T[]): T {
  try {
    const value = localStorage.getItem(key) as T | null;
    return value && allowed.includes(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

function detectLang(): Lang {
  try {
    const stored = localStorage.getItem('bpa.lang');
    if (stored === 'zh' || stored === 'en') return stored;
  } catch {
    // ignore
  }
  return navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en';
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Lang>(detectLang);
  const [theme, setThemeState] = useState<Theme>(() =>
    readStored<Theme>('bpa.theme', 'system', ['system', 'light', 'dark']),
  );
  const [navPosition, setNavPositionState] = useState<NavPosition>(() =>
    readStored<NavPosition>('bpa.nav', 'left', ['top', 'left', 'bottom']),
  );
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false,
  );
  const [selectedTerm, setSelectedTerm] = useState<string | null>(null);

  const resolvedTheme = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', resolvedTheme);
    document.documentElement.setAttribute('lang', lang === 'zh' ? 'zh-CN' : 'en');
  }, [resolvedTheme, lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem('bpa.lang', l);
    } catch {
      // ignore
    }
  }, []);

  const setTheme = useCallback((value: Theme) => {
    setThemeState(value);
    try {
      localStorage.setItem('bpa.theme', value);
    } catch {
      // ignore
    }
  }, []);

  const setNavPosition = useCallback((p: NavPosition) => {
    setNavPositionState(p);
    try {
      localStorage.setItem('bpa.nav', p);
    } catch {
      // ignore
    }
  }, []);

  const t = useCallback((key: UIKey) => UI[lang][key], [lang]);
  const L = useCallback((loc: Loc) => loc[lang], [lang]);

  const jumpToTerm = useCallback((id: string) => {
    setSelectedTerm(id);
    const el = document.getElementById(`term-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      document.getElementById('glossary')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const clearTerm = useCallback(() => setSelectedTerm(null), []);

  const value = useMemo<AppContextValue>(
    () => ({
      lang,
      setLang,
      theme,
      setTheme,
      resolvedTheme,
      navPosition,
      setNavPosition,
      t,
      L,
      selectedTerm,
      jumpToTerm,
      clearTerm,
    }),
    [
      lang,
      setLang,
      theme,
      setTheme,
      resolvedTheme,
      navPosition,
      setNavPosition,
      t,
      L,
      selectedTerm,
      jumpToTerm,
      clearTerm,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
