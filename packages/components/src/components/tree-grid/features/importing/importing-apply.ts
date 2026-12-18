import type { WarTreeGrid } from '../../war-tree-grid.js';
import type { Plan, TreeImportOptions } from './importing-types.js';

/** Replaces the grid data with the planned rows. */
function applyImportReplacement(
  grid: WarTreeGrid,
  plan: Plan,
  o: TreeImportOptions,
): void {
  const g = grid as unknown as {
    data: unknown;
    model: { opt: Record<string, unknown> };
  };
  const rep = plan.report;
  const idName = o.idField ?? 'id';
  const kidsName =
    (g.model.opt['childrenField'] as string | undefined) ?? 'children';
  const flatMode = g.model.opt['dataMode'] === 'flat';
  if (flatMode) {
    const pf =
      (g.model.opt['parentIdField'] as string | undefined) ?? 'parentId';
    g.data = plan.rows.map((r) => ({
      ...r.data,
      [idName]: r.id,
      [pf]: r.parentId,
    }));
  } else {
    const byId = new Map<string, Record<string, unknown>>();
    const roots: Record<string, unknown>[] = [];
    for (const r of plan.rows) {
      const obj: Record<string, unknown> = { ...r.data, [idName]: r.id };
      byId.set(r.id, obj);
      const p = r.parentId ? byId.get(r.parentId) : undefined;
      if (p) ((p[kidsName] ??= []) as unknown[]).push(obj);
      else roots.push(obj);
    }
    g.data = roots;
  }
  rep.inserted = plan.rows.length;
}

/** Merges or appends the planned rows through grid transactions. */
function applyImportMerge(
  grid: WarTreeGrid,
  plan: Plan,
  o: TreeImportOptions,
  mode: 'merge' | 'append',
): void {
  const rep = plan.report;
  const idName = o.idField ?? 'id';
  const incoming = new Set(plan.rows.map((r) => r.id));
  for (const r of plan.rows) {
    const existing = grid.getNodeById(r.id);
    if (existing && mode === 'merge') {
      grid.applyTransaction({
        update: [
          { ...(existing.row as object), ...r.data, [idName]: r.id },
        ],
      });
      rep.updated++;
    } else if (existing) {
      rep.skipped++;
      rep.issues.push({
        line: r.line,
        field: idName,
        value: r.id,
        code: 'duplicate-id',
        message: `"${r.id}" already exists`,
      });
    } else {
      grid.applyTransaction({
        add: [{ ...r.data, [idName]: r.id }],
        ...(r.parentId ? { parentId: r.parentId } : {}),
      });
      rep.inserted++;
    }
  }
  if (mode === 'merge' && o.deleteMissing) {
    const gone = grid
      .findNodes(() => true)
      .map((n) => n.id)
      .filter((id) => !incoming.has(id));
    if (gone.length) grid.applyTransaction({ remove: gone });
  }
}

/** Writes the plan into the grid and marks the report as applied. */
export async function applyImportPlan(
  grid: WarTreeGrid,
  plan: Plan,
  o: TreeImportOptions,
): Promise<void> {
  const mode = o.mode ?? 'replace';
  if (mode === 'replace') applyImportReplacement(grid, plan, o);
  else applyImportMerge(grid, plan, o, mode);
  await grid.updateComplete;
  plan.report.applied = true;
}
