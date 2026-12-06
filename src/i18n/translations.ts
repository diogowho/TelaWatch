import en from "./locales/en";
import pt from "./locales/pt";

export const translations = { en, pt } as const;

export type Locale = keyof typeof translations;
export type TranslationKey = keyof typeof en;
