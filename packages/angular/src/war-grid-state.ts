import {
  DestroyRef,
  InjectionToken,
  inject,
  signal,
  type Signal,
} from '@angular/core';

/**
 * Minimal structural view of the headless grid state from
 * `@warlockcode/warui-core`. The real `GridState` is structurally
 * compatible.
 */
export interface GridStateLike<TRow extends object> {
  readonly rows: readonly TRow[];
  readonly selection: { readonly rowIds: readonly string[] };
  readonly query: {
    readonly sort: ReadonlyArray<{
      readonly columnId: string;
      readonly direction: 'asc' | 'desc';
    }>;
  };
  readonly focusedCell?:
    | { readonly rowId: string; readonly columnId: string }
    | undefined;
}

/**
 * Minimal structural view of the headless `GridApi` from
 * `@warlockcode/warui-core` that the signals layer needs. The real `GridApi`
 * is structurally compatible; importing it directly here would add a package
 * dependency the fixture compile cannot resolve.
 */
export interface GridApiLike<TRow extends object> {
  getState(): GridStateLike<TRow>;
  subscribe<T>(
    selector: (snapshot: GridStateLike<TRow>) => T,
    listener: (current: T, previous: T) => void,
  ): () => void;
  getRowById(id: string): { readonly data: TRow } | undefined;
  setSelection(rowIds: readonly string[]): void;
  onDispose(release: () => void): () => void;
}

/**
 * Token that holds the `GridApi` for the nearest `WarGridComponent` ancestor.
 * Use `injectWarGrid()` to consume it.
 * @internal
 */
export const WAR_GRID_API = new InjectionToken<{
  readonly gridApi: GridApiLike<object> | undefined;
}>('WAR_GRID_API');

/**
 * Injects the grid API exposed by the nearest ancestor `WarGridComponent`.
 * Returns `undefined` when no ancestor provides the token.
 */
export function injectWarGrid<
  TRow extends object = Record<string, unknown>,
>(): GridApiLike<TRow> | undefined {
  const ref = inject(WAR_GRID_API, { optional: true });
  return ref?.gridApi as GridApiLike<TRow> | undefined;
}

/**
 * Read-only signals derived from a grid API subscription.
 * Updated synchronously after each committed grid state change.
 *
 * ```ts
 * const state = new WarGridState(api, destroyRef);
 * const count = computed(() => state.selectedRows().length);
 * ```
 */
export class WarGridState<TRow extends object> {
  /** Currently selected rows as full row objects (preserves grid row order). */
  readonly selectedRows: Signal<readonly TRow[]>;
  /** Current sort descriptors — `[]` when no sort is active. */
  readonly sortModel: Signal<
    ReadonlyArray<{
      readonly columnId: string;
      readonly direction: 'asc' | 'desc';
    }>
  >;
  /** Number of rows in the current pipeline result. */
  readonly visibleRowCount: Signal<number>;
  /** Currently focused cell, or `undefined`. */
  readonly focusedCell: Signal<
    { readonly rowId: string; readonly columnId: string } | undefined
  >;

  constructor(api: GridApiLike<TRow>, destroyRef?: DestroyRef) {
    const snap = api.getState();

    // ── selectedRows ──────────────────────────────────────────────────────
    const selectedRowsSig = signal<readonly TRow[]>(
      resolveSelected(snap, api),
      { equal: shallowArrayEqual },
    );
    const unsubSelected = api.subscribe(
      (s: GridStateLike<TRow>) => s.selection.rowIds,
      () => selectedRowsSig.set(resolveSelected(api.getState(), api)),
    );
    this.selectedRows = selectedRowsSig.asReadonly();

    // ── sortModel ─────────────────────────────────────────────────────────
    const sortModelSig = signal<
      ReadonlyArray<{ columnId: string; direction: 'asc' | 'desc' }>
    >(resolveSortModel(snap), { equal: shallowArrayEqual });
    const unsubSort = api.subscribe(
      (s: GridStateLike<TRow>) => s.query.sort,
      () => sortModelSig.set(resolveSortModel(api.getState())),
    );
    this.sortModel = sortModelSig.asReadonly();

    // ── visibleRowCount ───────────────────────────────────────────────────
    const visibleCountSig = signal<number>(snap.rows.length);
    const unsubCount = api.subscribe(
      (s: GridStateLike<TRow>) => s.rows.length,
      (_: number, next: number) => visibleCountSig.set(next),
    );
    this.visibleRowCount = visibleCountSig.asReadonly();

    // ── focusedCell ───────────────────────────────────────────────────────
    const focusedCellSig = signal<
      { readonly rowId: string; readonly columnId: string } | undefined
    >(snap.focusedCell, { equal: focusEqual });
    const unsubFocus = api.subscribe(
      (s: GridStateLike<TRow>) => s.focusedCell,
      (
        _:
          | { readonly rowId: string; readonly columnId: string }
          | undefined,
        next: { readonly rowId: string; readonly columnId: string } | undefined,
      ) => focusedCellSig.set(next),
    );
    this.focusedCell = focusedCellSig.asReadonly();

    // ── cleanup ───────────────────────────────────────────────────────────
    const cleanup = () => {
      unsubSelected();
      unsubSort();
      unsubCount();
      unsubFocus();
    };
    if (destroyRef) {
      destroyRef.onDestroy(cleanup);
    } else {
      api.onDispose(cleanup);
    }
  }
}

/**
 * Creates a `WarGridState` from a grid API, subscribing signals and tying
 * cleanup to the current injection context's `DestroyRef`.
 *
 * Must be called inside an Angular injection context.
 */
export function createWarGridState<TRow extends object>(
  api: GridApiLike<TRow>,
): WarGridState<TRow> {
  return new WarGridState(api, inject(DestroyRef));
}

/**
 * A two-way selection bridge between an external signal store and the grid.
 * Reading reflects the grid's last committed selection; writing calls
 * `api.setSelection(ids)`. A re-entrancy guard prevents infinite loops.
 *
 * Works in zoneless applications — no RxJS dependency.
 */
export function createSelectionBridge<TRow extends object>(
  api: GridApiLike<TRow>,
  destroyRef: DestroyRef,
): {
  readonly selection: Signal<readonly string[]>;
  setSelection(ids: readonly string[]): void;
} {
  const selection = signal<readonly string[]>(
    api.getState().selection.rowIds,
    { equal: shallowArrayEqual },
  );

  let applying = false;
  const unsub = api.subscribe(
    (s: GridStateLike<TRow>) => s.selection.rowIds,
    (_: readonly string[], next: readonly string[]) => {
      if (applying) return;
      applying = true;
      try {
        selection.set(next);
      } finally {
        applying = false;
      }
    },
  );

  destroyRef.onDestroy(unsub);

  return {
    selection: selection.asReadonly(),
    setSelection(ids: readonly string[]) {
      selection.set(ids);
      if (!applying) {
        applying = true;
        try {
          api.setSelection(ids);
        } finally {
          applying = false;
        }
      }
    },
  };
}

// ── helpers ────────────────────────────────────────────────────────────────

function resolveSelected<TRow extends object>(
  state: GridStateLike<TRow>,
  api: GridApiLike<TRow>,
): readonly TRow[] {
  return state.selection.rowIds.flatMap((id: string) => {
    const node = api.getRowById(id);
    return node ? [node.data] : [];
  });
}

function resolveSortModel<TRow extends object>(
  state: GridStateLike<TRow>,
): ReadonlyArray<{ columnId: string; direction: 'asc' | 'desc' }> {
  return state.query.sort.map((s) => ({
    columnId: s.columnId,
    direction: s.direction,
  }));
}

function shallowArrayEqual<T>(a: readonly T[], b: readonly T[]): boolean {
  if (a === b) return true;
  if (a.length !== b.length) return false;
  return a.every((item, i) => item === b[i]);
}

function focusEqual(
  a: { rowId: string; columnId: string } | undefined,
  b: { rowId: string; columnId: string } | undefined,
): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return a.rowId === b.rowId && a.columnId === b.columnId;
}
