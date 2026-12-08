/** Every built-in text; `{count}`, `{label}` are replaced. */
export interface WarSelectMessages {
  required: string;
  clear: string;
  search: string;
  loading: string;
  empty: string;
  minQuery: string;
  loadError: string;
  retry: string;
  results: string;
  selected: string;
  cleared: string;
  noOptions: string;
  summary: string;
  maxReached: string;
  minReached: string;
  remove: string;
  more: string;
  selectAll: string;
  done: string;
  cancel: string;
  create: string;
  created: string;
  creating: string;
  createError: string;
  tooShort: string;
  tooLong: string;
}

/** A text, plural forms keyed by `Intl.PluralRules`, or a function. */
export type WarSelectMessageOverrides = Partial<
  Record<
    keyof WarSelectMessages,
    | string
    | Partial<Record<Intl.LDMLPluralRule, string>>
    | ((data: { count: number; label: string }) => string)
  >
>;

export const defaultMessages: WarSelectMessages = {
  required: 'Please select an option.',
  clear: 'Clear selection',
  search: 'Search options',
  loading: 'Loading…',
  empty: 'No results',
  minQuery: 'Type at least {count} characters',
  loadError: 'Could not load options',
  retry: 'Retry',
  results: '{count} results available',
  selected: '{label} selected',
  cleared: 'Selection cleared',
  noOptions: 'No options',
  summary: '{count} selected',
  maxReached: 'Maximum of {count} reached',
  minReached: 'At least {count} required',
  remove: 'Remove {label}',
  more: '+{count}',
  selectAll: 'Select all',
  done: 'Done',
  cancel: 'Cancel',
  create: 'Create "{label}"',
  created: '{label} created',
  creating: 'Creating…',
  createError: 'Could not create "{label}"',
  tooShort: 'Type at least {count} characters to create',
  tooLong: 'At most {count} characters',
};

export function format(
  key: keyof WarSelectMessages,
  overrides: WarSelectMessageOverrides,
  locale: string | undefined,
  data: string | number,
): string {
  const count = typeof data === 'number' ? data : 0;
  const label = String(data);
  const entry = overrides[key] ?? defaultMessages[key];
  if (typeof entry === 'function') return entry({ count, label });
  const text =
    typeof entry === 'string'
      ? entry
      : (entry[new Intl.PluralRules(locale).select(count)] ??
        entry.other ??
        defaultMessages[key]);
  const number =
    typeof data === 'number'
      ? new Intl.NumberFormat(locale).format(data)
      : label;
  return text.replace(/\{(count|label)\}/, () => number);
}
