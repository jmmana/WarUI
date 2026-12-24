/**
 * A focused row that was scrolled far away is drawn on its own, outside the visible run: the
 * list then has one row more, not every row in between, and keeps the focus and the reading order.
 */
import { dataViewFeatures } from './features.js';
import type { WarDataViewEngineWindow } from './virtualengine-navigation.js';

/** Views whose focused row is being redrawn: a blur now is the list's, not the user's. */
const moving = new WeakSet<HTMLElement>();
dataViewFeatures.isMovingRow = (host: HTMLElement): boolean => moving.has(host);

interface FarHost extends HTMLElement {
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
  focused: { key: string; held: Held } | undefined,
  after: string | undefined,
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
    const row = after === undefined ? undefined : getRow(host, after);
    row?.setAttribute('data-war-gap', '');
    if (row) row.style.marginBlockStart = `${gap}px`;
    if (focused) syncFocus(host, focused.key, focused.held);
  });
}

/** Adds to a window the rows it draws: its run, and the focused row when that is outside it. */
export function createFarWindow(
  host: FarHost,
  window: WarDataViewEngineWindow,
  count: number,
  offsetOf: (index: number) => number,
): WarDataViewEngineWindow {
  const key = getFocusedKey(host);
  const held = getHeld(host);
  const focused = key === undefined || !held ? undefined : { key, held };
  const { start, end } = window;
  // The browser would anchor on the focused row and scroll back as the rows around it change.
  host.style.overflowAnchor = 'none';
  let far = -1;
  window.rows = <T extends readonly [string | number, unknown]>(
    flat: T[],
  ): T[] => {
    far =
      key === undefined
        ? -1
        : flat.findIndex(([entry]) => String(entry) === key);
    const run = flat.slice(start, end);
    if (far < 0 || (far >= start && far < end)) {
      far = -1;
      syncFarRows(host, focused, undefined, 0);
      return run;
    }
    const row = flat[far]!;
    if (far < start) {
      window.before = offsetOf(far);
      syncFarRows(
        host,
        focused,
        String(run[0]?.[0]),
        offsetOf(start) - offsetOf(far + 1),
      );
      return [row, ...run];
    }
    window.after = Math.max(0, offsetOf(count) - offsetOf(far + 1));
    syncFarRows(host, focused, String(row[0]), offsetOf(far) - offsetOf(end));
    return [...run, row];
  };
  window.indexAt = (at) => {
    if (far < 0) return start + at;
    if (far < start) return at === 0 ? far : start + at - 1;
    return at === end - start ? far : start + at;
  };
  return window;
}
