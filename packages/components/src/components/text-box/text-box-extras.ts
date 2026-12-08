/** Adornment, mask-type and counting helpers of WarTextBox. */

export interface WarTextBoxAction {
  name: string;
  label: string;
  glyph: string;
  /** Lower numbers come first, in the layout and in the Tab order. */
  order?: number;
  when?: 'always' | 'filled' | 'empty' | 'focused';
}

export interface WarTextBoxActionDetail {
  name: string;
  value: string;
}

export interface WarTextBoxLengthDetail {
  length: number;
  remaining: number | undefined;
  max: number | undefined;
}

export type WarTextBoxMaskType = '' | 'date' | 'iban' | 'number';

export function visibleActions(
  actions: readonly WarTextBoxAction[],
  filled: boolean,
  focused: boolean,
): WarTextBoxAction[] {
  return actions
    .filter(
      ({ when }) =>
        !when ||
        when === 'always' ||
        (when === 'filled' && filled) ||
        (when === 'empty' && !filled) ||
        (when === 'focused' && focused),
    )
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

/** Turns native digits (Arabic-Indic, Devanagari, full width…) into 0-9. */
export function westernDigits(text: string): string {
  return text.replace(/\p{Nd}/gu, (digit) => {
    const code = digit.codePointAt(0) as number;
    let zero = code;
    while (/\p{Nd}/u.test(String.fromCodePoint(zero - 1))) zero--;
    return String((code - zero) % 10);
  });
}

/** One line, no control characters, no surrounding space. */
export function cleanPaste(text: string, multiline: boolean): string {
  const clean = text
    .replace(/\r\n?/g, '\n')
    // Control and invisible format characters, except tab and line feed.
    .replace(/[^\P{C}\t\n‍]/gu, '');
  return multiline ? clean : clean.replace(/\s*[\n\t]\s*/g, ' ').trim();
}

export function dateOrder(locale: string): { mask: string; order: string[] } {
  const parts = new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    calendar: 'gregory',
    numberingSystem: 'latn',
  }).formatToParts(new Date(2000, 10, 22));
  const order: string[] = [];
  let mask = '';
  for (const part of parts) {
    if (part.type === 'literal') mask += part.value.replace(/‏/g, '');
    else {
      order.push(part.type);
      mask += part.type === 'year' ? '9999' : '99';
    }
  }
  return { mask, order };
}

/** ISO date of a complete masked date, or '' when the day does not exist. */
export function isoDate(text: string, locale: string): string {
  const numbers = text.match(/\d+/g) ?? [];
  const { order } = dateOrder(locale);
  const value = (type: string) => numbers[order.indexOf(type)] ?? '';
  const [year, month, day] = [value('year'), value('month'), value('day')];
  if (year.length !== 4 || !month || !day) return '';
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  const iso = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  return date.toISOString().startsWith(iso) ? iso : '';
}

const ibanLengths: Record<string, number> = {
  AT: 20,
  BE: 16,
  BR: 29,
  CH: 21,
  DE: 22,
  DK: 18,
  ES: 24,
  FI: 18,
  FR: 27,
  GB: 22,
  IE: 22,
  IT: 27,
  NL: 18,
  NO: 15,
  PL: 28,
  PT: 25,
  SE: 24,
};

export function formatIban(text: string): string {
  const raw = text.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const max = ibanLengths[raw.slice(0, 2)] ?? 34;
  return (raw.slice(0, max).match(/.{1,4}/g) ?? []).join(' ');
}

/** Country length and ISO 7064 mod 97 checksum. */
export function validIban(text: string): boolean {
  const raw = text.replace(/\s/g, '').toUpperCase();
  const length = ibanLengths[raw.slice(0, 2)];
  if (length ? raw.length !== length : raw.length < 15) return false;
  let rest = 0;
  for (const char of raw.slice(4) + raw.slice(0, 4))
    for (const digit of String(parseInt(char, 36)))
      rest = (rest * 10 + Number(digit)) % 97;
  return rest === 1;
}

function separators(locale: string): { group: string; decimal: string } {
  const parts = new Intl.NumberFormat(locale, {
    useGrouping: true,
  }).formatToParts(11111.5);
  return {
    group: parts.find((part) => part.type === 'group')?.value ?? '',
    decimal: parts.find((part) => part.type === 'decimal')?.value ?? '.',
  };
}

/** Keeps only what can be part of a number in `locale`. */
export function filterNumber(text: string, locale: string): string {
  const { decimal } = separators(locale);
  let seen = false;
  return Array.from(westernDigits(text))
    .filter((char, index) => {
      if (/\d/.test(char)) return true;
      if (char === '-') return index === 0;
      if (char !== decimal || seen) return false;
      return (seen = true);
    })
    .join('');
}

/** Canonical form (`-1234.5`) of a number written in `locale`. */
export function parseNumber(text: string, locale: string): string {
  const { group, decimal } = separators(locale);
  const plain = group ? text.split(group).join('') : text;
  return filterNumber(plain, locale).replace(decimal, '.');
}

export function formatNumber(canonical: string, locale: string): string {
  const number = Number(canonical);
  return canonical && Number.isFinite(number)
    ? new Intl.NumberFormat(locale, {
        maximumFractionDigits: 20,
        useGrouping: true,
      }).format(number)
    : canonical;
}

/** First mask with room for what was typed, so the layout follows the input. */
export function pickMask(text: string, masks: readonly string[]): string {
  const typed = (text.match(/[\p{L}\p{Nd}]/gu) ?? []).length;
  const room = (mask: string) => (mask.match(/[9a*]/g) ?? []).length;
  return masks.find((mask) => room(mask) >= typed) ?? masks.at(-1) ?? '';
}

/** Problems an automated check can find on a rendered field. */
export function auditTextBox(field: HTMLElement): string[] {
  const root = field.shadowRoot;
  const input = root?.querySelector('input, textarea');
  if (!root || !input) return ['the field is not rendered.'];
  const issues: string[] = [];
  const labelled =
    input.getAttribute('aria-label') ||
    root.querySelector('label')?.textContent?.trim();
  if (!labelled)
    issues.push(
      input.getAttribute('placeholder')
        ? 'only a placeholder names the field.'
        : 'the field has no accessible name.',
    );
  for (const button of root.querySelectorAll('button'))
    if (!button.getAttribute('aria-label'))
      issues.push('an action button has no accessible name.');
  for (const id of (input.getAttribute('aria-describedby') ?? '').split(' '))
    if (id && !root.getElementById(id))
      issues.push(`aria-describedby points to a missing "${id}".`);
  return issues;
}
