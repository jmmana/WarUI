export interface PagerPlacement {
  readonly position?: 'top' | 'bottom' | 'both';
  readonly align?: 'start' | 'center' | 'end' | 'justify';
  readonly showReload?: boolean;
  readonly rtl?: boolean;
}

export interface PagerInstance {
  readonly where: 'top' | 'bottom';
  readonly justify: 'flex-start' | 'center' | 'flex-end' | 'space-between';
  /** Side of the physical edge that the logical `start` maps to. */
  readonly startEdge: 'left' | 'right';
  readonly reloadButton: boolean;
}

export function placePagers(options: PagerPlacement = {}): PagerInstance[] {
  const position = options.position ?? 'bottom';
  const align = options.align ?? 'justify';
  // Logical start/end in CSS already follow the direction, so flex-start is the start edge in RTL too.
  const justify =
    align === 'start'
      ? 'flex-start'
      : align === 'end'
        ? 'flex-end'
        : align === 'center'
          ? 'center'
          : 'space-between';
  const make = (where: 'top' | 'bottom'): PagerInstance => ({
    where,
    justify,
    startEdge: options.rtl ? 'right' : 'left',
    reloadButton: options.showReload ?? false,
  });
  return position === 'both' ? [make('top'), make('bottom')] : [make(position)];
}

export interface ReloadOptions {
  readonly fetchPage: (page: number) => Promise<void>;
  readonly selection: () => readonly string[];
  readonly rowsAfterReload: () => readonly string[];
  readonly restoreSelection: (ids: readonly string[]) => void;
  readonly onPagerReload?: (event: { page: number; ok: boolean }) => void;
}

/** Refetches the current page and keeps the selection of rows that are still there. */
export async function reloadPage(
  page: number,
  options: ReloadOptions,
): Promise<{ ok: boolean; kept: readonly string[]; error?: string }> {
  const before = options.selection();
  try {
    await options.fetchPage(page);
  } catch (error) {
    options.onPagerReload?.({ page, ok: false });
    return {
      ok: false,
      kept: before,
      error: error instanceof Error ? error.message : 'Reload failed',
    };
  }
  const kept = keepSelectionAfterReload(before, options.rowsAfterReload());
  options.restoreSelection(kept);
  options.onPagerReload?.({ page, ok: true });
  return { ok: true, kept };
}

/** Both pagers read one state, so they cannot disagree. */
export function syncPagers<T extends { page: number; pageSize: number }>(
  state: T,
  count: number,
): { page: number; pageSize: number }[] {
  return Array.from({ length: count }, () => ({
    page: state.page,
    pageSize: state.pageSize,
  }));
}

/** Selected ids that are still among the rows after a reload. */
export function keepSelectionAfterReload(
  selection: readonly string[],
  rowsAfterReload: readonly string[],
): string[] {
  const present = new Set(rowsAfterReload);
  return selection.filter((id) => present.has(id));
}
