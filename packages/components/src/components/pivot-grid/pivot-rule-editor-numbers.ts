/** Parses a number typed in a locale, e.g. `1.234,5` in de-DE. */
export function parseLocaleNumber(
  text: string,
  locale?: string,
): number | undefined {
  const parts = new Intl.NumberFormat(locale).formatToParts(12345.6);
  const group = parts.find((p) => p.type === 'group')?.value ?? ',';
  const decimal = parts.find((p) => p.type === 'decimal')?.value ?? '.';
  const clean = text
    .trim()
    .split(group)
    .join('')
    .split(decimal)
    .join('.')
    .replace(/\s/g, '');
  if (clean === '' || !/^[+-]?(\d+\.?\d*|\.\d+)$/.test(clean)) return undefined;
  return Number(clean);
}


export function formatLocaleNumber(
  v: number | undefined,
  locale?: string,
): string {
  return v === undefined
    ? ''
    : new Intl.NumberFormat(locale, { maximumFractionDigits: 10 }).format(v);
}
