/**
 * A focused row that was scrolled far away is drawn on its own, outside the visible run: the
 * list then has one row more, not every row in between, and keeps the focus and the reading order.
 */
import { dataViewFeatures } from './features.js';
import type { WarDataViewEngineWindow } from './virtualengine-navigation.js';

/** Views whose focused row is being redrawn: a blur now is the list's, not the user's. */
const moving = new WeakSet<HTMLElement>();
dataViewFeatures.isMovingRow = (host: HTMLElement): boolean => moving.has(host);

/** Rows asked for by key, to be drawn although the list has not been scrolled to them. */
const wanted = new WeakMap<HTMLElement, string>();
dataViewFeatures.drawRow = (host: HTMLElement, key: string | number): void => {
  wanted.set(host, String(key));
};

/** The focused row of each view at its last drawing, and the rows it was drawn from. */
const places = new WeakMap<
  HTMLElement,
  { key: string; at: number; count: number; data?: unknown; sort?: unknown }
>();

interface FarHost extends HTMLElement {
  scrollAnchor?: string;
  data?: unknown;
  sortDescriptors?: unknown;
  readonly shadowRoot: ShadowRoot | null;
  readonly updateComplete?: Promise<unknown>;
}

/** The key of the row that holds the focus. */
function getFocusedKey(host: FarHost): string | undefined {
  return host.shadowRoot?.activeElement?.closest<HTMLElement>('[data-war-row]')
    ?.dataset['key'];
}

const getRow = (host: FarHost, key: string): HTMLElement | null | undefined =>
  host.shadowRoot?.querySelector<HTMLElement>(
    `[data-war-row][data-key="${CSS.escape(key)}"]`,
  );

/**
 * The scroll position that keeps the focused row where it is seen, when rows were added or
 * removed above it, also when as many rows came as went. A new order chosen with a sort is
 * not held, nor a drawing of the same data with as many rows.
 */
function getAnchor(
  host: FarHost,
  key: string,
  at: number,
  count: number,
  offsetOf: (index: number) => number,
): number | undefined {
  const last = places.get(host);
  const { data, sortDescriptors: sort } = host;
  places.set(host, { key, at, count, data, sort });
  if (last?.key !== key || at < 0) return undefined;
  const replaced = last.data !== data && last.sort === sort;
  if (last.count === count && !replaced) return undefined;
  if (host.scrollAnchor !== 'focused') return undefined;
  const top = offsetOf(last.at) - host.scrollTop;
  if (top < 0 || top >= host.clientHeight) return undefined;
  return host.scrollTop + offsetOf(at) - offsetOf(last.at);
}

/** What holds the focus before a drawing, with the text selection of a field. */
interface Held {
  element: HTMLElement;
  selection?: [number, number];
}

function getHeld(host: FarHost): Held | undefined {
  const element = host.shadowRoot?.activeElement as
    HTMLInputElement | null | undefined;
  if (!element) return undefined;
  const { selectionStart: start, selectionEnd: end } = element;
  return typeof start === 'number' && typeof end === 'number'
    ? { element, selection: [start, end] }
    : { element };
}

/**
 * Gives the focus back when the list moved the row that had it: to the same control,
 * or to the row when that control is gone.
 */
function syncFocus(host: FarHost, key: string, held: Held): void {
  if (
    host.shadowRoot?.activeElement ||
    document.activeElement !== document.body
  )
    return;
  const { element, selection } = held;
  const target = element.isConnected ? element : getRow(host, key);
  target?.focus({ preventScroll: true });
  if (target === element && selection)
    (element as HTMLInputElement).setSelectionRange(...selection);
}

/** After the drawing: the space between the far row and the run, and the focus where it was. */
function syncFarRows(
  host: FarHost,
  focused: { key: string; held: Held; anchor?: number } | undefined,
  after: string[],
  gap: number,
): void {
  if (focused) moving.add(host);
  // The mark is cleared also when the drawing fails, or no blur would ever commit again.
  const drawn = host.updateComplete?.finally(() => moving.delete(host));
  void drawn?.then(() => {
    for (const row of host.shadowRoot?.querySelectorAll<HTMLElement>(
      '[data-war-gap]',
    ) ?? []) {
      row.style.marginBlockStart = '';
      row.removeAttribute('data-war-gap');
    }
    for (const key of after) {
      const row = getRow(host, key);
      row?.setAttribute('data-war-gap', '');
      if (row) row.style.marginBlockStart = `${gap}px`;
    }
    if (!focused) return;
    syncFocus(host, focused.key, focused.held);
    if (focused.anchor !== undefined) host.scrollTop = focused.anchor;
  });
}

/** The line that holds the focused row, when it is outside the run. */
function getFarLine(
  at: number,
  count: number,
  window: WarDataViewEngineWindow,
  columns: number,
): [number, number] | undefined {
  if (at < 0 || (at >= window.start && at < window.end)) return undefined;
  const from = at - (at % columns);
  return [from, Math.min(count, from + columns)];
}

const getKeys = (
  rows: readonly (readonly [string | number, unknown])[],
): string[] => rows.map(([key]) => String(key));

/**
 * Adds to a window the rows it draws: its run, and the line of the focused row when that
 * is outside it. A list has one row in a line; a grid has one card per column.
 */
export function createFarWindow(
  host: FarHost,
  window: WarDataViewEngineWindow,
  count: number,
  offsetOf: (index: number) => number,
  columns = 1,
): WarDataViewEngineWindow {
  const key = wanted.get(host) ?? getFocusedKey(host);
  wanted.delete(host);
  const held = getHeld(host);
  const focused: { key: string; held: Held; anchor?: number } | undefined =
    key === undefined || !held ? undefined : { key, held };
  const { start, end } = window;
  // The browser would anchor on the focused row and scroll back as the rows around it change.
  host.style.overflowAnchor = 'none';
  let line: [number, number] | undefined;
  window.rows = <T extends readonly [string | number, unknown]>(
    flat: T[],
  ): T[] => {
    const at = key === undefined ? -1 : flat.findIndex(([entry]) => String(entry) === key);
    if (focused) focused.anchor = getAnchor(host, focused.key, at, count, offsetOf);
    line = getFarLine(at, flat.length, window, columns);
    const run = flat.slice(start, end);
    if (!line) {
      syncFarRows(host, focused, [], 0);
      return run;
    }
    const [from, to] = line;
    const far = flat.slice(from, to);
    if (from < start) {
      window.before = offsetOf(from);
      const gap = offsetOf(start) - offsetOf(from + columns);
      syncFarRows(host, focused, getKeys(run.slice(0, columns)), gap);
      return [...far, ...run];
    }
    window.after = Math.max(0, offsetOf(count) - offsetOf(from + columns));
    syncFarRows(host, focused, getKeys(far), offsetOf(from) - offsetOf(end));
    return [...run, ...far];
  };
  window.indexAt = (at) => {
    if (!line) return start + at;
    const [from, to] = line;
    if (from < start) return at < to - from ? from + at : start + at - (to - from);
    return at < end - start ? start + at : from + at - (end - start);
  };
  return window;
}
