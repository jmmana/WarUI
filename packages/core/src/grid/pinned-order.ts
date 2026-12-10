export interface PinnedColumn {
  readonly id: string;
  readonly pin?: 'left' | 'right';
}

/** Left pinned, then the scrolling columns, then right pinned. Each group keeps its own order. */
export function orderColumnsForReading(
  columns: readonly PinnedColumn[],
): PinnedColumn[] {
  const group = (pin: 'left' | 'right' | undefined) =>
    columns.filter((c) => c.pin === pin);
  return [...group('left'), ...group(undefined), ...group('right')];
}

/** Focus moves along the reading order. `aria-colindex` is the position in that order, 1-based. */
export function nextColumnInReadingOrder(
  columns: readonly PinnedColumn[],
  current: string,
  direction: 'next' | 'previous',
): { id: string; ariaColIndex: number } {
  const order = orderColumnsForReading(columns);
  const at = Math.max(
    0,
    order.findIndex((c) => c.id === current),
  );
  const target = Math.min(
    Math.max(at + (direction === 'next' ? 1 : -1), 0),
    order.length - 1,
  );
  return { id: order[target]!.id, ariaColIndex: target + 1 };
}
