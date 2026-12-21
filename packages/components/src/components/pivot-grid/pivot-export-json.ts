import type { WarPivotGridExportTable, WarPivotGridJsonOptions, WarPivotGridExportRow, WarPivotGridRowKind } from './pivot-export-types.js';

// JSON

/** Node of the tree shape of the JSON export. */
interface JsonTreeNode {
  label: string;
  kind: WarPivotGridRowKind;
  values: (string | number | null)[];
  children: JsonTreeNode[];
}

/** One cell per value, with its row path, column path and field. */
function createFlatCells(
  t: WarPivotGridExportTable,
  rows: readonly WarPivotGridExportRow[],
): object {
  const cols = t.headers.length
    ? (t.headers[t.headers.length - 1] ?? []).slice(t.labelCols)
    : [];
  const colPaths = cols.map((_c, i) =>
    t.headers.map((h) => h[t.labelCols + i] ?? '').filter(Boolean),
  );
  const list: object[] = [];
  for (const r of rows)
    r.values.forEach((value, i) =>
      list.push({
        rowPath: r.path,
        columnPath: colPaths[i] ?? [],
        field: t.fieldIds[r.valueIdx[i] ?? 0] ?? '',
        value,
        kind: r.kind,
      }),
    );
  return { cells: list };
}

/** Rows nested by their path, parents created on demand. */
function createTreeRows(rows: readonly WarPivotGridExportRow[]): object {
  const roots: JsonTreeNode[] = [];
  const byPath = new Map<string, JsonTreeNode>();
  const ensure = (path: readonly string[]): JsonTreeNode => {
    const key = path.join('\u0000');
    const have = byPath.get(key);
    if (have) return have;
    const node: JsonTreeNode = {
      label: path[path.length - 1] ?? '',
      kind: 'subtotal',
      values: [],
      children: [],
    };
    byPath.set(key, node);
    const parent = path.length > 1 ? ensure(path.slice(0, -1)) : undefined;
    (parent ? parent.children : roots).push(node);
    return node;
  };
  for (const r of rows) {
    if (!r.path.length) {
      roots.push({
        label: r.labels.find(Boolean) ?? '',
        kind: r.kind,
        values: r.values,
        children: [],
      });
      continue;
    }
    const node = ensure(r.path);
    node.kind = r.kind;
    node.values = r.values;
  }
  return { rows: roots };
}

/** Builds the JSON export in the requested shape. */
export function createJson(
  t: WarPivotGridExportTable,
  o: WarPivotGridJsonOptions,
  config: unknown,
  rows: readonly WarPivotGridExportRow[] = t.rows,
): object {
  const shape = o.shape ?? 'flat';
  if (shape === 'state') return config as object;
  const out =
    shape === 'flat'
      ? createFlatCells(t, rows)
      : shape === 'tree'
        ? createTreeRows(rows)
        : {};
  return o.includeConfig ? { config, ...out } : out;
}
