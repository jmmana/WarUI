export type SelectionKind = 'row' | 'column' | 'range';
export type SelectionComposition = 'coexist' | 'exclusive';
export type AxisMode = 'none' | 'single' | 'multiple';

export interface SelectionCompositionOptions {
  readonly selectionComposition?: SelectionComposition;
  readonly rowSelectionMode?: AxisMode;
  readonly columnSelectionMode?: AxisMode;
  readonly rangeSelectionMode?: AxisMode;
}

export interface ComposedCellRange {
  readonly r1: number;
  readonly c1: number;
  readonly r2: number;
  readonly c2: number;
}

export interface ComposedSelectionSnapshot {
  readonly rows: readonly string[];
  readonly columns: readonly string[];
  readonly ranges: readonly ComposedCellRange[];
}

export interface ComposedSelection {
  select(kind: 'row' | 'column', id: string): ComposedSelectionSnapshot;
  select(kind: 'range', range: ComposedCellRange): ComposedSelectionSnapshot;
  clear(kind?: SelectionKind): ComposedSelectionSnapshot;
  snapshot(): ComposedSelectionSnapshot;
}

export function createComposedSelection(
  options: SelectionCompositionOptions = {},
): ComposedSelection {
  const composition = options.selectionComposition ?? 'coexist';
  const mode: Record<SelectionKind, AxisMode> = {
    row: options.rowSelectionMode ?? 'multiple',
    column: options.columnSelectionMode ?? 'multiple',
    range: options.rangeSelectionMode ?? 'multiple',
  };
  let rows: string[] = [];
  let columns: string[] = [];
  let ranges: ComposedCellRange[] = [];
  const snapshot = (): ComposedSelectionSnapshot => ({
    rows: [...rows],
    columns: [...columns],
    ranges: [...ranges],
  });
  const clear = (kind?: SelectionKind): ComposedSelectionSnapshot => {
    if (!kind || kind === 'row') rows = [];
    if (!kind || kind === 'column') columns = [];
    if (!kind || kind === 'range') ranges = [];
    return snapshot();
  };
  const add = <T>(
    list: T[],
    item: T,
    m: AxisMode,
    same: (a: T) => boolean,
  ): T[] => {
    if (m === 'none') return list;
    if (list.some(same)) return list;
    return m === 'single' ? [item] : [...list, item];
  };
  function select(
    kind: SelectionKind,
    value: string | ComposedCellRange,
  ): ComposedSelectionSnapshot {
    if (mode[kind] === 'none') return snapshot();
    if (composition === 'exclusive') {
      for (const other of ['row', 'column', 'range'] as const)
        if (other !== kind) clear(other);
    }
    if (kind === 'row')
      rows = add(rows, value as string, mode.row, (a) => a === value);
    else if (kind === 'column')
      columns = add(columns, value as string, mode.column, (a) => a === value);
    else {
      const r = value as ComposedCellRange;
      ranges = add(
        ranges,
        r,
        mode.range,
        (a) => a.r1 === r.r1 && a.c1 === r.c1 && a.r2 === r.r2 && a.c2 === r.c2,
      );
    }
    return snapshot();
  }
  return { select, clear, snapshot };
}
