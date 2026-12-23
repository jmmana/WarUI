// Attribute converters shared by components and the base element.

/** Lit attribute converter for boolean properties that default to `true`. */
export const defaultTrueConverter = {
  fromAttribute: (value: string | null): boolean =>
    value === null ? true : value.trim().toLowerCase() !== 'false',
  toAttribute: (value: boolean): string | null => (value ? null : 'false'),
};

/** Lit attribute converter for optional booleans: no attribute is `undefined`, `"false"` is false. */
export const optionalBooleanConverter = {
  fromAttribute: (value: string | null): boolean | undefined =>
    value === null ? undefined : value !== 'false',
};

/** Parses a JSON object or array attribute; anything else is `undefined`. */
export function parseJsonAttribute(raw: string | null): unknown {
  const trimmed = raw?.trim();
  if (!trimmed || !/^[[{]/.test(trimmed)) return undefined;
  try {
    return JSON.parse(trimmed) as unknown;
  } catch {
    return undefined;
  }
}

/** Lit attribute converter for a keyword or a JSON object/array; only strings reflect. */
export const jsonOrStringConverter = {
  fromAttribute: (value: string | null): unknown =>
    value === null ? undefined : (parseJsonAttribute(value) ?? value),
  toAttribute: (value: unknown): string | null =>
    typeof value === 'string' ? value : null,
};

/**
 * Lit attribute converter for a boolean that also takes keywords or JSON:
 * `""`/`"true"` is true, `"false"` false, a listed keyword stays itself, JSON
 * is parsed and anything else is `fallback` (the raw text when omitted).
 */
export function createBooleanOrJsonConverter(
  keywords: readonly string[] = [],
  fallback?: unknown,
) {
  return {
    fromAttribute: (value: string | null): unknown =>
      value === null
        ? undefined
        : value === 'false'
          ? false
          : value === '' || value === 'true'
            ? true
            : keywords.includes(value)
              ? value
              : (parseJsonAttribute(value) ??
                (fallback === undefined ? value : fallback)),
    toAttribute: (value: unknown): string | null =>
      value === true
        ? ''
        : keywords.includes(value as string)
          ? (value as string)
          : null,
  };
}
