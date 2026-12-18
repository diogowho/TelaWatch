import { getLocales } from "expo-localization";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { translations, type Locale, type TranslationKey } from "./translations";

// Stored only when the user picks a language in-app (Android)
// iOS the language comes from the system per-app setting and nothing is stored
const LOCALE_STORAGE_KEY = "i18n:locale";

export type TranslateParams = Record<string, string | number>;

export interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey, params?: TranslateParams) => string;
}

export const I18nContext = createContext<I18nContextValue | null>(null);

function detectLocale(): Locale {
  const tag = getLocales()[0]?.languageTag ?? "";
  return tag.toLowerCase().startsWith("pt") ? "pt" : "en";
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
  const [locale, setLocaleState] = useState<Locale>(detectLocale);

  // Restore a previously chosen in-app language, if any
  useEffect(() => {
    AsyncStorage.getItem(LOCALE_STORAGE_KEY)
      .then((stored) => {
        if (stored === "en" || stored === "pt") setLocaleState(stored);
      })
      .catch(() => {
        // Unreadable storage falls back to the detected locale
      });
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    AsyncStorage.setItem(LOCALE_STORAGE_KEY, next).catch(() => {
      // Failing to persist keeps the choice for this session only
    });
  }, []);

  const t = useCallback(
    (key: TranslationKey, params?: TranslateParams) =>
      translate(locale, key, params),
    [locale],
  );

  const value = useMemo<I18nContextValue>(
    () => ({ locale, setLocale, t }),
    [locale, setLocale, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
