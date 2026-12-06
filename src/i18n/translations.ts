import en from "./locales/en";
import ptPT from "./locales/pt-PT";

export const translations = { en, "pt-PT": ptPT } as const;

export type Locale = keyof typeof translations;
export type TranslationKey = keyof typeof en;
