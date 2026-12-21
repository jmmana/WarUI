/** Pure text helpers used by WarTextBox: masks, filters, counting. */

export type CountMode =
  | 'character'
  | 'grapheme'
  | 'codepoint'
  | 'utf16'
  | 'word'
  | 'byte';

const tokens: Record<string, RegExp> = {
  '9': /\p{Nd}/u,
  a: /\p{L}/u,
  '*': /[\p{L}\p{Nd}]/u,
};

interface MaskSlot {
  literal?: string;
  token?: RegExp;
  /** Number of the `[...]` segment this slot belongs to. */
  optional?: number;
}

/** Extra mask tokens: one character mapped to the characters it accepts. */
export type WarTextBoxMaskTokens = Readonly<Record<string, RegExp>>;

const cache = new Map<string, MaskSlot[]>();

function slots(mask: string, extra?: WarTextBoxMaskTokens): MaskSlot[] {
  const cached = extra ? undefined : cache.get(mask);
  if (cached) return cached;
  const all = { ...tokens, ...extra };
  const result: MaskSlot[] = [];
  let segment = 0;
  let open: number | undefined;
  for (let i = 0; i < mask.length; i++) {
    const char = mask[i] as string;
    if (char === '[') open = ++segment;
    else if (char === ']') open = undefined;
    else if (char === '\\' && i + 1 < mask.length)
      result.push({ literal: mask[++i], optional: open });
    else if (all[char]) result.push({ token: all[char], optional: open });
    else result.push({ literal: char, optional: open });
  }
  if (!extra) cache.set(mask, result);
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

/** Finds the slot a character lands in: gathers the literals before it and skips optional segments it does not fit. */
function findTargetSlot(
  layout: MaskSlot[],
  from: number,
  char: string,
): { target: number; literals: string; slot: MaskSlot | undefined } {
  let target = from;
  let literals = '';
  while (target < layout.length && layout[target]?.literal !== undefined) {
    literals += layout[target]?.literal;
    target++;
  }
  let slot = layout[target];
  // An optional segment that does not accept the character is skipped.
  while (slot?.optional && slot.token && !slot.token.test(char)) {
    const skip: number = slot.optional;
    let after = target;
    while (layout[after]?.optional === skip) after++;
    literals = '';
    while (layout[after] && layout[after]?.literal !== undefined)
      literals += layout[after++]?.literal;
    target = after;
    slot = layout[target];
  }
  return { target, literals, slot };
}

/** Applies `mask` to `text`; literals typed by the user are skipped, never doubled. */
export function applyMask(
  text: string,
  mask: string,
  options: { caretRaw?: number; tokens?: WarTextBoxMaskTokens } = {},
): MaskResult {
  const layout = slots(mask, options.tokens);
  let next = 0;
  let display = '';
  let raw = '';
  let rejected = 0;
  let caret = options.caretRaw === 0 ? 0 : -1;
  // Literal characters of the current gap already present in the text.
  let seen = 0;
  for (const char of text) {
    const { target, literals, slot } = findTargetSlot(layout, next, char);
    if (!slot?.token) {
      rejected++;
      continue;
    }
    if (literals && char === literals[seen]) {
      seen++;
      continue;
    }
    if (!slot.token.test(char)) {
      rejected++;
      continue;
    }
    display += literals + char;
    raw += char;
    seen = 0;
    next = target + 1;
    if (options.caretRaw === Array.from(raw).length) caret = display.length;
  }
  return {
    display,
    raw,
    complete: !layout.slice(next).some((slot) => slot.token && !slot.optional),
    rejected,
    caret: caret < 0 ? display.length : caret,
  };
}

/** Pattern shown for the characters not typed yet, for example `__/__`. */
export function maskPlaceholder(
  mask: string,
  filled: number,
  fill = '_',
  extra?: WarTextBoxMaskTokens,
): string {
  let count = 0;
  let out = '';
  for (const slot of slots(mask, extra)) {
    if (slot.optional) continue;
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
  if (mode === 'utf16') return text.length;
  if (mode === 'codepoint') return Array.from(text).length;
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
