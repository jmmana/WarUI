import { aggregateGroup, type GridAggregator } from './aggregation.js';
import { GridConfigError, type GridApi } from './create-grid.js';
import { formatCellText } from './local-data.js';

export type PivotRowGroupDisplay = 'singleColumn' | 'multipleColumns';

/** Payload of `onPivotRowsChange`. */
export interface PivotRowsChange {
  readonly previous: readonly string[];
  readonly rows: readonly string[];
}

export interface PivotRowsColumnDef {
  readonly id: string;
  readonly enableRowGroup?: boolean;
  readonly enableValue?: boolean;
}

export interface PivotRowsValueDef {
  readonly columnId: string;
  /** Defaults to 'sum'. */
  readonly aggregate?: GridAggregator;
}

export interface PivotRowsOptions {
  readonly pivot?: {
    readonly rows?: readonly string[];
    readonly valueFields?: readonly PivotRowsValueDef[];
    /** Defaults to 'singleColumn'. */
    readonly rowGroupDisplay?: PivotRowGroupDisplay;
    /** Levels expanded by default. Defaults to 1. */
    readonly defaultExpandedDepth?: number;
    /** Label for null, undefined and empty values. Defaults to '(blank)'. */
    readonly blankLabel?: string;
  };
  readonly columns?: readonly PivotRowsColumnDef[];
  readonly onPivotRowsChange?: (event: PivotRowsChange) => void;
  readonly onWarning?: (message: string) => void;
}

export interface PivotRowNode {
  /** Stable key: JSON of the group path. */
  readonly key: string;
  readonly path: readonly string[];
  /** aria-level, 1 for top-level groups. */
  readonly level: number;
  readonly label: string;
  readonly parentKey: string | undefined;
  readonly hasChildren: boolean;
  readonly expanded: boolean;
  /** aria-setsize: siblings under the same parent. */
  readonly setSize: number;
  /** aria-posinset, 1-based. */
  readonly posInSet: number;
  readonly count: number;
  readonly values: Readonly<Record<string, number | undefined>>;
}

export interface PivotRowsColumn {
  readonly id: string;
  readonly header: string;
}

export interface PivotRows {
  readonly rows: readonly string[];
  getRowGroupDisplay(): PivotRowGroupDisplay;
  setRowGroupDisplay(display: PivotRowGroupDisplay): void;
  setPivotRows(ids: readonly string[]): void;
  /** Appends a field. A repeated field is rejected with a warning and returns false. */
  addPivotRow(id: string, index?: number): boolean;
  removePivotRow(id: string): boolean;
  setDefaultExpandedDepth(depth: number): void;
  /** Visible group rows in display order. */
  getPivotRowNodes(): readonly PivotRowNode[];
  getPivotRowColumns(): readonly PivotRowsColumn[];
  expandPivotRow(key: string): void;
  collapsePivotRow(key: string): void;
  expandAllPivotRows(): void;
  collapseAllPivotRows(): void;
  /** ArrowRight, ArrowLeft and Enter. Returns the key to focus next. */
  handleKey(
    key: string,
    nodeKey: string,
  ): { handled: boolean; focusKey?: string };
  onPivotRowsChange(listener: (event: PivotRowsChange) => void): () => void;
  dispose(): void;
}

interface Tree {
  key: string;
  path: string[];
  level: number;
  rows: object[];
  children: Tree[];
}

/** Hierarchical row zone of a pivot. It only reads the grid. */
export function createPivotRows<TRow extends object>(
  api: GridApi<TRow>,
  options: PivotRowsOptions = {},
): PivotRows {
  const known = new Set(api.getColumns().map((c) => c.id));
  const flags = new Map<string, PivotRowsColumnDef>();
  (options.columns ?? []).forEach((def, i) => {
    if (!known.has(def.id))
      throw new GridConfigError(
        `columns[${i}].id`,
        `unknown column "${def.id}"`,
      );
    flags.set(def.id, def);
  });
  const warn =
    options.onWarning ?? ((message: string) => console.warn(message));
  const check = (ids: readonly string[], path: string) => {
    const seen = new Set<string>();
    ids.forEach((id, i) => {
      if (!known.has(id))
        throw new GridConfigError(`${path}[${i}]`, `unknown column "${id}"`);
      if (flags.get(id)?.enableRowGroup !== true)
        throw new GridConfigError(
          `${path}[${i}]`,
          `column "${id}" does not allow enableRowGroup`,
        );
      if (seen.has(id))
        throw new GridConfigError(`${path}[${i}]`, `duplicate field "${id}"`);
      seen.add(id);
    });
  };
  const cfg = options.pivot ?? {};
  let fields: string[] = [...(cfg.rows ?? [])];
  check(fields, 'pivot.rows');
  const values = [...(cfg.valueFields ?? [])];
  values.forEach((v, i) => {
    if (!known.has(v.columnId))
      throw new GridConfigError(
        `pivot.valueFields[${i}]`,
        `unknown column "${v.columnId}"`,
      );
    if (flags.get(v.columnId)?.enableValue !== true)
      throw new GridConfigError(
        `pivot.valueFields[${i}]`,
        `column "${v.columnId}" does not allow enableValue`,
      );
  });
  let display: PivotRowGroupDisplay = cfg.rowGroupDisplay ?? 'singleColumn';
  const checkDisplay = (d: string) => {
    if (d !== 'singleColumn' && d !== 'multipleColumns')
      throw new GridConfigError(
        'rowGroupDisplay',
        'expected "singleColumn" or "multipleColumns"',
      );
  };
  checkDisplay(display);
  let depth = cfg.defaultExpandedDepth ?? 1;
  const checkDepth = (d: number) => {
    if (!Number.isSafeInteger(d) || d < 0)
      throw new GridConfigError(
        'defaultExpandedDepth',
        'expected a non-negative integer',
      );
  };
  checkDepth(depth);
  const blank = cfg.blankLabel ?? '(blank)';
  let open: Set<string> | undefined;
  const listeners = new Set<(event: PivotRowsChange) => void>();
  if (options.onPivotRowsChange) listeners.add(options.onPivotRowsChange);

  const build = (): Tree[] => {
    const group = (rows: object[], level: number, parent: string[]): Tree[] => {
      const id = fields[level - 1];
      if (id === undefined) return [];
      const buckets = new Map<string, object[]>();
      for (const row of rows) {
        const v = api.getCellValue(row as TRow, id);
        const label =
          v === null || v === undefined || v === '' ? blank : formatCellText(v);
        const list = buckets.get(label);
        if (list) list.push(row);
        else buckets.set(label, [row]);
      }
      return [...buckets].map(([label, members]) => {
        const path = [...parent, label];
        return {
          key: JSON.stringify(path),
          path,
          level,
          rows: members,
          children: group(members, level + 1, path),
        };
      });
    };
    return group([...api.getState().rows], 1, []);
  };
  const walk = (trees: Tree[], visit: (t: Tree) => void) => {
    for (const t of trees) {
      visit(t);
      walk(t.children, visit);
    }
  };
  const opened = (trees: Tree[]): Set<string> => {
    if (!open) {
      open = new Set();
      walk(trees, (t) => {
        if (t.children.length && t.level <= depth) open?.add(t.key);
      });
    }
    return open;
  };
  const notify = (previous: string[]) => {
    const event: PivotRowsChange = {
      previous: Object.freeze(previous),
      rows: Object.freeze([...fields]),
    };
    for (const l of [...listeners]) {
      try {
        l(event);
      } catch (error) {
        console.error(error);
      }
    }
  };
  const apply = (next: string[]) => {
    if (next.length === fields.length && next.every((f, i) => f === fields[i]))
      return;
    const previous = fields;
    fields = next;
    open = undefined;
    notify(previous);
  };
  const nodes = (): PivotRowNode[] => {
    const trees = build();
    const set = opened(trees);
    const out: PivotRowNode[] = [];
    const emit = (list: Tree[], parentKey: string | undefined) => {
      list.forEach((t, i) => {
        const vals: Record<string, number | undefined> = {};
        for (const v of values)
          vals[v.columnId] = aggregateGroup(
            t.rows,
            v.aggregate ?? 'sum',
            (row) => api.getCellValue(row as TRow, v.columnId),
          );
        const hasChildren = t.children.length > 0;
        const expanded = hasChildren && set.has(t.key);
        out.push({
          key: t.key,
          path: t.path,
          level: t.level,
          label: t.path[t.path.length - 1] ?? '',
          parentKey,
          hasChildren,
          expanded,
          setSize: list.length,
          posInSet: i + 1,
          count: t.rows.length,
          values: vals,
        });
        if (expanded) emit(t.children, t.key);
      });
    };
    emit(trees, undefined);
    return out;
  };
  const toggle = (key: string, want: boolean) => {
    const trees = build();
    const set = opened(trees);
    const matches: Tree[] = [];
    walk(trees, (node) => {
      if (node.key === key) matches.push(node);
    });
    const t = matches[0];
    if (!t || !t.children.length) return;
    if (want) set.add(key);
    else set.delete(key);
  };

  const controller: PivotRows = {
    get rows() {
      return fields;
    },
    getRowGroupDisplay: () => display,
    setRowGroupDisplay(next) {
      checkDisplay(next);
      display = next;
    },
    setPivotRows(ids) {
      check(ids, 'pivotRows');
      apply([...ids]);
    },
    addPivotRow(id, index) {
      if (fields.includes(id)) {
        warn(
          `Pivot row field "${id}" is already in the row zone and was ignored.`,
        );
        return false;
      }
      const next = [...fields];
      const at =
        index === undefined
          ? next.length
          : Math.min(Math.max(Math.trunc(index), 0), next.length);
      next.splice(at, 0, id);
      check(next, 'pivotRows');
      apply(next);
      return true;
    },
    removePivotRow(id) {
      if (!fields.includes(id)) return false;
      apply(fields.filter((f) => f !== id));
      return true;
    },
    setDefaultExpandedDepth(next) {
      checkDepth(next);
      depth = next;
      open = undefined;
    },
    getPivotRowNodes: nodes,
    getPivotRowColumns() {
      const val = values.map((v) => ({
        id: v.columnId,
        header: `${v.columnId} (${v.aggregate ?? 'sum'})`,
      }));
      if (display === 'singleColumn')
        return [{ id: 'group', header: fields.join(' / ') || 'Group' }, ...val];
      return [...fields.map((f) => ({ id: `level:${f}`, header: f })), ...val];
    },
    expandPivotRow: (key) => toggle(key, true),
    collapsePivotRow: (key) => toggle(key, false),
    expandAllPivotRows() {
      const trees = build();
      const set = new Set<string>();
      walk(trees, (t) => {
        if (t.children.length) set.add(t.key);
      });
      open = set;
    },
    collapseAllPivotRows() {
      open = new Set();
    },
    handleKey(key, nodeKey) {
      const list = nodes();
      const i = list.findIndex((n) => n.key === nodeKey);
      const node = list[i];
      if (!node) return { handled: false };
      if (key === 'ArrowRight') {
        if (!node.hasChildren) return { handled: true };
        if (!node.expanded) {
          toggle(nodeKey, true);
          return { handled: true, focusKey: nodeKey };
        }
        const next = list[i + 1];
        return { handled: true, focusKey: next ? next.key : nodeKey };
      }
      if (key === 'ArrowLeft') {
        if (node.expanded) {
          toggle(nodeKey, false);
          return { handled: true, focusKey: nodeKey };
        }
        return { handled: true, focusKey: node.parentKey ?? nodeKey };
      }
      if (key === 'Enter') {
        if (node.hasChildren) toggle(nodeKey, !node.expanded);
        return { handled: true, focusKey: nodeKey };
      }
      return { handled: false };
    },
    onPivotRowsChange(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispose() {
      listeners.clear();
    },
  };
  api.onDispose(() => controller.dispose());
  return controller;
}
