export interface RefreshCellsParams {
  /** Rows to refresh, by node. Omit for every rendered row. */
  readonly rowNodes?: readonly { readonly id: string }[];
  /** Same as `rowNodes`, by id. Both lists are merged. */
  readonly rowIds?: readonly string[];
  /** Column ids to refresh. Omit for every column. */
  readonly columns?: readonly string[];
  /** Re-render even when the value compares equal. Defaults to false. */
  readonly force?: boolean;
}

export interface CellRefreshedEvent {
  readonly rowId: string;
  readonly columnId: string;
  readonly previousValue: unknown;
  readonly value: unknown;
}

export interface RedrawRowsParams {
  readonly rowNodes?: readonly { readonly id: string }[];
  readonly rowIds?: readonly string[];
}

export interface FocusedCell {
  readonly rowId: string;
  readonly columnId: string;
}

export interface CellRefresherOptions {
  /** Current value of a cell, read from the (possibly mutated) row object. */
  readonly getValue: (rowId: string, columnId: string) => unknown;
  /** Paints one changed cell. It must not move focus. */
  readonly renderCell: (event: CellRefreshedEvent) => void;
  /** Rebuilds one row element. */
  readonly redrawRow?: (rowId: string) => void;
  /** True while the cell has an open editor. Such a cell is left untouched. */
  readonly isEditing?: (rowId: string, columnId: string) => boolean;
  readonly getFocusedCell?: () => FocusedCell | undefined;
  readonly setFocusedCell?: (cell: FocusedCell) => void;
  readonly onCellRefreshed?: (event: CellRefreshedEvent) => void;
}

export interface CellRefresher {
  /** Records what a rendered cell currently shows. Call it from the renderer. */
  cellRendered(rowId: string, columnId: string, value: unknown): void;
  /** Forgets a row that left the DOM, so refreshing it is a no-op. */
  rowDetached(rowId: string): void;
  /** Returns the refreshed cells. Cells that are not rendered are skipped. */
  refreshCells(params?: RefreshCellsParams): readonly CellRefreshedEvent[];
  /** Rebuilds the row elements and keeps focus on the same cell. */
  redrawRows(params?: RedrawRowsParams): void;
  dispose(): void;
}

const same = (a: unknown, b: unknown): boolean => Object.is(a, b);

/** Detects in-place mutations of row objects on request. It never polls. */
export function createCellRefresher(
  options: CellRefresherOptions,
): CellRefresher {
  const rendered = new Map<string, Map<string, unknown>>();
  let disposed = false;
  const ids = (
    nodes: readonly { readonly id: string }[] | undefined,
    list: readonly string[] | undefined,
  ): readonly string[] | undefined =>
    nodes === undefined && list === undefined
      ? undefined
      : [...new Set([...(nodes ?? []).map((n) => n.id), ...(list ?? [])])];

  return {
    cellRendered(rowId, columnId, value) {
      if (disposed) return;
      let row = rendered.get(rowId);
      if (!row) rendered.set(rowId, (row = new Map<string, unknown>()));
      row.set(columnId, value);
    },
    rowDetached(rowId) {
      rendered.delete(rowId);
    },
    refreshCells(params = {}) {
      if (disposed) return [];
      const rowIds = ids(params.rowNodes, params.rowIds) ?? [
        ...rendered.keys(),
      ];
      const refreshed: CellRefreshedEvent[] = [];
      for (const rowId of rowIds) {
        const cells = rendered.get(rowId);
        if (!cells) continue;
        for (const [columnId, previousValue] of [...cells]) {
          if (params.columns && !params.columns.includes(columnId)) continue;
          if (options.isEditing?.(rowId, columnId)) continue;
          const value = options.getValue(rowId, columnId);
          if (params.force !== true && same(previousValue, value)) continue;
          cells.set(columnId, value);
          const event = { rowId, columnId, previousValue, value };
          options.renderCell(event);
          refreshed.push(event);
          options.onCellRefreshed?.(event);
        }
      }
      return refreshed;
    },
    redrawRows(params = {}) {
      if (disposed || !options.redrawRow) return;
      const rowIds = ids(params.rowNodes, params.rowIds) ?? [
        ...rendered.keys(),
      ];
      const focused = options.getFocusedCell?.();
      for (const rowId of rowIds) {
        const cells = rendered.get(rowId);
        if (!cells) continue;
        if (
          options.isEditing &&
          [...cells.keys()].some((c) => options.isEditing!(rowId, c))
        )
          continue;
        options.redrawRow(rowId);
        for (const columnId of cells.keys())
          cells.set(columnId, options.getValue(rowId, columnId));
      }
      if (focused && rowIds.includes(focused.rowId))
        options.setFocusedCell?.(focused);
    },
    dispose() {
      disposed = true;
      rendered.clear();
    },
  };
}
