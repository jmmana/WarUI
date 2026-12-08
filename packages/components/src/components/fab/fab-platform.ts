/** Locale, integration and reliability helpers of WarFab. */

export type WarFabClock = {
  setTimeout(run: () => void, ms: number): unknown;
  clearTimeout(handle: unknown): void;
};

export const fabSystemClock: WarFabClock = {
  setTimeout: (run, ms) => setTimeout(run, ms),
  clearTimeout: (handle) =>
    clearTimeout(handle as ReturnType<typeof setTimeout>),
};

/** Named configurations for screenshot and accessibility checks. */
export const FAB_REFERENCE_STATES: readonly {
  name: string;
  attributes: Readonly<Record<string, string>>;
}[] = [
  { name: 'resting', attributes: {} },
  { name: 'extended', attributes: { extended: '' } },
  { name: 'disabled', attributes: { disabled: '' } },
  { name: 'loading', attributes: { loading: '' } },
  { name: 'badge', attributes: { badge: '7' } },
  { name: 'progress', attributes: { progress: '40' } },
  { name: 'high-contrast', attributes: { theme: 'high-contrast' } },
  { name: 'right-to-left', attributes: { dir: 'rtl', extended: '' } },
];

const ACCENTS: Record<string, string> = {
  a: 'á',
  b: 'ƀ',
  c: 'ç',
  d: 'ð',
  e: 'é',
  g: 'ĝ',
  i: 'î',
  l: 'ļ',
  n: 'ñ',
  o: 'ö',
  r: 'ŕ',
  s: 'š',
  t: 'ţ',
  u: 'û',
  y: 'ý',
};

/** Accents and lengthens text so clipping and untranslated strings show up. */
export function fabPseudoLocalize(text: string): string {
  if (!text) return text;
  const body = text.replace(/[a-z]/g, (letter) => ACCENTS[letter] ?? letter);
  return `[${body}${'~'.repeat(Math.ceil(text.length * 0.35))}]`;
}

/** Maps the decimal digits of other numbering systems to ASCII. */
export function normalizeFabDigits(value: string): string {
  return value.replace(/\p{Nd}/gu, (digit) => {
    const code = digit.codePointAt(0)!;
    let zero = code;
    while (/\p{Nd}/u.test(String.fromCodePoint(zero - 1)) && code - zero < 9)
      zero--;
    return String((code - zero) % 10);
  });
}

const escape = (value: string) =>
  value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

/**
 * Server markup of a FAB: a usable native control until the element upgrades,
 * hidden afterwards. The output does not depend on the server locale or time.
 */
export function renderStaticWarFab(options: {
  label: string;
  icon?: string;
  href?: string;
  extended?: boolean;
}): string {
  const label = escape(options.label);
  const icon = escape(options.icon ?? '+');
  const text = `<span aria-hidden="true">${icon}</span>${options.extended ? ` ${label}` : ''}`;
  const safe =
    options.href !== undefined &&
    !/^\s*(javascript|data|vbscript):/i.test(options.href);
  const href = safe ? escape(options.href!) : undefined;
  const fallback = href
    ? `<a slot="fallback" href="${href}" aria-label="${label}">${text}</a>`
    : `<button slot="fallback" type="button" aria-label="${label}">${text}</button>`;
  return `<war-fab label="${label}" icon="${icon}"${options.extended ? ' extended' : ''}${href ? ` href="${href}"` : ''}>${fallback}</war-fab>`;
}
