/**
 * A focused row that was scrolled far away is drawn on its own, outside the visible run: the
 * list then has one row more, not every row in between, and keeps the focus and the reading order.
 */
import type { WarDataViewEngineWindow } from './virtualengine-navigation.js';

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

/** Gives the focus back to its row when the list moved that row to redraw around it. */
function syncFocus(host: FarHost, key: string): void {
  if (
    getFocusedKey(host) !== undefined ||
    document.activeElement !== document.body
  )
    return;
  getRow(host, key)?.focus({ preventScroll: true });
}

/** After the drawing: the space between the far row and the run, and the focus where it was. */
function syncFarRows(
  host: FarHost,
  focused: string | undefined,
  after: string | undefined,
  gap: number,
): void {
  void host.updateComplete?.then(() => {
    for (const row of host.shadowRoot?.querySelectorAll<HTMLElement>(
      '[data-war-gap]',
    ) ?? []) {
      row.style.marginBlockStart = '';
      row.removeAttribute('data-war-gap');
    }
    const row = after === undefined ? undefined : getRow(host, after);
    row?.setAttribute('data-war-gap', '');
    if (row) row.style.marginBlockStart = `${gap}px`;
    if (focused !== undefined) syncFocus(host, focused);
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
      syncFarRows(host, key, undefined, 0);
      return run;
    }
    const row = flat[far]!;
    if (far < start) {
      window.before = offsetOf(far);
      syncFarRows(
        host,
        key,
        String(run[0]?.[0]),
        offsetOf(start) - offsetOf(far + 1),
      );
      return [row, ...run];
    }
    window.after = Math.max(0, offsetOf(count) - offsetOf(far + 1));
    syncFarRows(host, key, String(row[0]), offsetOf(far) - offsetOf(end));
    return [...run, row];
  };
  window.indexAt = (at) => {
    if (far < 0) return start + at;
    if (far < start) return at === 0 ? far : start + at - 1;
    return at === end - start ? far : start + at;
  };
  return window;
}
