import { INTL_LOCALES, type Language } from "@/i18n";

/** Story 17.2. Megabytes with one decimal. Anything above nothing is at least 0.1 MB. */
export const formatFileSize = (bytes: number, language: Language): string =>
  new Intl.NumberFormat(INTL_LOCALES[language], {
    style: "unit",
    unit: "megabyte",
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(bytes > 0 ? Math.max(bytes / 1_000_000, 0.1) : 0);
