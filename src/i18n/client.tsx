'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/locale';
import { en } from './en';
import type { Dictionary } from './en';

type I18nValue = { locale: Locale; dictionary: Dictionary };

// Default value keeps components renderable (e.g. in unit tests) without a provider.
const I18nContext = createContext<I18nValue>({ locale: DEFAULT_LOCALE, dictionary: en });

/** Mounted once in `app/[locale]/layout.tsx`: the server passes the locale and its dictionary. */
export function I18nProvider({
  locale,
  dictionary,
  children,
}: {
  locale: Locale;
  dictionary: Dictionary;
  children: ReactNode;
}) {
  return <I18nContext.Provider value={{ locale, dictionary }}>{children}</I18nContext.Provider>;
}

export function useLocale(): Locale {
  return useContext(I18nContext).locale;
}

/** UI dictionary for the current route locale. */
export function useT(): Dictionary {
  return useContext(I18nContext).dictionary;
}
