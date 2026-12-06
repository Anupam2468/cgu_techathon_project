'use client';

import React, { createContext, useContext, useEffect, useState, useSyncExternalStore } from 'react';
import { DICTIONARIES, type Dictionary, type Locale } from './dictionaries';

interface I18nContextValue {
  locale: Locale;
  t: Dictionary;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

const COOKIE_NAME = 'atlas_locale';
const localeListeners = new Set<() => void>();

function subscribeLocaleCookie(listener: () => void): () => void {
  localeListeners.add(listener);
  return () => {
    localeListeners.delete(listener);
  };
}

function readCookieLocale(): Locale | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/(?:^|;\s*)atlas_locale=(en|hi)/);
  if (match?.[1] === 'hi') return 'hi';
  if (match?.[1] === 'en') return 'en';
  return null;
}

export function I18nProvider({
  children,
  initialLocale = 'en',
}: {
  children: React.ReactNode;
  initialLocale?: Locale;
}) {
  const [overrideLocale, setOverrideLocale] = useState<Locale | null>(null);
  const cookieLocale = useSyncExternalStore(
    subscribeLocaleCookie,
    readCookieLocale,
    () => null
  );
  const locale: Locale = overrideLocale ?? cookieLocale ?? initialLocale;

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale === 'hi' ? 'hi' : 'en';
    }
  }, [locale]);

  const setLocale = (next: Locale) => {
    setOverrideLocale(next);
    if (typeof document !== 'undefined') {
      document.cookie = `${COOKIE_NAME}=${next}; path=/; max-age=31536000; SameSite=Lax`;
    }
    localeListeners.forEach((listener) => listener());
  };

  const toggleLocale = () => {
    setLocale(locale === 'en' ? 'hi' : 'en');
  };

  return (
    <I18nContext.Provider
      value={{
        locale,
        t: DICTIONARIES[locale],
        setLocale,
        toggleLocale,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    return {
      locale: 'en',
      t: DICTIONARIES.en,
      setLocale: () => {},
      toggleLocale: () => {},
    };
  }
  return ctx;
}
