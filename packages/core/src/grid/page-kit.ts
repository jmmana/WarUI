/** Paging, row numbering, row heights, incremental loading and row moving. */

/** One-based page text to a clamped zero-based index, or undefined when it is not a whole number. */
export function parsePageJump(
  text: string,
  pageCount: number,
): number | undefined {
  if (!/^\s*-?\d+\s*$/.test(text) || pageCount < 1) return undefined;
  return Math.min(pageCount - 1, Math.max(0, Number(text) - 1));
}

/** Page to show after sort, filter or data changes. */
export function pageAfterDataChange(
  policy: 'first' | 'keep',
  pageIndex: number,
  totalRows: number,
  pageSize: number,
): number {
  if (policy === 'first') return 0;
  return Math.min(pageIndex, Math.max(0, Math.ceil(totalRows / pageSize) - 1));
}

/** `absolute` counts across pages, `display` restarts on each page. */
export function rowNumberOf(
  indexOnPage: number,
  page: { readonly pageIndex: number; readonly pageSize: number },
  mode: 'absolute' | 'display' = 'absolute',
): number {
  return (
    indexOnPage + 1 + (mode === 'absolute' ? page.pageIndex * page.pageSize : 0)
  );
}

export interface RowHeights<TRow> {
  getRowHeight(row: TRow): number;
  setRowHeight(rowId: string, height: number): void;
  resetRowHeights(): void;
}

/** Fixed, per-row and overridden row heights. */
export function createRowHeights<TRow>(options: {
  readonly getRowId: (row: TRow) => string | number;
  readonly rowHeight?: number;
  readonly getRowHeight?: (row: TRow) => number | undefined;
}): RowHeights<TRow> {
  const overrides = new Map<string, number>();
  return {
    getRowHeight: (row) =>
      overrides.get(String(options.getRowId(row))) ??
      options.getRowHeight?.(row) ??
      options.rowHeight ??
      34,
    setRowHeight: (rowId, height) => void overrides.set(rowId, height),
    resetRowHeights: () => overrides.clear(),
  };
}

/** Height that fits wrapped text, estimated from the column width. */
export function estimateRowHeight(
  text: string,
  width: number,
  options: {
    readonly charWidth?: number;
    readonly lineHeight?: number;
    readonly padding?: number;
    readonly minHeight?: number;
  } = {},
): number {
  const perLine = Math.max(
    1,
    Math.floor((width - 16) / (options.charWidth ?? 7.5)),
  );
  const lines = text
    .split('\n')
    .reduce(
      (sum, part) => sum + Math.max(1, Math.ceil(part.length / perLine)),
      0,
    );
  return Math.max(
    options.minHeight ?? 34,
    lines * (options.lineHeight ?? 18) + (options.padding ?? 14),
  );
}

export interface RowBatch<TRow> {
  readonly rows: readonly TRow[];
  /** Cursor of the next batch; null when there is no more data. */
  readonly nextCursor: string | null;
  readonly total?: number;
}

export interface IncrementalState<TRow> {
  readonly rows: readonly TRow[];
  readonly loading: boolean;
  readonly done: boolean;
  readonly total: number | undefined;
  readonly error: unknown;
}

export interface IncrementalRows<TRow> {
  getState(): IncrementalState<TRow>;
  /** Appends the next batch. Concurrent calls share one request. */
  loadMore(): Promise<void>;
  /** Loads more when the scroll position is within `threshold` px of the end. */
  onScroll(
    element: {
      readonly scrollTop: number;
      readonly clientHeight: number;
      readonly scrollHeight: number;
    },
    threshold?: number,
  ): Promise<void>;
}

/** Load-more, infinite scroll and cursor paging with an unknown total. */
export function createIncrementalRows<TRow>(
  load: (cursor: string | null) => Promise<RowBatch<TRow>>,
  onChange?: (state: IncrementalState<TRow>) => void,
): IncrementalRows<TRow> {
  let state: IncrementalState<TRow> = {
    rows: [],
    loading: false,
    done: false,
    total: undefined,
    error: undefined,
  };
  let cursor: string | null = null;
  let pending: Promise<void> | undefined;
  const set = (patch: Partial<IncrementalState<TRow>>) => {
    state = { ...state, ...patch };
    onChange?.(state);
  };
  const loadMore = () => {
    if (pending) return pending;
    if (state.done) return Promise.resolve();
    set({ loading: true, error: undefined });
    pending = load(cursor)
      .then(
        (batch) => {
          cursor = batch.nextCursor;
          set({
            rows: [...state.rows, ...batch.rows],
            loading: false,
            done: batch.nextCursor === null,
            total: batch.total,
          });
        },
        (error: unknown) => set({ loading: false, error }),
      )
      .finally(() => (pending = undefined));
    return pending;
  };
  return {
    getState: () => state,
    loadMore,
    onScroll: (element, threshold = 100) =>
      element.scrollHeight - element.scrollTop - element.clientHeight <=
      threshold
        ? loadMore()
        : Promise.resolve(),
  };
}

export interface BlockCache<TRow> {
  /** The row at an index, or undefined while its block loads. */
  getRow(index: number): TRow | undefined;
  /** Loads every block that covers [start, end). */
  ensure(start: number, end: number): Promise<void>;
  getCachedBlocks(): readonly number[];
}

/** Fixed-size blocks, loaded on demand and evicted least-recently-used. */
export function createBlockCache<TRow>(options: {
  readonly blockSize: number;
  readonly maxBlocksInCache: number;
  readonly load: (start: number, end: number) => Promise<readonly TRow[]>;
}): BlockCache<TRow> {
  const blocks = new Map<number, readonly TRow[]>();
  const loading = new Map<number, Promise<void>>();
  const touch = (block: number, rows: readonly TRow[]) => {
    blocks.delete(block);
    blocks.set(block, rows);
    for (const oldest of blocks.keys()) {
      if (blocks.size <= options.maxBlocksInCache) break;
      blocks.delete(oldest);
    }
  };
  const fetch = (block: number) => {
    const cached = blocks.get(block);
    if (cached) {
      touch(block, cached);
      return Promise.resolve();
    }
    let pending = loading.get(block);
    if (!pending) {
      const start = block * options.blockSize;
      pending = options
        .load(start, start + options.blockSize)
        .then((rows) => touch(block, rows))
        .finally(() => loading.delete(block));
      loading.set(block, pending);
    }
    return pending;
  };
  return {
    getRow: (index) =>
      blocks.get(Math.floor(index / options.blockSize))?.[
        index % options.blockSize
      ],
    async ensure(start, end) {
      const first = Math.floor(start / options.blockSize);
      const last = Math.floor(Math.max(start, end - 1) / options.blockSize);
      const wanted: Promise<void>[] = [];
      for (let block = first; block <= last; block += 1)
        wanted.push(fetch(block));
      await Promise.all(wanted);
    },
    getCachedBlocks: () => [...blocks.keys()],
  };
}

/** Moves rows as one block before or after a target, keeping their relative order. */
export function moveRowsById<TRow>(
  rows: readonly TRow[],
  getRowId: (row: TRow) => string | number,
  ids: readonly string[],
  targetId: string,
  position: 'before' | 'after' = 'before',
): readonly TRow[] {
  const moving = new Set(ids);
  if (moving.has(targetId)) return rows;
  const block = rows.filter((row) => moving.has(String(getRowId(row))));
  const rest = rows.filter((row) => !moving.has(String(getRowId(row))));
  const at = rest.findIndex((row) => String(getRowId(row)) === targetId);
  if (at < 0 || !block.length) return rows;
  rest.splice(at + (position === 'after' ? 1 : 0), 0, ...block);
  return rest;
}

export interface KeyboardRowMover {
  /** Space picks up or drops, arrows move, Escape cancels. Returns true when handled. */
  handleKey(key: string, rowId: string): boolean;
  getHeld(): string | undefined;
}

/** Keyboard alternative to dragging (WCAG 2.5.7), with announcements. */
export function createKeyboardRowMover(options: {
  readonly getOrder: () => readonly string[];
  readonly setOrder: (order: readonly string[]) => void;
  readonly announce: (message: string) => void;
}): KeyboardRowMover {
  let held: string | undefined;
  let original: readonly string[] = [];
  const position = (id: string) => options.getOrder().indexOf(id) + 1;
  return {
    getHeld: () => held,
    handleKey(key, rowId) {
      if (key === ' ') {
        if (held) {
          options.announce(`Row ${held} dropped at position ${position(held)}`);
          held = undefined;
        } else {
          held = rowId;
          original = options.getOrder();
          options.announce(
            `Row ${rowId} picked up at position ${position(rowId)}`,
          );
        }
        return true;
      }
      if (!held) return false;
      if (key === 'Escape') {
        options.setOrder(original);
        options.announce(`Move cancelled for row ${held}`);
        held = undefined;
        return true;
      }
      if (key !== 'ArrowUp' && key !== 'ArrowDown') return false;
      const order = [...options.getOrder()];
      const from = order.indexOf(held);
      const to = from + (key === 'ArrowUp' ? -1 : 1);
      if (from >= 0 && to >= 0 && to < order.length) {
        order.splice(from, 1);
        order.splice(to, 0, held);
        options.setOrder(order);
      }
      options.announce(`Row ${held} moved to position ${position(held)}`);
      return true;
    },
  };
}

export interface RowDrop {
  readonly rowIds: readonly string[];
  /** Row under the pointer, or undefined outside the rows. */
  readonly targetId: string | undefined;
  readonly position: 'before' | 'after';
  /** Text of an external draggable that is not a grid row. */
  readonly text: string;
}

const ROW_TYPE = 'application/x-wargrid-rows';

/**
 * Native drag and drop for rendered rows (`data-row-id`) of one element and
 * drops onto it. `onDrop` decides what changes. Returns a cleanup function.
 */
export function attachRowDrag(
  element: HTMLElement,
  options: {
    /** Rows that travel when this row is dragged, such as the whole selection. */
    readonly getDragIds?: (rowId: string) => readonly string[];
    readonly onDrop?: (drop: RowDrop) => void;
    readonly onDragStart?: (rowIds: readonly string[]) => void;
  } = {},
): () => void {
  const rowOf = (event: Event) =>
    (event.target as Element | null)?.closest?.<HTMLElement>('[data-row-id]') ??
    undefined;
  const arm = (event: Event) => {
    const row = rowOf(event);
    if (row) row.draggable = true;
  };
  const start = (event: DragEvent) => {
    const id = rowOf(event)?.dataset.rowId;
    if (!id || !event.dataTransfer) return;
    const ids = options.getDragIds?.(id) ?? [id];
    event.dataTransfer.setData(ROW_TYPE, JSON.stringify(ids));
    event.dataTransfer.setData('text/plain', ids.join(', '));
    options.onDragStart?.(ids);
  };
  const over = (event: DragEvent) => {
    if (options.onDrop) event.preventDefault();
  };
  const drop = (event: DragEvent) => {
    if (!options.onDrop || !event.dataTransfer) return;
    event.preventDefault();
    const row = rowOf(event);
    const raw = event.dataTransfer.getData(ROW_TYPE);
    let rowIds: string[] = [];
    try {
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) rowIds = parsed.map(String);
    } catch {
      /* foreign data under our type: ignore it */
    }
    const box = row?.getBoundingClientRect();
    options.onDrop({
      rowIds,
      targetId: row?.dataset.rowId,
      position:
        box && event.clientY > box.top + box.height / 2 ? 'after' : 'before',
      text: event.dataTransfer.getData('text/plain'),
    });
  };
  element.addEventListener('pointerdown', arm);
  element.addEventListener('dragstart', start);
  element.addEventListener('dragover', over);
  element.addEventListener('drop', drop);
  return () => {
    element.removeEventListener('pointerdown', arm);
    element.removeEventListener('dragstart', start);
    element.removeEventListener('dragover', over);
    element.removeEventListener('drop', drop);
  };
}

/** Slides rows from their old to their new place, unless reduced motion is preferred. */
export function animateRowMoves(
  element: HTMLElement,
  redraw: () => void,
  duration = 250,
): number {
  const view = element.ownerDocument.defaultView;
  const reduced = view?.matchMedia?.(
    '(prefers-reduced-motion: reduce)',
  ).matches;
  const rows = () =>
    [...element.querySelectorAll<HTMLElement>('[data-row-id]')].map(
      (row) =>
        [
          row.dataset.rowId ?? '',
          row,
          parseFloat(row.style.top || row.style.insetBlockStart) || 0,
        ] as const,
    );
  const before = new Map(rows().map(([id, , top]) => [id, top]));
  redraw();
  if (reduced) return 0;
  let moved = 0;
  for (const [id, row, top] of rows()) {
    const from = before.get(id);
    if (from === undefined || from === top) continue;
    moved += 1;
    row.animate?.(
      [{ transform: `translateY(${from - top}px)` }, { transform: 'none' }],
      { duration, easing: 'ease-out' },
    );
  }
  return moved;
}

/** `page=3&size=50&row=120` */
export function pageStateToQuery(state: {
  readonly pageIndex: number;
  readonly pageSize: number;
  readonly firstRow?: number;
}): string {
  const query = new URLSearchParams({
    page: String(state.pageIndex + 1),
    size: String(state.pageSize),
  });
  if (state.firstRow) query.set('row', String(state.firstRow));
  return query.toString();
}

/** Reads a page query, ignoring values that are not positive whole numbers. */
export function queryToPageState(query: string): {
  pageIndex?: number;
  pageSize?: number;
  firstRow?: number;
} {
  const params = new URLSearchParams(query);
  const read = (key: string) => {
    const value = Number(params.get(key));
    return Number.isSafeInteger(value) && value > 0 ? value : undefined;
  };
  const page = read('page');
  const size = read('size');
  const row = read('row');
  return {
    ...(page ? { pageIndex: page - 1 } : {}),
    ...(size ? { pageSize: size } : {}),
    ...(row ? { firstRow: row } : {}),
  };
}
