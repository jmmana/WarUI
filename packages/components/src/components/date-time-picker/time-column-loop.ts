/**
 * Looping and snapping time columns. A loop column keeps one button per value and turns
 * them with CSS `order`, so the page never holds more than the values themselves.
 */

/** How far each column is turned, in cells. */
const turns = new WeakMap<HTMLElement, number>();
const listened = new WeakSet<HTMLElement>();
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

/** Takes the cell in the middle of a stopped column. */
function handleSnapSelect(column: HTMLElement): void {
  const box = column.getBoundingClientRect();
  const middle = box.top + box.height / 2;
  const distance = (cell: HTMLElement): number => {
    const at = cell.getBoundingClientRect();
    return Math.abs(at.top + at.height / 2 - middle);
  };
  const cell = getCells(column).sort((a, b) => distance(a) - distance(b))[0];
  if (cell && !cell.hasAttribute('data-selected')) cell.click();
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

/** Marks the columns for snapping and looping and listens to their scrolling, once each. */
export function syncColumnLoop(root: ParentNode, options: { loop: boolean; snap: boolean; select: boolean }): void {
  for (const column of root.querySelectorAll<HTMLElement>('[role=listbox].column:not(.slots)')) {
    column.toggleAttribute('data-snap', options.snap);
    column.toggleAttribute('data-loop', options.loop);
    if (listened.has(column) || !(options.loop || options.select)) continue;
    listened.add(column);
    let timer: ReturnType<typeof setTimeout> | undefined;
    column.addEventListener(
      'scroll',
      () => {
        if (column.hasAttribute('data-loop')) handleLoopScroll(column);
        clearTimeout(timer);
        if (options.select) timer = setTimeout(() => handleSnapSelect(column), STOP_MS);
      },
      { passive: true },
    );
  }
}
