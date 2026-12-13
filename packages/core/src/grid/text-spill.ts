/** Computes how far text spills across empty neighbouring cells to the right (or left in RTL). */
export function computeGridTextSpill(
  cells: readonly string[],
  index: number,
  charsPerCell: number,
  direction: 'ltr' | 'rtl' = 'ltr',
) {
  const text = cells[index] ?? '';
  const needed = Math.max(0, Math.ceil(text.length / charsPerCell) - 1);
  const step = direction === 'ltr' ? 1 : -1;
  let spill = 0;
  while (
    spill < needed &&
    (cells[index + step * (spill + 1)] ?? undefined) === ''
  )
    spill++;
  return { spill, clipped: spill < needed };
}
