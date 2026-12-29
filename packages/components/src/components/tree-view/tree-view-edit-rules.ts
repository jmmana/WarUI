/** Normalizing and checking a name; no state and no DOM. */
import { graphemes } from '../text-box/text-box-constants.js';
import type {
  WarTreeEditErrorCode,
  WarTreeEditRules,
  WarTreeNormalizeStep,
} from './tree-view-edit-types.js';

const BIDI_CONTROLS = /[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/;

/** Applies the normalization steps, in the order given. */
export function normalizeName(
  value: string,
  steps: readonly WarTreeNormalizeStep[],
): string {
  return steps.reduce((text, step) => {
    if (step === 'trim') return text.trim();
    if (step === 'collapse-spaces') return text.replace(/\s+/g, ' ');
    return text.normalize('NFC');
  }, value);
}

/** The length a person would count. */
export const getNameLength = (value: string): number => graphemes(value).length;

/** The first broken rule, in this order: required, lengths, characters, pattern. */
export function getRuleIssue(
  value: string,
  rules: WarTreeEditRules,
):
  | { code: WarTreeEditErrorCode; detail: Record<string, string | number> }
  | undefined {
  const { minLength, maxLength, forbiddenChars, pattern } = rules;
  const length = getNameLength(value);
  if (rules.required && !value) return { code: 'required', detail: {} };
  if (minLength !== undefined && length < minLength)
    return { code: 'minLength', detail: { min: minLength } };
  if (maxLength !== undefined && length > maxLength)
    return { code: 'maxLength', detail: { max: maxLength } };
  const found = [...(forbiddenChars ?? '')].find((c) => value.includes(c));
  if (found) return { code: 'forbiddenChars', detail: { char: found } };
  if (rules.noBidiControls && BIDI_CONTROLS.test(value))
    return { code: 'bidi', detail: {} };
  if (pattern !== undefined) {
    const regex =
      typeof pattern === 'string'
        ? new RegExp(`^(?:${pattern})$`, 'u')
        : // A global or sticky pattern would remember where it stopped.
          new RegExp(pattern.source, pattern.flags.replace(/[gy]/g, ''));
    if (!regex.test(value)) return { code: 'pattern', detail: {} };
  }
  return undefined;
}

/** The first name of `others` that counts as the same one. */
export function findSameName(
  name: string,
  others: readonly string[],
  compare: WarTreeEditRules['uniqueCompare'],
  locale: string,
): string | undefined {
  if (typeof compare === 'function')
    return others.find((other) => compare(name, other));
  if (compare === 'case-insensitive') {
    const wanted = name.toLocaleLowerCase(locale);
    return others.find((other) => other.toLocaleLowerCase(locale) === wanted);
  }
  if (compare === 'locale-insensitive') {
    const collator = new Intl.Collator(locale, { sensitivity: 'base' });
    return others.find((other) => collator.compare(name, other) === 0);
  }
  return others.find((other) => other === name);
}

/** `name`, or `name (2)`, `name (3)`… when a sibling already has it. */
export function getFreeName(name: string, taken: readonly string[]): string {
  let free = name;
  for (let next = 2; taken.includes(free); next++) free = `${name} (${next})`;
  return free;
}

/** Where the selection starts and ends when the editor opens. */
export function getSelectionRange(
  value: string,
  mode: 'all' | 'end' | 'start' | 'basename',
  isLeaf: boolean,
): [number, number] {
  if (mode === 'end') return [value.length, value.length];
  if (mode === 'start') return [0, 0];
  const dot = value.lastIndexOf('.');
  return mode === 'basename' && isLeaf && dot > 0
    ? [0, dot]
    : [0, value.length];
}
