/** Next enabled index from `from` in a direction; -1 when none. Wraps only when asked (F07). */
export function multiSelectStep(
  from: number,
  count: number,
  delta: 1 | -1,
  disabledAt: (index: number) => boolean,
  wrap = false,
): number {
  if (count <= 0) return -1;
  let next = from < 0 && delta === -1 ? count - 1 : from + delta;
  for (let i = 0; i < count; i++) {
    if (next < 0 || next >= count) {
      if (!wrap) return -1;
      next = (next + count) % count;
    }
    if (!disabledAt(next)) return next;
    next += delta;
  }
  return -1;
}

/** First or last enabled index (Home, End). */
export function multiSelectEdge(
  count: number,
  end: 'first' | 'last',
  disabledAt: (index: number) => boolean,
): number {
  for (let n = 0; n < count; n++) {
    const i = end === 'first' ? n : count - 1 - n;
    if (!disabledAt(i)) return i;
  }
  return -1;
}

/** Rows a page moves: the fixed size when set, else the visible rows (F04). */
export function multiSelectPageStep(
  pageSize: number,
  visibleRows: number,
): number {
  return pageSize > 0 ? Math.floor(pageSize) : Math.max(1, visibleRows - 1);
}

/** Index a page key lands on: clamped, then moved to the nearest enabled option. */
export function multiSelectPageTarget(
  from: number,
  count: number,
  step: number,
  direction: 1 | -1,
  disabledAt: (index: number) => boolean,
): number {
  if (count <= 0) return -1;
  const raw = Math.min(
    count - 1,
    Math.max(
      0,
      (from < 0 ? (direction === 1 ? -1 : count) : from) + step * direction,
    ),
  );
  for (let d = 0; d < count; d++) {
    for (const i of [raw - d * direction, raw + d * direction])
      if (i >= 0 && i < count && !disabledAt(i)) return i;
  }
  return -1;
}

export type MultiSelectEscapeStage =
  'close' | 'clear-filter' | 'clear-selection' | 'none';

/** Which layer one Escape press undoes (F08). */
export function multiSelectEscapeStage(state: {
  open: boolean;
  query: string;
  selected: number;
  clearsSelection: boolean;
}): MultiSelectEscapeStage {
  if (state.open) return 'close';
  if (state.query !== '') return 'clear-filter';
  if (state.clearsSelection && state.selected > 0) return 'clear-selection';
  return 'none';
}

export type MultiSelectTagMove =
  { to: 'tag'; index: number } | { to: 'input' } | { to: 'stay' };

/** Where Left/Right goes from the input (index -1) or a tag; mirrored in RTL (F10, F22). */
export function multiSelectTagMove(
  key: 'ArrowLeft' | 'ArrowRight',
  index: number,
  count: number,
  rtl = false,
): MultiSelectTagMove {
  if (count <= 0) return { to: 'stay' };
  const toStart = (key === 'ArrowLeft') !== rtl;
  if (index < 0)
    return toStart ? { to: 'tag', index: count - 1 } : { to: 'stay' };
  if (toStart) return { to: 'tag', index: Math.max(0, index - 1) };
  return index >= count - 1 ? { to: 'input' } : { to: 'tag', index: index + 1 };
}

/** Focus target after removing the tag at `index` from `remaining + 1` tags (F11). */
export function multiSelectFocusAfterRemoval(
  index: number,
  remaining: number,
): MultiSelectTagMove {
  if (remaining <= 0) return { to: 'input' };
  return { to: 'tag', index: Math.min(index, remaining - 1) };
}

/** Whether an element lays out right to left. */
export function multiSelectIsRtl(el: Element): boolean {
  const own = el.closest('[dir]')?.getAttribute('dir');
  if (own === 'rtl' || own === 'ltr') return own === 'rtl';
  return (
    typeof getComputedStyle === 'function' &&
    getComputedStyle(el).direction === 'rtl'
  );
}
