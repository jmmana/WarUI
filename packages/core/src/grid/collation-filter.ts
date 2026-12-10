export interface CollationFilterOptions {
  readonly locale?: string;
  /** 'base' ignores case and accents, 'accent' ignores case only. */
  readonly sensitivity?: 'base' | 'accent' | 'case' | 'variant';
  readonly mode?: 'contains' | 'startsWith' | 'equals';
}

/** Builds a text matcher that follows locale collation rules instead of code points. */
export function createCollationMatcher(
  options: CollationFilterOptions = {},
): (
  value: string | number | boolean | bigint | null | undefined,
  query: string,
) => boolean {
  const collator = new Intl.Collator(options.locale, {
    sensitivity: options.sensitivity ?? 'base',
  });
  const mode = options.mode ?? 'contains';
  return (value, query) => {
    if (query === '') return true;
    if (value === null || value === undefined) return false;
    const text = String(value).normalize('NFC');
    const needle = query.normalize('NFC');
    if (mode === 'equals') return collator.compare(text, needle) === 0;
    const chars = Array.from(text);
    const width = Array.from(needle).length;
    const last = mode === 'startsWith' ? 0 : chars.length - width;
    for (let start = 0; start <= last; start++) {
      if (
        collator.compare(chars.slice(start, start + width).join(''), needle) ===
        0
      )
        return true;
    }
    return false;
  };
}
