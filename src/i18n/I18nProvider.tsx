import { getLocales } from "expo-localization";
import {
  createContext,
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { translations, type Locale, type TranslationKey } from "./translations";

export type TranslateParams = Record<string, string | number>;

export interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey, params?: TranslateParams) => string;
}

export const I18nContext = createContext<I18nContextValue | null>(null);

function detectLocale(): Locale {
  const tag = getLocales()[0]?.languageTag ?? "";
  return tag.toLowerCase().startsWith("pt") ? "pt-PT" : "en";
}

function translate(
  locale: Locale,
  key: TranslationKey,
  params?: TranslateParams,
): string {
  const dict = translations[locale] as Record<string, string>;
  let value =
    dict[key] ?? (translations.en as Record<string, string>)[key] ?? key;
  if (params) {
    for (const [name, param] of Object.entries(params)) {
      value = value.replaceAll(`{${name}}`, String(param));
    }
  }
  return value;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(detectLocale);

  const t = useCallback(
    (key: TranslationKey, params?: TranslateParams) =>
      translate(locale, key, params),
    [locale],
  );

  const value = useMemo<I18nContextValue>(
    () => ({ locale, setLocale, t }),
    [locale, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
