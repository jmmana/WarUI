import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import type { WarDataViewTheme } from './themetokens.js';

type Item = Record<string, unknown>;

export interface WarDataViewStyleContext {
  key: string | number;
  index: number;
  selected: boolean;
  disabled: boolean;
}
export type WarDataViewStyleResult =
  | string
  | string[]
  | { classes?: string | string[]; tokens?: Record<string, string> }
  | undefined;

interface CondHost extends HTMLElement {
  theme?: WarDataViewTheme;
  keyField: string;
  data?: unknown;
  shownColumns(): { field: string }[];
  readonly shadowRoot: ShadowRoot | null;
}

interface Memo {
  item: unknown;
  column?: string;
  stamp: number;
  classes: string[];
  tokens: string[];
}
const memos = new WeakMap<HTMLElement, WeakMap<Element, Memo>>();
const stamps = new WeakMap<HTMLElement, number>();
const warned = new WeakSet<HTMLElement>();

function normalise(result: WarDataViewStyleResult): {
  classes: string[];
  tokens: Record<string, string>;
} {
  if (!result) return { classes: [], tokens: {} };
  if (typeof result === 'string' || Array.isArray(result))
    return {
      classes: [result].flat().join(' ').split(/\s+/).filter(Boolean),
      tokens: {},
    };
  const classes = [result.classes ?? []].flat().join(' ').split(/\s+/);
  return { classes: classes.filter(Boolean), tokens: result.tokens ?? {} };
}

function apply(
  host: CondHost,
  element: HTMLElement,
  item: unknown,
  compute: () => WarDataViewStyleResult,
  column?: string,
): void {
  const book = memos.get(host) ?? new WeakMap<Element, Memo>();
  memos.set(host, book);
  const stamp = stamps.get(host) ?? 0;
  const before = book.get(element);
  // Lit reuses cells: with virtual columns one element shows another column after a scroll.
  if (before && before.item === item && before.column === column && before.stamp === stamp) return;
  let result: WarDataViewStyleResult;
  try {
    result = compute();
  } catch (error) {
    if (!warned.has(host)) {
      warned.add(host);
      console.warn('WarDataView: conditional style callback threw', error);
    }
  }
  const { classes, tokens } = normalise(result);
  if (before) {
    element.classList.remove(...before.classes);
    for (const name of before.tokens) element.style.removeProperty(name);
  }
  element.classList.add(...classes);
  const names: string[] = [];
  for (const [name, value] of Object.entries(tokens)) {
    if (!/^[a-z][a-z-]*$/.test(name)) continue;
    const property = `--war-dv-${name}`;
    element.style.setProperty(property, String(value));
    names.push(property);
  }
  book.set(element, { item, column, stamp, classes, tokens: names });
}

/** Evaluates rowStyle and cellStyle only for rows whose item changed. */
export function syncConditional(host: CondHost): void {
  const theme = host.theme;
  const root = host.shadowRoot;
  if (!root || (!theme?.rowStyle && !theme?.cellStyle)) return;
  const items = Array.isArray(host.data) ? (host.data as Item[]) : [];
  const byKey = new Map(
    items.map((item) => [String(item[host.keyField]), item]),
  );
  const columns = dataViewFeatures.orderedColumns?.(host) ?? host.shownColumns();
  let index = 0;
  for (const row of root.querySelectorAll<HTMLElement>(
    '[data-war-row][data-key]',
  )) {
    const key = row.getAttribute('data-key') ?? '';
    const item = byKey.get(key);
    const position = index++;
    if (!item) continue;
    const context: WarDataViewStyleContext = {
      key,
      index: position,
      selected: row.getAttribute('aria-selected') === 'true',
      disabled: row.hasAttribute('data-disabled'),
    };
    if (theme.rowStyle) {
      const rowStyle = theme.rowStyle;
      apply(host, row, item, () => rowStyle(item, context));
    }
    const cellStyle = theme.cellStyle;
    if (cellStyle)
      for (const cell of row.querySelectorAll<HTMLElement>(
        '[role="gridcell"][aria-colindex]',
      )) {
        const column = columns[Number(cell.getAttribute('aria-colindex')) - 1];
        if (column)
          apply(host, cell, item, () => cellStyle(item, column, context), column.field);
      }
  }
}

/** Forces re-evaluation for external state changes. */
export function refreshStyles(host: CondHost): void {
  stamps.set(host, (stamps.get(host) ?? 0) + 1);
  syncConditional(host);
}

registerDataViewFeatures({ syncConditional, refreshStyles });
