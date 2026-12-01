/** The settings a custom normalizer receives next to the raw query. */
export interface QueryNormalizeMode {
  ignoreCase: boolean;
  ignoreDiacritics: boolean;
  collapseWhitespace: boolean;
  locale: string | undefined;
}

/** Replaces the built-in pipeline. Its return value is what the search source receives. */
export type QueryNormalizer = (raw: string, mode: QueryNormalizeMode) => string;

export interface QueryNormalizeOptions {
  normalizeQuery?: QueryNormalizer;
  /** Strip diacritics (NFKD, then remove combining marks). Default `false`. */
  ignoreDiacritics?: boolean;
  /** Default `true`. */
  ignoreCase?: boolean;
  /** Default `true`. */
  collapseWhitespace?: boolean;
  /** Locale for case folding, for example `tr` for dotted and dotless i. */
  locale?: string;
}

export function resolveQueryMode(
  options: QueryNormalizeOptions = {},
): QueryNormalizeMode {
  return {
    ignoreCase: options.ignoreCase !== false,
    ignoreDiacritics: options.ignoreDiacritics === true,
    collapseWhitespace: options.collapseWhitespace !== false,
    locale: options.locale,
  };
}

function lower(text: string, locale: string | undefined): string {
  try {
    return text.toLocaleLowerCase(locale);
  } catch {
    // An invalid locale tag throws a RangeError: fall back to locale-independent folding.
    return text.toLowerCase();
  }
}

/**
 * The built-in pipeline, exported so a custom normalizer can delegate to it.
 * Order: trim, collapse whitespace, fold case (locale-aware), then Unicode normalization
 * (NFKD plus mark removal when `ignoreDiacritics`, otherwise NFC). NFKD also expands
 * compatibility characters, so the `ﬁ` ligature becomes `fi` when diacritics are ignored.
 */
export function defaultQueryNormalizer(
  raw: string,
  mode: QueryNormalizeMode,
): string {
  let text = raw.trim();
  if (mode.collapseWhitespace) text = text.replace(/\s+/gu, ' ');
  if (mode.ignoreCase) text = lower(text, mode.locale);
  return mode.ignoreDiacritics
    ? text.normalize('NFKD').replace(/\p{M}+/gu, '')
    : text.normalize('NFC');
}

/**
 * Normalizes the raw query for searching. It returns a new string; the text shown in the input
 * is never changed. A whitespace-only query is empty and the custom normalizer is not called.
 */
export function normalizeQuery(
  raw: string,
  options: QueryNormalizeOptions = {},
): string {
  if (raw.trim() === '') return '';
  const mode = resolveQueryMode(options);
  return (options.normalizeQuery ?? defaultQueryNormalizer)(raw, mode);
}