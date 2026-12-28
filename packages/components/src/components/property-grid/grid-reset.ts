/** `resetAll`: what would go back, the confirmation, and one event. */
import { hasDeclaredDefault } from './defaults.js';
import { getState } from './grid-state.js';
import { getRegion } from './binding.js';
import { applyRows } from './reset.js';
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

/** Writes the plan back as one step, and tells once. */
function applyPlan(context: GridContext, target: Target): boolean {
  const { rows, skipped } = getResetPlan(context, target);
  const restore = target === 'original' ? applyRevert : applyDefault;
  const { paths, isDone } = applyRows(context, rows, restore);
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
  return isDone;
}

const asking = new WeakSet<WarPropertyGrid>();

/** Resets the whole grid, after the confirmation when one is asked. */
export function applyGridReset(
  context: GridContext,
  options: WarPropertyResetAll = {},
): boolean | Promise<boolean> {
  const { host } = context;
  if (host.readOnly || asking.has(host)) return false;
  const { target, confirm = host.confirmReset } = options;
  if (!confirm) return applyPlan(context, target);
  const { rows } = getResetPlan(context, target);
  // A key set to its default loses nothing: it is not counted or asked.
  const paths = rows
    .filter((row) => !row.removable || row.nonDefault || row.dirty)
    .map((row) => row.path.join('.'));
  if (!paths.length) return rows.length ? applyPlan(context, target) : true;
  const before = getState(host).baselines;
  asking.add(host);
  return resolveConfirm(context, confirm, paths, target)
    .then((isAccepted) => {
      // Other data arrived while the question was open: leave it alone.
      const isSame = getState(host).baselines === before;
      if (!isAccepted || !isSame || !host.isConnected) return false;
      return applyPlan(context, target);
    })
    .finally(() => asking.delete(host));
}
