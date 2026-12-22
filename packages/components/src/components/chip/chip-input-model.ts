export const DUPLICATE_MODES = ['reject', 'merge', 'flag', 'allow'] as const;

/** Most pasted items that are looked at; the rest are reported as over the limit. */
export const MAX_PASTE_ITEMS = 1000;

export const MAX_SUGGESTIONS = 10;

export type WarChipInputDuplicates = (typeof DUPLICATE_MODES)[number];

export type WarChipInputRejectReason = 'empty' | 'duplicate' | 'limit';

export type WarChipInputChangeReason =
  'add' | 'remove' | 'edit' | 'reorder' | 'clear' | 'paste';

/** Returns an error message for an invalid value, or a falsy value when it is valid. May be async. */
export type WarChipValidator = (
  value: string,
) =>
  string | null | undefined | void | Promise<string | null | undefined | void>;

/** A list of values, or a (possibly async) function of the typed text; the signal aborts stale calls. */
export type WarChipSuggestionSource =
  | readonly string[]
  | ((
      query: string,
      signal: AbortSignal,
    ) => readonly string[] | Promise<readonly string[]>);

/** Translatable texts; `{value}`, `{max}`, `{count}`, `{position}`, `{total}`, `{added}` and `{rejected}` are replaced. */
export interface WarChipInputMessages {
  remove: string;
  clearAll: string;
  editLabel: string;
  duplicate: string;
  merged: string;
  limit: string;
  invalid: string;
  added: string;
  removed: string;
  cleared: string;
  edited: string;
  moved: string;
  noMatches: string;
  loading: string;
  suggestionsCount: string;
  pasted: string;
}

export const DEFAULT_MESSAGES: WarChipInputMessages = {
  remove: 'Remove',
  clearAll: 'Clear all',
  editLabel: 'Edit',
  duplicate: '“{value}” is already added',
  merged: '“{value}” is already in the list',
  limit: 'Limit of {max} reached',
  invalid: '“{value}” is not valid',
  added: '{value} added',
  removed: '{value} removed',
  cleared: '{count} removed',
  edited: '{value} updated',
  moved: '{value} moved to position {position} of {total}',
  noMatches: 'No matches',
  loading: 'Loading suggestions',
  suggestionsCount: '{count} suggestions available',
  pasted: '{added} added, {rejected} skipped',
};

export interface ChipInputItem {
  id: number;
  text: string;
  error?: string;
}

/** Parses a limit into a positive whole number, or 0 when it is invalid. */
export function parseChipInputCount(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

/** Collapses whitespace and trims the text of a chip. */
export function formatChipInputText(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim();
}

/** Fills the `{name}` placeholders of a message template. */
export function formatChipInputMessage(
  template: string,
  vars: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}

/** Splits text at every separator character into parts. */
export function parseChipInputText(
  text: string,
  separators: ReadonlySet<string>,
): string[] {
  const parts = [''];
  for (const char of text) {
    if (separators.has(char)) parts.push('');
    else parts[parts.length - 1] += char;
  }
  return parts;
}

/** Tells whether a value is a promise-like object. */
export function isChipInputThenable<T>(
  value: unknown,
): value is PromiseLike<T> {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { then?: unknown }).then === 'function'
  );
}

/** Reads the `value` attribute as a comma separated list of chip values. */
export const CHIP_INPUT_LIST_CONVERTER = {
  fromAttribute: (text: string | null): string[] =>
    text
      ? text
          .split(',')
          .map((part) => part.trim())
          .filter(Boolean)
      : [],
};

/** Reads `split-paste` as on unless it is exactly `false`. */
export const CHIP_INPUT_SPLIT_PASTE_CONVERTER = {
  fromAttribute: (text: string | null): boolean => text !== 'false',
  toAttribute: (flag: boolean): string => String(flag),
};
