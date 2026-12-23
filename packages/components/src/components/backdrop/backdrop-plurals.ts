export const ZEROS = [
  0x30, 0x660, 0x6f0, 0x7c0, 0x966, 0x9e6, 0xa66, 0xae6, 0xb66, 0xbe6, 0xc66,
  0xce6, 0xd66, 0xe50, 0xed0, 0xf20, 0x1040, 0x17e0, 0x1810, 0xff10,
];

/** Turns digits of any common numbering system into ASCII digits, for inputs with mixed digits. */
export function formatDigits(text: string): string {
  return [...text]
    .map((ch) => {
      const cp = ch.codePointAt(0)!;
      const zero = ZEROS.find((z) => cp >= z && cp <= z + 9);
      return zero === undefined ? ch : String(cp - zero);
    })
    .join('');
}

/** Wraps text in Unicode isolates so mixed-direction text never reorders its neighbours. */
export function formatBidi(text: string): string {
  return `⁨${text}⁩`;
}

/** Replaces `{name}` placeholders; unknown names stay as written. */
export function formatTemplate(
  template: string,
  values: Record<string, string | number> = {},
): string {
  return template.replace(/\{(\w+)\}/g, (all, name: string) =>
    name in values ? String(values[name]) : all,
  );
}

export const ICU_PLURAL =
  /\{(\w+),\s*plural,((?:\s*(?:=\d+|zero|one|two|few|many|other)\s*\{[^{}]*\})+)\s*\}/g;

export const ICU_BRANCH = /(=\d+|zero|one|two|few|many|other)\s*\{([^{}]*)\}/g;

/** Resolves `{count, plural, one {# item} other {# items}}` with the locale's plural rules. */
export function formatIcuPlural(
  template: string,
  values: Record<string, string | number>,
  locale: string,
  numberFormat?: (n: number) => string,
): string {
  const resolved = template.replace(
    ICU_PLURAL,
    (_all, name: string, body: string) => {
      const n = Number(values[name]);
      const branches = new Map<string, string>();
      for (const m of body.matchAll(ICU_BRANCH)) branches.set(m[1]!, m[2]!);
      let category = 'other';
      try {
        category = new Intl.PluralRules(locale).select(n);
      } catch {
        /* use other */
      }
      const text =
        branches.get(`=${n}`) ??
        branches.get(category) ??
        branches.get('other') ??
        '';
      return text.replace(/#/g, numberFormat ? numberFormat(n) : String(n));
    },
  );
  return formatTemplate(resolved, values);
}

/** Problems in a plural template: unbalanced braces, a missing `other` branch or an unsupported selector. */
export function resolveIcuPlural(template: string): string[] {
  const problems: string[] = [];
  let depth = 0;
  for (const ch of template) {
    if (ch === '{') depth++;
    if (ch === '}') depth--;
    if (depth < 0) break;
  }
  if (depth !== 0) {
    problems.push('unbalanced braces');
    return problems;
  }
  const head = /\{(\w+),\s*(\w+),/g;
  for (const m of template.matchAll(head)) {
    const name = m[1]!;
    if (m[2] !== 'plural') {
      problems.push('only plural selectors are supported');
      continue;
    }
    let i = (m.index ?? 0) + m[0].length;
    let level = 1;
    const start = i;
    while (i < template.length && level > 0) {
      if (template[i] === '{') level++;
      if (template[i] === '}') level--;
      i++;
    }
    const body = template.slice(start, i - 1);
    if (!/(^|\s)other\s*\{/.test(body))
      problems.push(`"${name}" has no other branch`);
  }
  return problems;
}

export const PSEUDO = 'ȧƀƈḓḗƒɠħīĵķŀḿƞǿƥɋřşŧŭṽẇẋẏẑ';

/** Lengthened, accented text in brackets, to find clipping and hard-coded copy. */
export function formatBackdropPseudoLocale(text: string): string {
  if (!text) return text;
  const mapped = [...text]
    .map((ch) => {
      const i = ch.toLowerCase().charCodeAt(0) - 97;
      return ch >= 'a' && ch <= 'z'
        ? PSEUDO[i]!
        : ch >= 'A' && ch <= 'Z'
          ? PSEUDO[i]!.toUpperCase()
          : ch;
    })
    .join('');
  return `[${mapped} ${'!'.repeat(Math.max(1, Math.ceil(text.length * 0.3)))}]`;
}
