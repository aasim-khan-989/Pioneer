import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Language = 'en' | 'hi' | 'mr';

export const LANGUAGES: Array<{ code: Language; native: string; label: string }> = [
  { code: 'en', native: 'English', label: 'English' },
  { code: 'hi', native: 'हिन्दी', label: 'Hindi' },
  { code: 'mr', native: 'मराठी', label: 'Marathi' },
];

const STORAGE_KEY = 'pioneer.language';
const DEFAULT_LANG: Language = 'en';

function readStored(): Language {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    if (value === 'en' || value === 'hi' || value === 'mr') return value;
  } catch {
    // storage unavailable
  }
  return DEFAULT_LANG;
}

/** Nested dictionary shape — leaf values are UI strings. */
export interface Dictionary {
  [key: string]: string | Dictionary;
}

function lookup(dict: Dictionary, path: string): string | undefined {
  const parts = path.split('.');
  let node: string | Dictionary | undefined = dict;
  for (const part of parts) {
    if (typeof node !== 'object' || node === null) return undefined;
    node = node[part];
  }
  return typeof node === 'string' ? node : undefined;
}

export interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  /** Translates a key, falling back to English, then to the key itself. */
  t: (key: string, fallback?: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used inside <LanguageProvider>');
  return context;
}

interface ProviderProps {
  children: ReactNode;
  dictionaries: Partial<Record<Language, Dictionary>>;
}

export function LanguageProvider({ children, dictionaries }: ProviderProps) {
  const [language, setLanguageState] = useState<Language>(DEFAULT_LANG);
  // Read stored preference once on mount.
  useEffect(() => setLanguageState(readStored()), []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // storage unavailable — language still applies for this visit
    }
  }, []);

  const t = useCallback(
    (key: string, fallback?: string) => {
      const localised = lookup(dictionaries[language] ?? {}, key) ?? lookup(dictionaries.en ?? {}, key);
      return localised ?? fallback ?? key;
    },
    [dictionaries, language],
  );

  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
