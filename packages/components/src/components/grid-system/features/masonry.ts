/** Masonry: one-pixel rows, each cell spans as many rows as its height needs. */
export function pack(
  grid: HTMLElement,
  cells: HTMLElement[],
  masonry: boolean,
): void {
  if (!masonry) {
    for (const cell of cells) cell.removeAttribute('data-masonry');
    return;
  }
  const gap =
    parseFloat(getComputedStyle(grid).columnGap) ||
    parseFloat(getComputedStyle(grid).rowGap) ||
    0;
  grid.style.gridAutoRows = '1px';
  grid.style.rowGap = '0';
  for (const cell of cells) {
    if (cell.hidden) continue;
    cell.setAttribute('data-masonry', '');
    cell.style.alignSelf = 'start';
    const height = cell.getBoundingClientRect().height;
    cell.style.gridRow = `span ${Math.max(1, Math.ceil(height + gap))}`;
  }
}
