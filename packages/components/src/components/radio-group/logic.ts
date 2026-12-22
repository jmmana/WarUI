import type { WarRadioGroupOption } from './types.js';

export const defaultMessages = {
  other: 'Other',
  otherInput: 'Other, please specify',
  none: 'None',
  required: 'Select an option.',
  otherRequired: 'Describe your other choice.',
  conflict: 'This choice is already used by the linked group.',
  confirm: 'Change the selection?',
  accept: 'Change',
  cancel: 'Keep',
  yes: 'Yes',
  no: 'No',
  unknown: 'Not sure',
  search: 'Search options',
  noMatch: 'No matching options',
  empty: 'No options',
  loading: 'Loading options',
  failed: 'Options could not be loaded.',
  retry: 'Retry',
  saving: 'Saving',
  selected: 'Selected: {label}',
  cleared: 'Selection cleared',
  reset: 'Selection reset',
  best: 'Best value',
  left: '{count, plural, =0 {Sold out} one {# left} other {# left}}',
  position: '{index} of {count}',
};
export type WarRadioGroupMessages = Partial<typeof defaultMessages>;

let globalMessages: WarRadioGroupMessages = {};
/** Sets translations used by every group; per-group `messages` win. */
export function setRadioGroupMessages(messages: WarRadioGroupMessages): void {
  globalMessages = { ...messages };
}

/** Looks up a message and fills `{name}` and ICU `plural` placeholders. @exception default-path */
export function formatMessage(
  key: keyof typeof defaultMessages,
  values: Record<string, string | number> = {},
  messages: WarRadioGroupMessages = {},
  locale?: string,
): string {
  const template =
    messages[key] ?? globalMessages[key] ?? defaultMessages[key] ?? key;
  const plural = template.replace(
    /\{(\w+), plural, ((?:[=\w]+ \{[^{}]*\}\s*)+)\}/g,
    (_, name: string, body: string) => {
      const count = Number(values[name] ?? 0);
      const forms = new Map(
        [...body.matchAll(/([=\w]+) \{([^{}]*)\}/g)].map((m) => [m[1], m[2]]),
      );
      const rule = new Intl.PluralRules(safeLocale(locale)).select(count);
      const text =
        forms.get(`=${count}`) ?? forms.get(rule) ?? forms.get('other') ?? '';
      return text.replaceAll('#', formatNumber(count, locale));
    },
  );
  return plural.replace(/\{(\w+)\}/g, (match, name: string) =>
    String(values[name] ?? match),
  );
}

/** The locale when `Intl` accepts it, otherwise undefined (the default). @exception default-path */
export function safeLocale(locale?: string): string | undefined {
  if (!locale) return undefined;
  try {
    return Intl.getCanonicalLocales(locale)[0];
  } catch {
    return undefined;
  }
}

export function formatNumber(
  value: number,
  locale?: string,
  options: Intl.NumberFormatOptions = {},
): string {
  try {
    return new Intl.NumberFormat(safeLocale(locale), options).format(value);
  } catch {
    return String(value);
  }
}

export function formatDate(
  value: string,
  locale?: string,
  options: Intl.DateTimeFormatOptions = {},
): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(safeLocale(locale), options).format(date);
}

/** Lower case without accents, for matching. @exception default-path */
export function fold(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase();
}

/** Converts native digits of any numbering system to ASCII digits. @exception default-path */
export function normalizeDigits(text: string): string {
  return text.replace(/\p{Nd}/gu, (digit) => {
    let code = digit.codePointAt(0) as number;
    let value = 0;
    while (/\p{Nd}/u.test(String.fromCodePoint(code - 1))) {
      code -= 1;
      value += 1;
    }
    return String(value % 10);
  });
}

/** Accented, lengthened text that makes untranslated or clipped strings visible. */
export function pseudo(text: string): string {
  const from = 'aeiouAEIOUcnsy';
  const to = 'áéíóúÁÉÍÓÚçñšý';
  const accented = [...text]
    .map((char) => to[from.indexOf(char)] ?? char)
    .join('');
  return `[${accented}${'~'.repeat(Math.ceil(text.length / 3))}]`;
}

export function sortOptions(
  items: readonly WarRadioGroupOption[],
  sortBy: 'none' | 'label' | 'value' | 'price',
  locale?: string,
  comparer?: (a: WarRadioGroupOption, b: WarRadioGroupOption) => number,
): readonly WarRadioGroupOption[] {
  if (comparer) return [...items].sort(comparer);
  if (sortBy === 'none') return items;
  const collator = new Intl.Collator(safeLocale(locale), { numeric: true });
  return [...items].sort((a, b) => {
    if (sortBy === 'price') return (a.price ?? 0) - (b.price ?? 0);
    if (sortBy === 'value') return collator.compare(a.value, b.value);
    return collator.compare(a.label ?? a.value, b.label ?? b.value);
  });
}

const allowed = new Set(['B', 'I', 'EM', 'STRONG', 'CODE', 'BR', 'A']);
/** Copies only harmless elements; everything else becomes text. */
export function safeMarkup(markup: string, doc: Document): Node[] {
  const holder = doc.implementation.createHTMLDocument('');
  holder.body.innerHTML = markup;
  const copy = (node: Node): Node => {
    if (node.nodeType !== 1) return doc.createTextNode(node.textContent ?? '');
    const element = node as Element;
    if (/^(SCRIPT|STYLE)$/.test(element.tagName)) return doc.createTextNode('');
    const target: Node = allowed.has(element.tagName)
      ? doc.createElement(element.tagName)
      : doc.createDocumentFragment();
    const href = element.getAttribute('href') ?? '';
    if (element.tagName === 'A' && /^https?:/i.test(href)) {
      (target as HTMLAnchorElement).href = href;
      (target as HTMLAnchorElement).rel = 'noopener noreferrer';
    }
    for (const child of element.childNodes) target.appendChild(copy(child));
    return target;
  };
  return [...holder.body.childNodes].map(copy);
}

const escapeHtml = (text: string) =>
  text.replace(/[&<>"]/g, (char) => `&#${char.charCodeAt(0)};`);

/**
 * Server markup: native radios that work without scripts and that the element
 * reads as its options once it upgrades.
 */
export function renderRadioGroupStatic(config: {
  options: readonly WarRadioGroupOption[];
  name?: string;
  value?: string;
  label?: string;
}): string {
  const { options, name = 'choice', value = '', label = '' } = config;
  const radios = options
    .map(
      (option) =>
        `<label><input type="radio" name="${escapeHtml(name)}" value="${escapeHtml(option.value)}"` +
        `${option.value === value ? ' checked' : ''}${option.disabled ? ' disabled' : ''}>` +
        `${escapeHtml(option.label ?? option.value)}</label>`,
    )
    .join('');
  return `<war-radio-group name="${escapeHtml(name)}" value="${escapeHtml(value)}" label="${escapeHtml(label)}">${radios}</war-radio-group>`;
}

export interface WarRadioGroupAdapter<T> {
  fromModel(records: readonly T[]): WarRadioGroupOption[];
  toModel(value: string): T | undefined;
}

/** Converts application records to options and back. */
export function createRadioGroupAdapter<T>(
  value: (record: T) => string,
  label: (record: T) => string = value,
): WarRadioGroupAdapter<T> {
  const byValue = new Map<string, T>();
  return {
    fromModel(records) {
      byValue.clear();
      return records.map((record) => {
        byValue.set(value(record), record);
        return { value: value(record), label: label(record) };
      });
    },
    toModel: (key) => byValue.get(key),
  };
}

export const radioGroupAdapters = {
  strings: () => createRadioGroupAdapter<string>((text) => text),
  entries: () =>
    createRadioGroupAdapter<readonly [string, string]>(
      (entry) => entry[0],
      (entry) => entry[1],
    ),
};

/** The value of the "other" option. */
export const radioGroupOtherValue = '__other__';
