/** Sets aria-busy on the grid. A busy grid keeps its content but tells assistive technology it is changing. */
export function setGridBusy(grid: HTMLElement, busy: boolean): void {
  if (busy) grid.setAttribute('aria-busy', 'true');
  else grid.removeAttribute('aria-busy');
}

export interface BusyTracker {
  /** Marks one task as started and returns a function that ends it. */
  begin(): () => void;
  readonly pending: number;
  dispose(): void;
}

/**
 * Tracks overlapping loads. The grid becomes busy only after `showAfter` ms (so quick loads do not
 * flash) and stays busy for at least `minVisible` ms once shown.
 */
export function createBusyTracker(
  grid: HTMLElement,
  options: {
    showAfter?: number;
    minVisible?: number;
    onChange?: (busy: boolean) => void;
  } = {},
): BusyTracker {
  const showAfter = options.showAfter ?? 150;
  const minVisible = options.minVisible ?? 300;
  let pending = 0;
  let shownAt: number | undefined;
  let showTimer: ReturnType<typeof setTimeout> | undefined;
  let hideTimer: ReturnType<typeof setTimeout> | undefined;
  const apply = (busy: boolean) => {
    setGridBusy(grid, busy);
    options.onChange?.(busy);
  };
  return {
    get pending() {
      return pending;
    },
    begin() {
      pending++;
      clearTimeout(hideTimer);
      if (pending === 1 && shownAt === undefined) {
        showTimer = setTimeout(() => {
          shownAt = Date.now();
          apply(true);
        }, showAfter);
      }
      let ended = false;
      return () => {
        if (ended) return;
        ended = true;
        pending--;
        if (pending > 0) return;
        clearTimeout(showTimer);
        if (shownAt === undefined) return;
        const wait = Math.max(0, minVisible - (Date.now() - shownAt));
        hideTimer = setTimeout(() => {
          shownAt = undefined;
          apply(false);
        }, wait);
      };
    },
    dispose() {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
      setGridBusy(grid, false);
    },
  };
}
