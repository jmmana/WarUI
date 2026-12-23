import type { TreeFormatOptions } from './tree-a11y-types.js';

const escapeMarkup = (s: string): string =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ]!,
  );

interface FormatContext {
  vars: Record<string, string | number>;
  locale: string;
  options: TreeFormatOptions;
  show: (value: string | number) => string;
}

/** Number formatter for the locale, falling back to English when invalid. */
function numberFormatFor(locale: string): Intl.NumberFormat {
  try {
    return new Intl.NumberFormat(locale);
  } catch {
    return new Intl.NumberFormat('en');
  }
}

/** Reads the `form {text}` entries of a plural body with nested braces. */
function parsePluralForms(text: string): Map<string, string> {
  const forms = new Map<string, string>();
  const re = /(\w+|=\d+)\s*\{/g;
  let f: RegExpExecArray | null;
  while ((f = re.exec(text))) {
    let d = 1;
    let k = re.lastIndex;
    while (k < text.length && d) {
      if (text[k] === '{') d++;
      else if (text[k] === '}') d--;
      k++;
    }
    forms.set(f[1]!, text.slice(re.lastIndex, k - 1));
    re.lastIndex = k;
  }
  return forms;
}

/** Plural category of a number for the locale, 'other' when unavailable. */
function pluralCategory(
  n: number,
  locale: string,
  options: TreeFormatOptions,
): string {
  try {
    return options.plural
      ? options.plural(n, locale)
      : new Intl.PluralRules(locale).select(n);
  } catch {
    return 'other';
  }
}

/** Formats a plural placeholder body into its chosen, recursively formatted form. */
function formatPlural(name: string, text: string, ctx: FormatContext): string {
  const n = Number(ctx.vars[name] ?? 0);
  const forms = parsePluralForms(text);
  const cat = pluralCategory(n, ctx.locale, ctx.options);
  const pick =
    forms.get(`=${n}`) ??
    (n === 0 ? forms.get('zero') : undefined) ??
    forms.get(cat) ??
    forms.get('other') ??
    '';
  return formatTemplate(
    pick.replace(/#/g, () => '\u0000'.concat(String(n))),
    ctx,
  );
}

/** Formats the inside of one `{...}` placeholder. */
function formatPlaceholder(body: string, ctx: FormatContext): string {
  const m = /^\s*(\w+)\s*(?:,\s*plural\s*,([\s\S]*))?$/.exec(body);
  if (!m) return body;
  if (m[2] !== undefined) return formatPlural(m[1]!, m[2], ctx);
  const v = ctx.vars[m[1]!];
  if (v === undefined) ctx.options.warn?.(`unknown placeholder "${m[1]}"`);
  return v === undefined ? '' : ctx.show(v);
}

/** Formats a template string, replacing each top-level brace group. */
function formatTemplate(s: string, ctx: FormatContext): string {
  let out = '';
  for (let i = 0; i < s.length; i++) {
    if (s[i] !== '{') {
      out += s[i];
      continue;
    }
    let depth = 1;
    let j = i + 1;
    while (j < s.length && depth) {
      if (s[j] === '{') depth++;
      else if (s[j] === '}') depth--;
      j++;
    }
    out += formatPlaceholder(s.slice(i + 1, j - 1), ctx);
    i = j - 1;
  }
  return out;
}

/** ICU-style formatting: {name}, and {n, plural, one {# x} other {# xs}}. */
export function treeFormat(
  template: string,
  vars: Record<string, string | number>,
  locale = 'en',
  options: TreeFormatOptions = {},
): string {
  const nf = numberFormatFor(locale);
  const show = (v: string | number): string => {
    const t = typeof v === 'number' ? nf.format(v) : v;
    return options.escape ? escapeMarkup(t) : t;
  };
  const ctx: FormatContext = { vars, locale, options, show };
  return formatTemplate(template, ctx).replace(
    /\u0000(-?[\d.]+)/g,
    (_, d: string) => show(Number(d)),
  );
}

/** Relative luminance contrast of two sRGB triples (0-255). */
export function treeContrastRatio(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
): number {
  const lum = (c: readonly number[]) => {
    const [r, g, bl] = c.map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    }) as [number, number, number];
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}
