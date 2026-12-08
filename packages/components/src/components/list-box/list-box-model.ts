export interface WarListBoxItem {
  value?: string;
  text?: string;
  /** `separator` draws a divider that selection and keys skip. */
  type?: 'option' | 'separator';
  icon?: string;
  description?: string;
  meta?: string;
  tooltip?: string;
  disabled?: boolean;
  disabledReason?: string;
  href?: string;
  children?: readonly WarListBoxItem[];
  [field: string]: unknown;
}

export type WarListBoxInput = WarListBoxItem | string;
export type WarListBoxFilterMode = 'contains' | 'starts-with' | 'fuzzy';

export interface WarListBoxEntry {
  value: string;
  text: string;
  item: WarListBoxItem;
  separator: boolean;
  /** Nesting depth of hierarchical items. */
  level: number;
  parent: string | null;
  childValues: readonly string[];
}

export interface WarListBoxMatchOptions {
  mode: WarListBoxFilterMode;
  ignoreAccents: boolean;
  caseSensitive: boolean;
  locale: string;
}

export function readText(item: WarListBoxItem, field: string): string {
  const value = item[field];
  return typeof value === 'string' || typeof value === 'number'
    ? String(value)
    : '';
}

/** Flattens items (and their children) into entries. */
export function toEntries(
  items: readonly WarListBoxInput[],
  valueField: string,
  textField: string,
  level = 0,
  parent: string | null = null,
): WarListBoxEntry[] {
  const out: WarListBoxEntry[] = [];
  items.forEach((raw, index) => {
    const item: WarListBoxItem =
      typeof raw === 'string' ? { value: raw, text: raw } : raw;
    const separator = item.type === 'separator';
    const value =
      readText(item, valueField) ||
      readText(item, textField) ||
      `${parent ?? 'item'}-${index}`;
    const children = item.children ?? [];
    const nested = toEntries(children, valueField, textField, level + 1, value);
    out.push({
      value,
      text: readText(item, textField) || (separator ? '' : value),
      item,
      separator,
      level,
      parent,
      childValues: nested.filter((e) => e.parent === value).map((e) => e.value),
    });
    out.push(...nested);
  });
  return out;
}

/** Folds case and accents the way the options ask. */
export function fold(text: string, options: WarListBoxMatchOptions): string {
  let out = options.ignoreAccents
    ? text.normalize('NFD').replace(/\p{Diacritic}/gu, '')
    : text.normalize('NFC');
  if (!options.caseSensitive) out = out.toLocaleLowerCase(options.locale);
  return out;
}

/** Score of a match (lower is better), or -1 when the text does not match. */
export function matchScore(
  text: string,
  query: string,
  options: WarListBoxMatchOptions,
): number {
  const haystack = fold(text, options);
  const needle = fold(query, options);
  if (!needle) return 0;
  if (options.mode === 'starts-with')
    return haystack.startsWith(needle) ? 0 : -1;
  const at = haystack.indexOf(needle);
  if (options.mode === 'contains' || at >= 0) return at;
  let from = 0;
  let gaps = 0;
  for (const char of needle) {
    const found = haystack.indexOf(char, from);
    if (found < 0) return -1;
    gaps += found - from;
    from = found + 1;
  }
  return 100 + gaps;
}

/** Splits text into matched and unmatched pieces for highlighting. */
export function splitMatch(
  text: string,
  query: string,
  options: WarListBoxMatchOptions,
): [string, string, string] | null {
  if (!query) return null;
  // Folding must keep the length, so work character by character.
  const folded = Array.from(text, (c) => fold(c, options)[0] ?? c).join('');
  const needle = fold(query, options);
  const at = folded.indexOf(needle);
  if (at < 0 || folded.length !== text.length) return null;
  return [
    text.slice(0, at),
    text.slice(at, at + needle.length),
    text.slice(at + needle.length),
  ];
}

/** Moves the chosen values by one place, or to the top or bottom. */
export function moveValues<T>(
  list: readonly T[],
  chosen: ReadonlySet<T>,
  to: 'up' | 'down' | 'top' | 'bottom',
): T[] {
  const picked = list.filter((v) => chosen.has(v));
  const rest = list.filter((v) => !chosen.has(v));
  if (to === 'top') return [...picked, ...rest];
  if (to === 'bottom') return [...rest, ...picked];
  const out = [...list];
  const step = to === 'up' ? -1 : 1;
  const order = out.map((_, i) => (to === 'up' ? i : out.length - 1 - i));
  for (const i of order) {
    const j = i + step;
    if (chosen.has(out[i]!) && j >= 0 && j < out.length && !chosen.has(out[j]!))
      [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

export interface WarListBoxAdapter<T = unknown> {
  toModel(source: T): readonly WarListBoxInput[];
  fromModel(items: readonly WarListBoxInput[]): T;
}

/** Adapter for a `{ key: label }` object. */
export const warListBoxRecordAdapter: WarListBoxAdapter<
  Record<string, string>
> = {
  toModel: (source) =>
    Object.entries(source).map(([value, text]) => ({ value, text })),
  fromModel: (items) =>
    Object.fromEntries(
      items.map((i) =>
        typeof i === 'string' ? [i, i] : [i.value ?? '', i.text ?? ''],
      ),
    ),
};

const escapeHtml = (text: string) =>
  text.replace(
    /[&<>"]/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c,
  );

/** Server markup with plain `<option>` children, which the element reads. */
export function renderWarListBoxSsr(options: {
  label: string;
  items: readonly { value: string; text: string }[];
  value?: readonly string[];
}): string {
  const body = options.items
    .map(
      (i) =>
        `<option value="${escapeHtml(i.value)}"${options.value?.includes(i.value) ? ' selected' : ''}>${escapeHtml(i.text)}</option>`,
    )
    .join('');
  return `<war-list-box label="${escapeHtml(options.label)}">${body}</war-list-box>`;
}
