import { aggregateGroup, type GridAggregator } from './aggregation.js';
import { GridConfigError, type GridApi } from './create-grid.js';
import { formatCellText } from './local-data.js';

/** Per-column permission flags for the pivot zones. All default to false. */
export interface PivotColumnDef {
  readonly id: string;
  readonly enablePivot?: boolean;
  readonly enableRowGroup?: boolean;
  readonly enableValue?: boolean;
}

export interface PivotValueDef {
  readonly columnId: string;
  /** Defaults to 'sum'. */
  readonly aggregate?: GridAggregator;
}

export type PivotZone = 'rowGroup' | 'value' | 'pivot';

/** Payload of `onPivotModeChange`. */
export interface PivotModeChange {
  readonly previous: boolean;
  readonly enabled: boolean;
}

export interface PivotRow {
  readonly key: readonly string[];
  readonly label: string;
  readonly count: number;
  readonly values: Readonly<Record<string, number | undefined>>;
}

export interface PivotModeOptions {
  readonly pivot?: {
    /** Defaults to false. */
    readonly enabled?: boolean;
    readonly rowFields?: readonly string[];
    readonly valueFields?: readonly PivotValueDef[];
    readonly pivotFields?: readonly string[];
    /** With every zone empty: one grand-total row (default) or no rows. */
    readonly emptyZones?: 'grandTotal' | 'empty';
  };
  readonly columns?: readonly PivotColumnDef[];
  readonly onPivotModeChange?: (event: PivotModeChange) => void;
  /** Called before the mode switches, so a host can commit or cancel an open editor. */
  readonly beforeToggle?: () => void;
}

export interface PivotMode {
  isPivotEnabled(): boolean;
  /** Switches the mode. A call that does not change it does nothing and fires no event. */
  setPivotEnabled(enabled: boolean): void;
  getRowFields(): readonly string[];
  getValueFields(): readonly PivotValueDef[];
  getPivotFields(): readonly string[];
  setRowFields(ids: readonly string[]): void;
  setValueFields(values: readonly PivotValueDef[]): void;
  setPivotFields(ids: readonly string[]): void;
  /** Summary rows while pivot mode is on, otherwise an empty list. The source rows are never changed. */
  getPivotRows(): readonly PivotRow[];
  /** Polite live-region text such as "Pivot mode on, 6 summary rows". */
  getAnnouncement(): string;
  onPivotModeChange(listener: (event: PivotModeChange) => void): () => void;
  dispose(): void;
}

const flagOf: Record<PivotZone, keyof PivotColumnDef> = {
  rowGroup: 'enableRowGroup',
  value: 'enableValue',
  pivot: 'enablePivot',
};

/**
 * Opt-in pivot mode. The module only reads the grid: flat rows, sort, scroll and
 * column definitions stay untouched, so switching off restores the flat view.
 */
export function createPivotMode<TRow extends object>(
  api: GridApi<TRow>,
  options: PivotModeOptions = {},
): PivotMode {
  const known = new Set(api.getColumns().map((c) => c.id));
  const flags = new Map<string, PivotColumnDef>();
  (options.columns ?? []).forEach((def, i) => {
    if (!known.has(def.id))
      throw new GridConfigError(
        `columns[${i}].id`,
        `unknown column "${def.id}"`,
      );
    flags.set(def.id, def);
  });
  const check = (zone: PivotZone, ids: readonly string[], path: string) => {
    ids.forEach((id, i) => {
      if (!known.has(id))
        throw new GridConfigError(`${path}[${i}]`, `unknown column "${id}"`);
      if (flags.get(id)?.[flagOf[zone]] !== true)
        throw new GridConfigError(
          `${path}[${i}]`,
          `column "${id}" does not allow ${flagOf[zone]}`,
        );
    });
  };
  const cfg = options.pivot ?? {};
  let rowFields: readonly string[] = [...(cfg.rowFields ?? [])];
  let valueFields: readonly PivotValueDef[] = [...(cfg.valueFields ?? [])];
  let pivotFields: readonly string[] = [...(cfg.pivotFields ?? [])];
  check('rowGroup', rowFields, 'pivot.rowFields');
  check(
    'value',
    valueFields.map((v) => v.columnId),
    'pivot.valueFields',
  );
  check('pivot', pivotFields, 'pivot.pivotFields');
  const emptyZones = cfg.emptyZones ?? 'grandTotal';
  let enabled = cfg.enabled === true;
  const listeners = new Set<(event: PivotModeChange) => void>();
  if (options.onPivotModeChange) listeners.add(options.onPivotModeChange);

  const mode: PivotMode = {
    isPivotEnabled: () => enabled,
    setPivotEnabled(next) {
      if (typeof next !== 'boolean')
        throw new GridConfigError('enabled', 'expected a boolean');
      if (next === enabled) return;
      options.beforeToggle?.();
      const previous = enabled;
      enabled = next;
      for (const l of [...listeners]) {
        try {
          l({ previous, enabled });
        } catch (error) {
          console.error(error);
        }
      }
    },
    getRowFields: () => rowFields,
    getValueFields: () => valueFields,
    getPivotFields: () => pivotFields,
    setRowFields(ids) {
      check('rowGroup', ids, 'rowFields');
      rowFields = [...ids];
    },
    setValueFields(values) {
      check(
        'value',
        values.map((v) => v.columnId),
        'valueFields',
      );
      valueFields = [...values];
    },
    setPivotFields(ids) {
      check('pivot', ids, 'pivotFields');
      pivotFields = [...ids];
    },
    getPivotRows() {
      if (!enabled) return [];
      const rows = api.getState().rows;
      if (!rows.length) return [];
      if (emptyZones === 'empty' && !rowFields.length && !valueFields.length)
        return [];
      const groups = new Map<string, { key: string[]; rows: TRow[] }>();
      for (const row of rows) {
        const key = rowFields.map((id) =>
          formatCellText(api.getCellValue(row, id)),
        );
        const id = JSON.stringify(key);
        const g = groups.get(id);
        if (g) g.rows.push(row);
        else groups.set(id, { key, rows: [row] });
      }
      return [...groups.values()].map(({ key, rows: members }) => {
        const values: Record<string, number | undefined> = {};
        for (const v of valueFields)
          values[v.columnId] = aggregateGroup(
            members,
            v.aggregate ?? 'sum',
            (row) => api.getCellValue(row, v.columnId),
          );
        return {
          key,
          label: key.length ? key.join(' / ') : 'Grand total',
          count: members.length,
          values,
        };
      });
    },
    getAnnouncement() {
      if (!enabled) return `Pivot mode off, ${api.getRowCount()} rows`;
      const n = mode.getPivotRows().length;
      return `Pivot mode on, ${n} summary ${n === 1 ? 'row' : 'rows'}`;
    },
    onPivotModeChange(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispose() {
      listeners.clear();
    },
  };
  api.onDispose(() => mode.dispose());
  return mode;
}
