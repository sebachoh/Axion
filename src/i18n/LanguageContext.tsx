'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { es, en, fr } from './dictionaries';

const dictionaries = { es, en, fr };
export type Locale = keyof typeof dictionaries;

type Dictionary = typeof es;

interface LanguageContextProps {
  locale: Locale;
  t: (key: string, fallback?: string) => string;
  setLocale: (locale: Locale) => void;
}

const LanguageContext = createContext<LanguageContextProps>({
  locale: 'es',
  t: (key: string, fallback?: string) => fallback || key.split('.').pop() || key,
  setLocale: () => {},
});

export const useLanguage = () => useContext(LanguageContext);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [locale, setLocaleState] = useState<Locale>('es');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem('axion-locale') as Locale;
    if (saved && dictionaries[saved]) {
      setLocaleState(saved);
    } else {
      // Auto-detect based on browser
      const browserLang = navigator.language.split('-')[0] as Locale;
      if (dictionaries[browserLang]) {
        setLocaleState(browserLang);
      }
    }
  }, []);

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale);
    localStorage.setItem('axion-locale', newLocale);
  };

  const t = (keyPath: string, fallback?: string): string => {
    const defaultVal = fallback || keyPath.split('.').pop() || keyPath;
    if (!mounted) return defaultVal; // Prevent hydration mismatch by returning key or fallback

    const keys = keyPath.split('.');
    let value: any = dictionaries[locale];
    for (const k of keys) {
      if (value && value[k]) {
        value = value[k];
      } else {
        return defaultVal; // Fallback to original string if not found
      }
    }
    return value as string;
  };

  // Provide an initial render that matches server (es by default or loading state)
  // To completely avoid hydration mismatch, we render the children normally,
  // but `t` might return English on client if user preference is en.
  // Next.js might throw hydration errors if text differs. We should suppress hydration warnings 
  // on elements using `t()`, but returning the translated string directly is the easiest way.
  
  return (
    <LanguageContext.Provider value={{ locale, t, setLocale }}>
      {children}
    </LanguageContext.Provider>
  );
};
