/** A plain text, or one text per plural category. */
export type WarComboBoxText =
  string | Partial<Record<Intl.LDMLPluralRule, string>>;

/** Every built-in text; `{count}`, `{label}` and `{text}` are replaced. */
export interface WarComboBoxMessages {
  required: WarComboBoxText;
  min: WarComboBoxText;
  max: WarComboBoxText;
  strict: WarComboBoxText;
  checking: WarComboBoxText;
  results: WarComboBoxText;
  noResults: WarComboBoxText;
  loading: WarComboBoxText;
  error: WarComboBoxText;
  clear: WarComboBoxText;
  toggle: WarComboBoxText;
  selected: WarComboBoxText;
  removed: WarComboBoxText;
  reordered: WarComboBoxText;
  cleared: WarComboBoxText;
  duplicate: WarComboBoxText;
  remove: WarComboBoxText;
  more: WarComboBoxText;
  selectedList: WarComboBoxText;
  selectAll: WarComboBoxText;
  deselectAll: WarComboBoxText;
  create: WarComboBoxText;
  summary: WarComboBoxText;
  loadMore: WarComboBoxText;
  toggleGroup: WarComboBoxText;
}

/** Messages per locale tag, such as `es` or `es-MX`. */
export type WarComboBoxCatalog = Record<string, Partial<WarComboBoxMessages>>;

export const defaultMessages: WarComboBoxMessages = {
  required: 'Please fill in this field.',
  min: 'Select at least {count}.',
  max: 'Select at most {count}.',
  strict: 'Pick a value from the list.',
  checking: 'Checking…',
  results: {
    one: '{count} result available',
    other: '{count} results available',
  },
  noResults: 'No results',
  loading: 'Loading…',
  error: 'Could not load results',
  clear: 'Clear',
  toggle: 'Show options',
  selected: '{label} selected',
  removed: '{label} removed',
  reordered: 'Selection reordered',
  cleared: 'Selection cleared',
  duplicate: '{label} is already selected',
  remove: 'Remove {label}',
  more: '+{count} more',
  selectedList: 'Selected values',
  selectAll: 'Select all',
  deselectAll: 'Deselect all',
  create: 'Create "{text}"',
  summary: '{count} selected',
  loadMore: 'Load more',
  toggleGroup: 'Toggle group',
};

/** The tags to try for a locale, most specific first. */
export function localeChain(locale: string): string[] {
  const parts = locale.split('-').filter(Boolean);
  return parts.map((_, i) => parts.slice(0, parts.length - i).join('-'));
}

/** Resolves one message: overrides, then the locale chain, then English. */
export function formatMessage(
  key: keyof WarComboBoxMessages,
  params: Record<string, unknown>,
  locale: string,
  overrides: Partial<WarComboBoxMessages> | undefined,
  catalog: WarComboBoxCatalog | undefined,
): { text: string; found: boolean } {
  const own =
    overrides?.[key] ??
    localeChain(locale)
      .map((tag) => catalog?.[tag]?.[key])
      .find((entry) => entry !== undefined);
  let entry: WarComboBoxText = own ?? defaultMessages[key];
  if (typeof entry !== 'string') {
    const count = Number(params.count ?? 0);
    const rule = new Intl.PluralRules(own ? locale || 'en' : 'en').select(
      count,
    );
    entry = entry[rule] ?? entry.other ?? '';
  }
  const text = entry.replace(/\{(\w+)\}/g, (whole, name: string) =>
    name in params ? String(params[name]) : whole,
  );
  return { text, found: own !== undefined };
}

const ACCENTS: Record<string, string> = {
  a: 'á',
  e: 'é',
  i: 'í',
  o: 'ö',
  u: 'ü',
  A: 'Å',
  E: 'Ê',
  O: 'Ø',
};

/** Lengthens and accents a text to find layouts and strings that cannot be translated. */
export const pseudoLocalize = (text: string): string =>
  `[${text.replace(/\{\w+\}|[aeiouAEO]/g, (c) => ACCENTS[c] ?? c)} ~~]`;
