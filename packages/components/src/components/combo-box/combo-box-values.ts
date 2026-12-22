export const STRATEGY = {
  contains: 'substring',
  startsWith: 'substring',
  wordStart: 'wordStart',
  fuzzy: 'fuzzy',
  none: 'substring',
} as const;

/** Turns any value into its text. */
export const formatText = (value: unknown): string => String(value);

/** Reads a named field of an object item. */
export const getFieldValue = (item: unknown, name: string | undefined): unknown =>
  name && item && typeof item === 'object'
    ? (item as Record<string, unknown>)[name]
    : undefined;

/** Prepares a text for matching: case and diacritic folding. */
export const formatFoldedText = (text: string, caseSensitive: boolean, plain: boolean): string => {
  const base = plain ? text.normalize('NFD').replace(/\p{M}/gu, '') : text;
  return caseSensitive ? base : base.toLowerCase();
};

