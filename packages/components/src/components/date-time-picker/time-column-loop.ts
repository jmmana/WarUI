/**
 * Looping and snapping time columns. A loop column keeps one button per value and turns
 * them with CSS `order`, so the page never holds more than the values themselves.
 */

/** How far each column is turned, in cells. */
const turns = new WeakMap<HTMLElement, number>();

/** What a column does when it stops, as the picker says now. */
type ColumnOptions = { loop: boolean; snap: boolean; select: boolean; isLive: () => boolean };
type ColumnState = {
  options: ColumnOptions;
  /** True from a scroll gesture of the person until something else moves the column. */
  armed: boolean;
  picking?: boolean;
  timer?: ReturnType<typeof setTimeout>;
};
const states = new WeakMap<HTMLElement, ColumnState>();
/** Time without a scroll event after which the column counts as stopped. */
const STOP_MS = 150;

const getCells = (column: HTMLElement): HTMLElement[] => [...column.querySelectorAll<HTMLElement>('[role=option]')];

/** Puts the cell `turn` places down the list at the top of the column. */
function setTurn(column: HTMLElement, turn: number): void {
  const cells = getCells(column);
  const count = cells.length;
  turns.set(column, ((turn % count) + count) % count);
  cells.forEach((cell, index) => {
    cell.style.order = String((((index - turns.get(column)!) % count) + count) % count);
  });
}

/** Puts the cells back in the order of the page. */
function applyPageOrder(column: HTMLElement): void {
  turns.delete(column);
  for (const cell of getCells(column)) cell.style.order = '';
}

/** True when the values fill the column often enough to loop: AM and PM never do. */
function canLoop(column: HTMLElement): boolean {
  const height = getCells(column)[0]?.offsetHeight ?? 0;
  return height > 0 && column.scrollHeight - column.clientHeight >= 2 * height;
}

/** Turns the column while it is near an end, so that there is always more to scroll to. */
function handleLoopScroll(column: HTMLElement): void {
  const height = getCells(column)[0]?.offsetHeight ?? 0;
  if (!height || !canLoop(column)) return;
  if (column.scrollTop < height) {
    setTurn(column, (turns.get(column) ?? 0) - 1);
    column.scrollTop += height;
  } else if (column.scrollHeight - column.clientHeight - column.scrollTop < height) {
    setTurn(column, (turns.get(column) ?? 0) + 1);
    column.scrollTop -= height;
  }
}

/** Takes the cell in the middle of a stopped column; a column with no size has none. */
function handleSnapSelect(column: HTMLElement, state: ColumnState): void {
  if (!state.armed || !state.options.select || !state.options.isLive() || !column.isConnected) return;
  const box = column.getBoundingClientRect();
  if (!box.height) return;
  const middle = box.top + box.height / 2;
  const distance = (cell: HTMLElement): number => {
    const at = cell.getBoundingClientRect();
    return Math.abs(at.top + at.height / 2 - middle);
  };
  const cell = getCells(column).sort((a, b) => distance(a) - distance(b))[0];
  if (!cell || cell.hasAttribute('data-selected')) return;
  state.picking = true;
  cell.click();
  state.picking = false;
}

/** The column is moved by the picker or the keyboard from here on, so it picks nothing. */
export function handleColumnDisarm(column: HTMLElement): void {
  const state = states.get(column);
  if (!state) return;
  state.armed = false;
  clearTimeout(state.timer);
}

/** Forgets every pick still on its way, as when the popup closes. */
export function closeColumnPicks(root: ParentNode): void {
  for (const column of root.querySelectorAll<HTMLElement>('[role=listbox].column')) handleColumnDisarm(column);
}

/** Listens to a column: its scrolling, and which of it the person started. */
function loadColumnListeners(column: HTMLElement, state: ColumnState): void {
  const listen = (type: string, handle: (event: Event) => void): void =>
    column.addEventListener(type, handle, { capture: true, passive: true });
  const arm = (): void => void (state.armed = true);
  listen('wheel', arm);
  listen('touchstart', arm);
  // The column itself is its scrollbar; a press on a cell is a pick, not a scroll.
  listen('pointerdown', (event) => void (event.target === column && arm()));
  listen('keydown', () => handleColumnDisarm(column));
  listen('click', () => void (state.picking || handleColumnDisarm(column)));
  listen('scroll', () => {
    if (column.hasAttribute('data-loop')) handleLoopScroll(column);
    clearTimeout(state.timer);
    if (state.options.select && state.armed) state.timer = setTimeout(() => handleSnapSelect(column, state), STOP_MS);
  });
}

/** Scrolls a loop column so that the selected value sits in the middle. */
export function handleCenterLoop(column: HTMLElement): void {
  const cells = getCells(column);
  const selected = cells.findIndex((cell) => cell.hasAttribute('data-selected'));
  if (selected < 0 || !canLoop(column)) return;
  const height = cells[0]!.offsetHeight;
  setTurn(column, selected - Math.floor(cells.length / 2));
  column.scrollTop = Math.floor(cells.length / 2) * height - (column.clientHeight - height) / 2;
}

/** Marks the columns for snapping and looping, and keeps what they do up to date. */
export function syncColumnLoop(root: ParentNode, options: ColumnOptions): void {
  for (const column of root.querySelectorAll<HTMLElement>('[role=listbox].column:not(.slots)')) {
    column.toggleAttribute('data-snap', options.snap);
    column.toggleAttribute('data-loop', options.loop);
    // A new step draws other cells: all of them get their place again, or none keeps one.
    if (turns.has(column)) {
      if (options.loop && (canLoop(column) || !column.clientHeight)) setTurn(column, turns.get(column)!);
      else applyPageOrder(column);
    }
    const state = states.get(column);
    if (state) state.options = options;
    else if (options.loop || options.select) {
      const added: ColumnState = { options, armed: false };
      states.set(column, added);
      loadColumnListeners(column, added);
    }
  }
}
