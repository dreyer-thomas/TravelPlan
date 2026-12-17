import { INTL_LOCALES, type Language } from "@/i18n";

/** When a copy was made, in the device's time zone: date and time, no seconds. */
export const formatCopyDate = (iso: string, language: Language): string =>
  new Intl.DateTimeFormat(INTL_LOCALES[language], { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));
