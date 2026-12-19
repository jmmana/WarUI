import type { TreeImportIssue, TreeImportRow } from '../../tree-io-core.js';
import type { WarTreeGrid } from '../../war-tree-grid.js';
import { resolveImportRecord } from './importing-coerce.js';
import { resolveImportColumns } from './importing-context.js';
import type {
  Plan,
  Resolved,
  TreeImportOptions,
  TreeImportReport,
} from './importing-types.js';

interface PlanState {
  aborted: boolean;
}

/** Coerces every record and returns the ones skipped as invalid. */
function resolveImportCoercion(
  grid: WarTreeGrid,
  records: TreeImportRow[],
  o: TreeImportOptions,
  issues: TreeImportIssue[],
  raws: Record<string, string>[],
  state: PlanState,
): Set<TreeImportRow> {
  const defs = resolveImportColumns(grid);
  const mode = o.validation ?? 'skipInvalid';
  const skipped = new Set<TreeImportRow>();
  records.forEach((rec, i) => {
    if (state.aborted) return;
    const ok = resolveImportRecord(grid, rec, o, issues, defs, raws[i] ?? {});
    if (!ok) {
      if (mode === 'strict') state.aborted = true;
      else if (mode === 'skipInvalid') skipped.add(rec);
    }
  });
  return skipped;
}

/** Returns the parent id of a record, null for an orphan kept as root, undefined when rejected. */
function resolveImportParent(
  grid: WarTreeGrid,
  rec: TreeImportRow,
  o: TreeImportOptions,
  issues: TreeImportIssue[],
  byId: Set<string>,
): string | null | undefined {
  const parentId = rec.parentId ?? null;
  if (parentId === null || byId.has(parentId) || grid.getNodeById(parentId))
    return parentId;
  if (o.orphanPolicy !== 'reject') return null;
  issues.push({
    line: rec.line,
    field: o.parentIdField ?? 'parentId',
    value: parentId,
    code: 'orphan',
    message: `parent "${parentId}" does not exist`,
  });
  return undefined;
}

/** Gives every kept record an id and a parent, reporting duplicates and orphans. */
function resolveImportRows(
  grid: WarTreeGrid,
  kept: TreeImportRow[],
  o: TreeImportOptions,
  issues: TreeImportIssue[],
  state: PlanState,
): { rows: Resolved[]; parentOf: Map<string, string | null> } {
  const mode = o.validation ?? 'skipInvalid';
  const rows: Resolved[] = [];
  const seen = new Map<string, Resolved>();
  const byId = new Set(kept.map((r) => r.id).filter((x): x is string => !!x));
  const parentOf = new Map<string, string | null>();
  let n = 0;
  for (const rec of kept) {
    const id = rec.id ?? `import-${rec.line}-${n++}`;
    if (seen.has(id)) {
      issues.push({
        line: rec.line,
        field: o.idField ?? 'id',
        value: id,
        code: 'duplicate-id',
        message: `duplicate id "${id}"`,
      });
      if (mode === 'strict') state.aborted = true;
      continue;
    }
    const parentId = resolveImportParent(grid, rec, o, issues, byId);
    if (parentId === undefined) {
      if (mode === 'strict') state.aborted = true;
      continue;
    }
    parentOf.set(id, parentId);
    const r: Resolved = {
      id,
      parentId,
      level: 0,
      data: rec.data,
      line: rec.line,
    };
    seen.set(id, r);
    rows.push(r);
  }
  return { rows, parentOf };
}

/** Drops the rows whose parent links form a cycle and reports them. */
function resolveImportCycles(
  rows: Resolved[],
  parentOf: Map<string, string | null>,
  o: TreeImportOptions,
  issues: TreeImportIssue[],
  state: PlanState,
): Resolved[] {
  const mode = o.validation ?? 'skipInvalid';
  // cycles
  const cyc = new Set<string>();
  for (const r of rows) {
    const trail = new Set<string>([r.id]);
    let p = parentOf.get(r.id) ?? null;
    while (p && parentOf.has(p)) {
      if (trail.has(p)) {
        cyc.add(r.id);
        break;
      }
      trail.add(p);
      p = parentOf.get(p) ?? null;
    }
  }
  let clean = rows;
  if (cyc.size) {
    for (const r of rows)
      if (cyc.has(r.id))
        issues.push({
          line: r.line,
          field: o.parentIdField ?? 'parentId',
          value: r.parentId,
          code: 'cycle',
          message: 'parent links form a cycle',
        });
    clean = rows.filter((r) => !cyc.has(r.id));
    if (mode === 'strict') state.aborted = true;
  }
  return clean;
}

/** Orders rows parents first, keeps source order and computes the levels. */
function computeImportOrder(clean: Resolved[]): Resolved[] {
  // order parents before children and compute levels
  const idx = new Map(clean.map((r) => [r.id, r] as const));
  const ordered: Resolved[] = [];
  const done = new Set<string>();
  const visit = (r: Resolved) => {
    if (done.has(r.id)) return;
    done.add(r.id);
    const p = r.parentId ? idx.get(r.parentId) : undefined;
    if (p) {
      visit(p);
      r.level = p.level + 1;
    }
    ordered.push(r);
  };
  for (const r of clean) visit(r);
  // keep children after parents but preserve source order within a parent
  const kids = new Map<string | null, Resolved[]>();
  for (const r of ordered) {
    const key = r.parentId && idx.has(r.parentId) ? r.parentId : null;
    (kids.get(key) ?? kids.set(key, []).get(key)!).push(r);
  }
  const dfs: Resolved[] = [];
  const walk = (key: string | null) => {
    for (const r of kids.get(key) ?? []) {
      dfs.push(r);
      walk(r.id);
    }
  };
  walk(null);
  return dfs;
}

/** Validates the records and resolves them into an ordered import plan. */
export function computeImportPlan(
  grid: WarTreeGrid,
  records: TreeImportRow[],
  o: TreeImportOptions,
  extra: Partial<TreeImportReport>,
  raws: Record<string, string>[] = [],
): Plan {
  const issues: TreeImportIssue[] = [];
  const state: PlanState = { aborted: false };
  const skipped = resolveImportCoercion(grid, records, o, issues, raws, state);
  const kept = records.filter((r) => !skipped.has(r));
  const { rows, parentOf } = resolveImportRows(grid, kept, o, issues, state);
  const clean = resolveImportCycles(rows, parentOf, o, issues, state);
  const dfs = computeImportOrder(clean);
  const errorLines = new Set(issues.map((i) => i.line));
  const report: TreeImportReport = {
    inserted: 0,
    updated: 0,
    skipped: records.length - dfs.length,
    errors: errorLines.size,
    issues,
    applied: false,
    aborted: state.aborted,
    ...extra,
  };
  return { rows: state.aborted ? [] : dfs, report };
}
