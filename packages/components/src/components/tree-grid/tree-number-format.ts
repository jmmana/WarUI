// ----------------------------------------------------------------- numbers

/** Number display options of a column; `locale` overrides the grid locale. */
export interface TreeNumberFormat extends Intl.NumberFormatOptions {
  locale?: string;
}


const nfCache = new Map<string, Intl.NumberFormat>();

function numberFormatter(
  locale: string,
  options: Intl.NumberFormatOptions,
): Intl.NumberFormat {
  const key = `${locale}|${JSON.stringify(options)}`;
  let f = nfCache.get(key);
  if (!f) {
    try {
      f = new Intl.NumberFormat(locale, options);
    } catch {
      f = new Intl.NumberFormat('en', options);
    }
    nfCache.set(key, f);
    if (nfCache.size > 200) nfCache.delete(nfCache.keys().next().value!);
  }
  return f;
}


/** Formats a number through Intl.NumberFormat; NaN, null and undefined are empty. */
export function treeFormatNumber(
  value: unknown,
  locale: string,
  options: TreeNumberFormat = {},
): string {
  if (value === null || value === undefined || value === '') return '';
  const n = typeof value === 'number' ? value : Number(value);
  if (Number.isNaN(n)) return '';
  const { locale: own, ...rest } = options;
  return numberFormatter(own ?? locale, rest).format(n);
}


/** Maps any Unicode decimal digit to its ASCII counterpart. */
export function asciiDigits(text: string): string {
  return text.replace(/\p{Nd}/gu, (d) => {
    const cp = d.codePointAt(0)!;
    let zero = cp;
    while (/\p{Nd}/u.test(String.fromCodePoint(zero - 1))) zero--;
    return String((cp - zero) % 10);
  });
}


/**
 * Parses a localized number. Returns undefined when the text is empty or
 * ambiguous, for example a group separator not followed by a full group.
 */
export function treeParseNumber(
  text: string,
  locale: string,
): number | null | undefined {
  const raw = asciiDigits(text).trim();
  if (raw === '') return null;
  const parts = numberFormatter(locale, {}).formatToParts(12345.6);
  const group = parts.find((p) => p.type === 'group')?.value ?? ',';
  const decimal = parts.find((p) => p.type === 'decimal')?.value ?? '.';
  const norm = (c: string) => c.replace(/[\s   ']/g, ' ');
  const g = norm(group);
  let t = raw
    .replace(/[−֊‒-―]/g, '-')
    .replace(/[‎‏؜]/g, '')
    .replace(/[^\d,.\s   '٫٬-]/g, '');
  t = norm(t.replace(/٫/g, decimal).replace(/٬/g, group));
  let negative = false;
  if (t.startsWith('-')) {
    negative = true;
    t = t.slice(1);
  } else if (/^\(.*\)$/.test(raw)) negative = true;
  if (t.includes('-')) return undefined;
  const at = t.split(decimal);
  if (at.length > 2) return undefined;
  const [whole = '', fraction = ''] = at;
  if (fraction !== '' && !/^\d+$/.test(fraction)) return undefined;
  let digits = whole;
  const hasGroup = g === ' ' ? whole.includes(' ') : whole.includes(g);
  if (hasGroup) {
    const groups = whole.split(g === ' ' ? ' ' : g);
    const first = groups[0]!;
    if (!/^\d{1,3}$/.test(first)) return undefined;
    if (!groups.slice(1).every((x) => /^\d{2,3}$/.test(x))) return undefined;
    digits = groups.join('');
  } else if (!/^\d*$/.test(whole)) return undefined;
  if (digits === '' && fraction === '') return undefined;
  const n = Number(`${digits || '0'}${fraction ? `.${fraction}` : ''}`);
  if (!Number.isFinite(n)) return undefined;
  return negative ? -n : n;
}
