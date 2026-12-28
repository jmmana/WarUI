/** `resetAll`: what would go back, the confirmation, and one event. */
import { hasDeclaredDefault } from './defaults.js';
import { getState } from './grid-state.js';
import { isKept, isPartial } from './kept.js';
import { isUnset } from './unset.js';
import { getRegion } from './binding.js';
import { applyAllowedRows, applyWritten } from './reset.js';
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

/** True for an object added under a key the original did not have. */
const isNewObject = (context: GridContext, row: PropertyRow): boolean =>
  !!context.host.resetMode &&
  row.type === 'object' &&
  getState(context.host).baselines.every((copy) => isUnset(copy, row.path));

/** The rows that would go back, and the ones left as they are. */
export function getResetPlan(context: GridContext, target: Target) {
  const rows: PropertyRow[] = [];
  const skipped: string[] = [];
  const picked: string[] = [];
  for (const row of getAllRows(context)) {
    if (picked.some((id) => row.id.startsWith(id))) continue;
    if (!isWanted(row, target)) continue;
    // An object goes back through its properties, unless it has a default.
    const isWhole = target && hasDeclaredDefault(row.descriptor);
    const isNew = target === 'original' && isNewObject(context, row);
    if (row.type === 'object' && !isWhole && !isNew) continue;
    // A new object with something protected inside stays, and is listed.
    if (row.readOnly || (isNew && isPartial(context, row.path, 'all'))) {
      skipped.push(row.path.join('.'));
      picked.push(`${row.id.slice(0, -1)},`);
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
function applyPlan(
  context: GridContext,
  { target, undoable }: WarPropertyResetAll,
): Outcome {
  const { rows, skipped } = getResetPlan(context, target);
  const isToOriginal = target === 'original';
  const restore = isToOriginal ? applyRevert : applyDefault;
  const asked = rows.map((row) => row.path);
  const write = (allowed: string[][], left: readonly string[]) => {
    const label = context.text('propertyGridResetAll');
    const step = { label, kind: 'all' } as const;
    const done = applyAllowedRows(context, rows, allowed, restore, step);
    return applyWritten(done, ({ paths }) =>
      emitPlanDone(context, target, paths, left),
    );
  };
  const guard = { left: skipped, isToOriginal, undoable };
  return applyGuardedReset(context, 'all', asked, write, guard);
}

const asking = new WeakSet<WarPropertyGrid>();

/** Resets the whole grid, after the confirmation when one is asked. */
export function applyGridReset(
  context: GridContext,
  options: WarPropertyResetAll = {},
): Outcome {
  const { host } = context;
  if (host.readOnly || asking.has(host)) return false;
  const { target, confirm = host.confirmReset } = options;
  const apply = () => applyPlan(context, options);
  if (!confirm) return apply();
  const { rows } = getResetPlan(context, target);
  // A key set to its default loses nothing: it is not counted or asked.
  const open = rows.filter(
    (row) => !isKept(context, row.path, 'all', target === 'original'),
  );
  const paths = open
    .filter((row) => !row.removable || row.nonDefault || row.dirty)
    .map((row) => row.path.join('.'));
  // Nothing to ask about; the result still lists what is left.
  if (!paths.length) return apply();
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
