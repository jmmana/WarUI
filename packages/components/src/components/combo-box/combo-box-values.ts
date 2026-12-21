export const STRATEGY = {
  contains: 'substring',
  startsWith: 'substring',
  wordStart: 'wordStart',
  fuzzy: 'fuzzy',
  none: 'substring',
} as const;

export const text = (value: unknown): string => String(value);

export const field = (item: unknown, name: string | undefined): unknown =>
  name && item && typeof item === 'object'
    ? (item as Record<string, unknown>)[name]
    : undefined;

export const fold = (text: string, caseSensitive: boolean, plain: boolean): string => {
  const base = plain ? text.normalize('NFD').replace(/\p{M}/gu, '') : text;
  return caseSensitive ? base : base.toLowerCase();
};

