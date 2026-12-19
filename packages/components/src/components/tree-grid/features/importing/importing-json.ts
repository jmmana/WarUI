import { treeRead } from '../../tree-model.js';
import { treeText, type TreeImportRow } from '../../tree-io-core.js';
import { TreeImportError, type TreeImportOptions } from './importing-types.js';

/** Parses a JSON source and reports the line and column of a syntax error. */
export function parseImportJson(source: unknown): unknown {
  if (typeof source !== 'string') return source;
  try {
    return JSON.parse(source);
  } catch (e) {
    const msg = String((e as Error).message ?? e);
    let line = 1;
    let col = 1;
    const pos = /position (\d+)/.exec(msg);
    const lc = /line (\d+) column (\d+)/.exec(msg);
    if (lc) {
      line = Number(lc[1]);
      col = Number(lc[2]);
    } else if (pos) {
      const before = source.slice(0, Number(pos[1]));
      line = before.split('\n').length;
      col = Number(pos[1]) - before.lastIndexOf('\n');
    }
    throw new TreeImportError('parse-error', msg, line, col);
  }
}

/** Detects whether the JSON items are nested or a flat parent id list. */
function resolveImportShape(
  list: unknown[],
  o: TreeImportOptions,
): 'nested' | 'flat' {
  const key = o.childrenKey ?? 'children';
  const parentName = o.parentIdField ?? 'parentId';
  return o.shape && o.shape !== 'auto'
    ? o.shape
    : list.some((x) => Array.isArray(treeRead(x, key)))
      ? 'nested'
      : list.some(
            (x) => x && typeof x === 'object' && parentName in (x as object),
          )
        ? 'flat'
        : 'nested';
}

/** Renames the fields of one item with the field map and drops the children. */
function formatImportItem(
  item: Record<string, unknown>,
  key: string,
  o: TreeImportOptions,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(item)) {
    if (k === key || k === '_meta') continue;
    out[o.fieldMap?.[k] ?? k] = v;
  }
  return out;
}

/** Reads a flat list of items that carry their own parent id. */
function parseFlatRecords(
  list: unknown[],
  o: TreeImportOptions,
): TreeImportRow[] {
  const key = o.childrenKey ?? 'children';
  const idName = o.idField ?? 'id';
  const parentName = o.parentIdField ?? 'parentId';
  const records: TreeImportRow[] = [];
  let line = 0;
  for (const item of list as Record<string, unknown>[]) {
    line++;
    const d = formatImportItem(item, key, o);
    const id = d[idName];
    const parent = d[parentName];
    delete d[parentName];
    delete d[idName];
    records.push({
      line,
      ...(id !== undefined && id !== null ? { id: treeText(id) } : {}),
      parentId:
        parent === undefined || parent === null || parent === ''
          ? null
          : treeText(parent),
      data: d,
    });
  }
  return records;
}

/** Reads nested items, walking the children key depth first. */
function parseNestedRecords(
  list: unknown[],
  o: TreeImportOptions,
): TreeImportRow[] {
  const key = o.childrenKey ?? 'children';
  const idName = o.idField ?? 'id';
  const records: TreeImportRow[] = [];
  let line = 0;
  const walk = (items: unknown[], parentId: string | null) => {
    for (const item of items as Record<string, unknown>[]) {
      line++;
      const d = formatImportItem(item, key, o);
      const raw = d[idName];
      const id =
        raw !== undefined && raw !== null ? treeText(raw) : `import-${line}`;
      delete d[idName];
      records.push({ line, id, parentId, data: d });
      const kids = item[key];
      if (Array.isArray(kids)) walk(kids, id);
    }
  };
  walk(list, null);
  return records;
}

/** Turns parsed JSON into import records and the detected shape. */
export function parseJsonRecords(
  data: unknown,
  o: TreeImportOptions,
): { records: TreeImportRow[]; shape: 'nested' | 'flat' } {
  const list = Array.isArray(data) ? data : [data];
  const shape = resolveImportShape(list, o);
  const records =
    shape === 'flat' ? parseFlatRecords(list, o) : parseNestedRecords(list, o);
  return { records, shape };
}
