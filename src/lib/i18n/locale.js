export const LOCALES = ["ar", "en"];
export const DEFAULT_LOCALE = "ar";
export const LOCALE_COOKIE = "locale";
export const dirFor = (locale) => (locale === "ar" ? "rtl" : "ltr");
export const isLocale = (v) => LOCALES.includes(v);
