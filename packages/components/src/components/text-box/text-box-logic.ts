/** Pure text helpers used by WarTextBox: masks, filters, counting. */

export type CountMode = 'character' | 'word' | 'byte';

const tokens: Record<string, RegExp> = {
  '9': /\p{Nd}/u,
  a: /\p{L}/u,
  '*': /[\p{L}\p{Nd}]/u,
};

interface MaskSlot {
  literal?: string;
  token?: RegExp;
}

function slots(mask: string): MaskSlot[] {
  const result: MaskSlot[] = [];
  for (let i = 0; i < mask.length; i++) {
    const char = mask[i] as string;
    if (char === '\\' && i + 1 < mask.length) {
      result.push({ literal: mask[++i] });
    } else if (tokens[char]) result.push({ token: tokens[char] });
    else result.push({ literal: char });
  }
  return result;
}

export interface MaskResult {
  /** Text shown in the input. */
  display: string;
  /** Only the characters typed into token slots. */
  raw: string;
  /** Every token slot is filled. */
  complete: boolean;
  /** Characters of the input that no slot accepted. */
  rejected: number;
  /** Position in `display` after the first `caretRaw` accepted characters. */
  caret: number;
}

/** Applies `mask` to `text`; literals typed by the user are skipped, never doubled. */
export function applyMask(
  text: string,
  mask: string,
  options: { caretRaw?: number } = {},
): MaskResult {
  const layout = slots(mask);
  let next = 0;
  let display = '';
  let raw = '';
  let rejected = 0;
  let caret = options.caretRaw === 0 ? 0 : -1;
  for (const char of text) {
    let target = next;
    let literals = '';
    while (target < layout.length && layout[target]?.literal !== undefined) {
      literals += layout[target]?.literal;
      target++;
    }
    const slot = layout[target];
    if (!slot?.token) {
      rejected++;
      continue;
    }
    if (literals && char === literals[0]) continue;
    if (!slot.token.test(char)) {
      rejected++;
      continue;
    }
    display += literals + char;
    raw += char;
    next = target + 1;
    if (options.caretRaw === Array.from(raw).length) caret = display.length;
  }
  const filled = layout.filter((slot) => slot.token).length;
  return {
    display,
    raw,
    complete: Array.from(raw).length === filled,
    rejected,
    caret: caret < 0 ? display.length : caret,
  };
}

/** Pattern shown for the characters not typed yet, for example `__/__`. */
export function maskPlaceholder(
  mask: string,
  filled: number,
  fill = '_',
): string {
  let count = 0;
  let out = '';
  for (const slot of slots(mask)) {
    if (slot.token) count++;
    if (count <= filled && slot.token) continue;
    out += slot.token ? fill : (slot.literal ?? '');
  }
  return out;
}

/** Keeps only the characters that match `allowed` (a regular expression source). */
export function filterCharacters(text: string, allowed: string): string {
  let pattern: RegExp;
  try {
    pattern = new RegExp(`^(?:${allowed})$`, 'u');
  } catch {
    return text;
  }
  return Array.from(text)
    .filter((char) => pattern.test(char))
    .join('');
}

export function transformCase(
  text: string,
  mode: 'none' | 'upper' | 'lower',
): string {
  if (mode === 'upper') return text.toLocaleUpperCase();
  return mode === 'lower' ? text.toLocaleLowerCase() : text;
}

export function count(text: string, mode: CountMode): number {
  if (mode === 'word')
    return Array.from(
      new Intl.Segmenter(undefined, { granularity: 'word' }).segment(text),
    ).filter((part) => part.isWordLike).length;
  if (mode === 'byte') return new TextEncoder().encode(text).length;
  return Array.from(new Intl.Segmenter().segment(text)).length;
}

/** Normalises every line ending to LF. */
export function normaliseLineEndings(text: string): string {
  return text.replace(/\r\n?/g, '\n');
}

export type CounterFormat = 'used' | 'remaining';

export function counterText(
  used: number,
  max: number | undefined,
  format: CounterFormat,
): string {
  if (max === undefined) return String(used);
  return format === 'remaining' ? String(max - used) : `${used} / ${max}`;
}

/** Returns the severity of the counter near the limit. */
export function counterState(
  used: number,
  max: number | undefined,
): 'ok' | 'warning' | 'over' {
  if (max === undefined) return 'ok';
  if (used > max) return 'over';
  return used >= max * 0.9 ? 'warning' : 'ok';
}
