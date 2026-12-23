/** F06/F07: the key a cell render depends on; equal keys skip the render. */
export interface CellState {
  selected?: boolean;
  inRange?: boolean;
  disabled?: boolean;
  focused?: boolean;
  today?: boolean;
  hovered?: boolean;
}

/** Returns a compact string key built from the flags of a cell state. */
export const getCellStateKey = (s: CellState): string =>
  [s.selected, s.inRange, s.disabled, s.focused, s.today, s.hovered]
    .map((v) => (v ? 1 : 0))
    .join('');


/** Creates a cell renderer that memoizes its output per cell state. */
export function createCellRenderer(
  render: (date: string, key: string) => string,
  memoize = true,
) {
  const keys = new Map<string, string>();
  const out = new Map<string, string>();
  const counts = new Map<string, number>();
  return {
    update(date: string, state: CellState) {
      const key = getCellStateKey(state);
      if (memoize && keys.get(date) === key) return out.get(date)!;
      keys.set(date, key);
      counts.set(date, (counts.get(date) ?? 0) + 1);
      const html = render(date, key);
      out.set(date, html);
      return html;
    },
    renders: (date: string) => counts.get(date) ?? 0,
    total: () => [...counts.values()].reduce((a, b) => a + b, 0),
    reset: () => counts.clear(),
  };
}


/** F07: a renderer honours the contract when equal keys give equal output. */
export function isPureRenderer(
  render: (date: string, key: string) => string,
): boolean {
  return render('2024-03-15', '000000') === render('2024-03-15', '000000');
}


/** F08: only the cells whose preview state changed need an update. */
export function getChangedPreviewCells(
  dates: readonly string[],
  anchor: string,
  prevHover: string | undefined,
  nextHover: string | undefined,
): string[] {
  const inside = (d: string, h: string | undefined) => {
    if (!h) return false;
    const [lo, hi] = [anchor, h].sort();
    return d >= lo! && d <= hi!;
  };
  return dates.filter((d) => inside(d, prevHover) !== inside(d, nextHover));
}


/** F09: collapses many events into one handler call per frame. */
export function createFrameCoalescer<T>(
  handler: (latest: T) => void,
  schedule: (cb: () => void) => void,
) {
  let pending: { value: T } | undefined;
  return (value: T) => {
    const first = !pending;
    pending = { value };
    if (first)
      schedule(() => {
        const p = pending!;
        pending = undefined;
        handler(p.value);
      });
  };
}


/** F10/F13: month indexes to mount for a scroll position, plus placeholder counts. */
export function getVisibleMonthWindow(
  scrollTop: number,
  viewport: number,
  itemHeight: number,
  overscan: number,
  total: number,
) {
  const first = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const last = Math.min(
    total - 1,
    Math.ceil((scrollTop + viewport) / itemHeight) + overscan - 1,
  );
  return {
    first,
    last,
    placeholdersBefore: first,
    placeholdersAfter: total - 1 - last,
  };
}


/** F11/F12: offset of a month using measured heights where known, estimates elsewhere. */
export function getMonthOffset(
  index: number,
  measured: Record<number, number>,
  estimate: number,
): number {
  let y = 0;
  for (let i = 0; i < index; i++) y += measured[i] ?? estimate;
  return y;
}


/** F11: scroll correction when a month above the viewport is measured. */
export const getScrollAnchorDelta = (estimate: number, actual: number): number =>
  actual - estimate;
