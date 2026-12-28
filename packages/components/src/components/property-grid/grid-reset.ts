/** `resetAll`: what would go back, the confirmation, and one event. */
import { hasDeclaredDefault } from './defaults.js';
import { getState } from './grid-state.js';
import { applyUndoable } from './unrecorded-reset.js';
import { getRegion } from './binding.js';
import { applyAllowedRows } from './reset.js';
import { applyGuardedReset } from './reset-guard.js';
import type { Outcome } from './property-commit.js';
import { applyRevert } from './row-reset.js';
import { applyDefault } from './apply-default.js';
import type { PropertyRow } from './property-rows.js';
import type { WarPropertyResetAll } from './reset-types.js';
import { getAllRows, type GridContext } from './features/grid.js';
import type { WarPropertyGrid } from './war-property-grid.js';

type Target = WarPropertyResetAll['target'];

/** True when this row is one that the target puts back. */
function isWanted(row: PropertyRow, target: Target): boolean {
  if (target === 'original') return row.dirty === true;
  const isAway = target === 'default' ? row.nonDefault : row.changed;
  return !!isAway || row.removable === true;
}

/** The rows that would go back, and the read-only ones left as they are. */
export function getResetPlan(context: GridContext, target: Target) {
  const rows: PropertyRow[] = [];
  const skipped: string[] = [];
  const picked: string[] = [];
  for (const row of getAllRows(context)) {
    if (picked.some((id) => row.id.startsWith(id))) continue;
    if (!isWanted(row, target)) continue;
    // An object goes back through its properties, unless it has a default.
    const isWhole = target && hasDeclaredDefault(row.descriptor);
    if (row.type === 'object' && !isWhole) continue;
    if (row.readOnly) {
      skipped.push(row.path.join('.'));
      continue;
    }
    picked.push(`${row.id.slice(0, -1)},`);
    rows.push(row);
  }
  return { rows, skipped };
}

/** Asks what `confirm` says; `true` opens the dialog of the library. */
async function resolveConfirm(
  context: GridContext,
  confirm: NonNullable<WarPropertyResetAll['confirm']>,
  paths: readonly string[],
  target: Target,
): Promise<boolean> {
  const count = paths.length;
  if (typeof confirm === 'function')
    return confirm({ count, paths, target: target ?? 'default' });
  const { warAlertDialog } =
    await import('../alert-dialog/alert-dialog-service.js');
  return warAlertDialog.confirm({
    heading: context.text('propertyGridResetConfirm', { count }),
    confirmLabel: context.text('propertyGridResetAll'),
    initialFocus: 'cancel',
    intent: 'warning',
    dedupeKey: context.host.id || undefined,
  });
}

/** Tells what a grid reset wrote and left, and says how much. */
function emitPlanDone(
  context: GridContext,
  target: Target,
  paths: readonly string[],
  skipped: readonly string[],
): void {
  if (paths.length && target !== 'original')
    context.emit('property-reset', { keys: paths });
  if (paths.length || skipped.length) {
    const asked = target ?? 'default';
    context.emit('grid-reset', { target: asked, paths, skipped });
  }
  if (paths.length) {
    const count = paths.length;
    const text = context.text('propertyGridResetDone', { count });
    getRegion(context.host).announce(text);
  }
}

/** Writes the plan back as one step, and tells once. */
function applyPlan(context: GridContext, target: Target): Outcome {
  const { rows, skipped } = getResetPlan(context, target);
  const restore = target === 'original' ? applyRevert : applyDefault;
  const asked = rows.map((row) => row.path);
  return applyGuardedReset(context, 'all', asked, (allowed) => {
    const label = context.text('propertyGridResetAll');
    const step = { label };
    const written = applyAllowedRows(context, rows, allowed, restore, step);
    emitPlanDone(context, target, written.paths, skipped);
    return written;
  });
}

const asking = new WeakSet<WarPropertyGrid>();

/** Resets the whole grid, after the confirmation when one is asked. */
export function applyGridReset(
  context: GridContext,
  options: WarPropertyResetAll = {},
): Outcome {
  const { host } = context;
  if (host.readOnly || asking.has(host)) return false;
  const { target, confirm = host.confirmReset, undoable } = options;
  const apply = () =>
    applyUndoable(context, undoable, () => applyPlan(context, target));
  if (!confirm) return apply();
  const { rows } = getResetPlan(context, target);
  // A key set to its default loses nothing: it is not counted or asked.
  const paths = rows
    .filter((row) => !row.removable || row.nonDefault || row.dirty)
    .map((row) => row.path.join('.'));
  if (!paths.length) return rows.length ? apply() : true;
  const before = getState(host).baselines;
  asking.add(host);
  return resolveConfirm(context, confirm, paths, target)
    .then((isAccepted) => {
      // Other data arrived while the question was open: leave it alone.
      const isSame = getState(host).baselines === before;
      if (!isAccepted || !isSame || !host.isConnected) return false;
      return apply();
    })
    .finally(() => asking.delete(host));
}
