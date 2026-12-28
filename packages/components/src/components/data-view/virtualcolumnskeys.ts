/**
 * The arrow keys of a table whose columns are virtualized: from a row into its cells and
 * along them. A column that is not drawn is scrolled into view and drawn before it is focused.
 */
export interface ColumnKeysHost extends HTMLElement {
  readonly shadowRoot: ShadowRoot | null;
  requestUpdate(): void;
  updateComplete: Promise<unknown>;
}

/** The columns as they are placed: their widths, the pinned ones first. */
export interface ColumnPlaces {
  widths: number[];
  pinned: number;
  /** The space controls take before the cells, in px. */
  lead?: number;
}

const places = new WeakMap<object, ColumnPlaces>();
const watched = new WeakSet<object>();
/** The cells that took a place in the tab order from us. */
const focusable = new WeakSet<HTMLElement>();

/** Whether the arrow keys put this cell in the tab order. */
export const isFocusableByKeys = (cell: HTMLElement): boolean => focusable.has(cell);

/** Focuses a cell, which is first made able to hold the focus. */
function setCellFocus(cell: HTMLElement | null | undefined): void {
  if (!cell) return;
  if (!cell.hasAttribute('tabindex')) {
    cell.setAttribute('tabindex', '-1');
    focusable.add(cell);
  }
  cell.focus({ preventScroll: true });
}

/** A cell of a drawn row by the key of the row and the place of its column. */
function getCell(host: ColumnKeysHost, key: string, at: number): HTMLElement | null | undefined {
  return host.shadowRoot?.querySelector<HTMLElement>(
    `[data-war-row][data-key="${CSS.escape(key)}"] > [aria-colindex="${at + 1}"]`,
  );
}

/** Scrolls sideways until a column is seen beside the pinned ones. */
function setColumnInView(host: ColumnKeysHost, at: number): void {
  const { widths, pinned, lead = 0 } = places.get(host)!;
  if (at < pinned) return;
  const sum = (end: number): number => widths.slice(0, end).reduce((all, width) => all + width, 0);
  const start = sum(at);
  const held = sum(pinned);
  const seen = Math.abs(host.scrollLeft);
  const end = lead + start + widths[at]! - host.clientWidth;
  const next = start - held < seen ? start - held : end > seen ? end : seen;
  if (next !== seen) host.scrollLeft = getComputedStyle(host).direction === 'rtl' ? -next : next;
}

/** Focuses a cell, drawing its column first when it is not on screen. */
function setFocusedCell(host: ColumnKeysHost, key: string, at: number): void {
  setColumnInView(host, at);
  const go = (): void => setCellFocus(getCell(host, key, at));
  if (getCell(host, key, at)) return go();
  host.requestUpdate();
  // The cells are numbered after the drawing: a frame later they can be told apart.
  void host.updateComplete.then(() => new Promise(requestAnimationFrame)).then(go);
}

/** The row, and the column, that hold the focus: no column when the row itself does. */
function getFocusedPlace(host: ColumnKeysHost): { key: string; at: number } | undefined {
  const element = host.shadowRoot?.activeElement;
  const row = element?.closest<HTMLElement>('[data-war-row]');
  if (!element || !row) return undefined;
  const isCell = element.parentElement === row && element.hasAttribute('aria-colindex');
  if (!isCell && element !== row) return undefined;
  return {
    key: row.dataset['key']!,
    at: isCell ? Number(element.getAttribute('aria-colindex')) - 1 : -1,
  };
}

/** Left and right walk the cells; before the first one is the row again. */
function handleColumnKeys(host: ColumnKeysHost, event: KeyboardEvent): void {
  const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
  if (!step || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const place = getFocusedPlace(host);
  const count = places.get(host)?.widths.length;
  if (!place || !count) return;
  const at = place.at + (getComputedStyle(host).direction === 'rtl' ? -step : step);
  if (at >= count || (at < 0 && place.at < 0)) return;
  event.preventDefault();
  event.stopPropagation();
  if (at >= 0) return setFocusedCell(host, place.key, at);
  host.shadowRoot
    ?.querySelector<HTMLElement>(`[data-war-row][data-key="${CSS.escape(place.key)}"]`)
    ?.focus({ preventScroll: true });
}

/** The table has all its columns again: the arrow keys are no longer taken. */
export function setColumnKeysOff(host: ColumnKeysHost): void {
  places.delete(host);
}

/**
 * For every drawing with virtual columns: watches the keys, and returns what gives a focused
 * cell its place back, as the cells of a row are built again when the columns in view change.
 */
export function syncColumnKeys(host: ColumnKeysHost, next: ColumnPlaces): (lead: number) => void {
  places.set(host, { ...next, lead: places.get(host)?.lead ?? 0 });
  if (!watched.has(host)) {
    watched.add(host);
    host.shadowRoot?.addEventListener('keydown', (event) =>
      handleColumnKeys(host, event as KeyboardEvent),
    );
  }
  const place = getFocusedPlace(host);
  return (lead) => {
    places.set(host, { ...next, lead });
    if (place && place.at >= 0) setCellFocus(getCell(host, place.key, place.at));
  };
}
