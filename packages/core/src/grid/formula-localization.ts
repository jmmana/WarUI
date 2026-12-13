export interface WarGridLanguagePack {
  readonly separator: string;
  readonly names: Record<string, string>;
}

const packs = new Map<string, WarGridLanguagePack>([
  ['en', { separator: ',', names: {} }],
]);

/** Registers a language pack (function names and argument separator). */
export function registerFormulaLanguage(
  code: string,
  pack: WarGridLanguagePack,
): void {
  packs.set(code, pack);
}

/** Canonical formula to localized text; missing translations fall back to the canonical name. */
export function formulaToLocalized(text: string, locale: string): string {
  const pack = packs.get(locale) ?? packs.get('en')!;
  return text
    .replace(
      /([A-Z][A-Z0-9.]*)\(/g,
      (_m, n: string) => `${pack.names[n] ?? n}(`,
    )
    .replace(/,/g, pack.separator);
}

/** Localized formula text back to canonical. */
export function formulaToCanonical(text: string, locale: string): string {
  const pack = packs.get(locale) ?? packs.get('en')!;
  const rev = Object.fromEntries(
    Object.entries(pack.names).map(([k, v]) => [v, k]),
  );
  return text
    .split(pack.separator)
    .join(',')
    .replace(/([A-Z][A-Z0-9.]*)\(/g, (_m, n: string) => `${rev[n] ?? n}(`);
}
