/** Pure rules of WarPinInput: character filtering, case handling and grouping. */
export const PIN_TYPES = ['numeric', 'alphanumeric', 'custom'] as const;
export const PIN_CASES = ['preserve', 'upper', 'lower'] as const;
export const PIN_VARIANTS = ['boxes', 'single'] as const;
export const PIN_BACKSPACE = ['back', 'stay'] as const;
export const PIN_AUTOCOMPLETE = ['one-time-code', 'off'] as const;

export type WarPinType = (typeof PIN_TYPES)[number];
export type WarPinCase = (typeof PIN_CASES)[number];

export interface PinRules {
  type: WarPinType;
  charset: string;
  letterCase: WarPinCase;
  exclude: string;
}

/** Lower-level text is normalised (NFKC folds full-width digits from IMEs) and re-cased. */
export function normalizeText(text: string, letterCase: WarPinCase): string {
  const normal = text.normalize('NFKC');
  if (letterCase === 'upper') return normal.toUpperCase();
  if (letterCase === 'lower') return normal.toLowerCase();
  return normal;
}

export function isAllowed(char: string, rules: PinRules): boolean {
  if (Array.from(rules.exclude).includes(char)) return false;
  if (rules.type === 'numeric') return /^[0-9]$/.test(char);
  if (rules.type === 'custom' && rules.charset) {
    return Array.from(normalizeText(rules.charset, rules.letterCase)).includes(
      char,
    );
  }
  return /^[A-Za-z0-9]$/.test(char);
}

export interface PinFilterResult {
  /** Accepted characters, in order. */
  chars: string[];
  /** True when at least one non-space character was refused. */
  rejected: boolean;
}

/** Filters raw text; whitespace is always dropped, other refused characters are reported. */
export function filterText(text: string, rules: PinRules): PinFilterResult {
  const chars: string[] = [];
  let rejected = false;
  for (const char of Array.from(normalizeText(text, rules.letterCase))) {
    if (/\s/u.test(char)) continue;
    if (isAllowed(char, rules)) chars.push(char);
    else rejected = true;
  }
  return { chars, rejected };
}

/** Parses `3-3` or `2,4`; returns undefined unless the sizes add up to `length`. */
export function parseGroups(
  groups: string | undefined,
  length: number,
): number[] | undefined {
  if (!groups) return undefined;
  const sizes = groups
    .split(/[\s,-]+/)
    .filter(Boolean)
    .map(Number);
  const valid =
    sizes.length > 0 &&
    sizes.every((size) => Number.isInteger(size) && size > 0);
  return valid && sizes.reduce((sum, size) => sum + size, 0) === length
    ? sizes
    : undefined;
}

/** Replaces (overwrite) or inserts and shifts (insert) `chars` at `index`; the result never exceeds `length`. */
export function placeChars(
  current: readonly string[],
  index: number,
  chars: readonly string[],
  overwrite: boolean,
  length: number,
): string[] {
  const at = Math.min(index, current.length);
  const rest = current.slice(overwrite ? at + chars.length : at);
  return [...current.slice(0, at), ...chars, ...rest].slice(0, length);
}
