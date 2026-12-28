/** Locking and unlocking steps. */
import type { EditingController } from './editing-controller.js';
import { getLocked } from './lock.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

/** Locks or unlocks steps, the selected ones by default, as one edit. */
export function applyLock(
  editing: EditingController,
  host: WarWorkflowDesigner,
  isLocked: boolean,
  ids: readonly string[] = host.selectedIds,
): boolean {
  const locked = getLocked(host.flow);
  const chosen = host.flow.steps
    .filter((step) => ids.includes(step.id) && locked.has(step.id) !== isLocked)
    .map((step) => step.id);
  if (!chosen.length) return false;
  const steps = host.flow.steps.map((step) =>
    chosen.includes(step.id) ? { ...step, locked: isLocked } : step,
  );
  const next = { steps, connections: host.flow.connections };
  const key = isLocked ? 'workflowEdit_lock' : 'workflowEdit_unlock';
  const label = host.getText(key, { count: chosen.length });
  if (!editing.change(next, 'update', label)) return false;
  editing.tell(label);
  host.notify('lock-change', { ids: chosen, locked: isLocked });
  return true;
}

/** Locks the selected steps, or unlocks them when all are locked. */
export function toggleLock(
  editing: EditingController,
  host: WarWorkflowDesigner,
): void {
  const locked = getLocked(host.flow);
  const isAll = host.selectedIds.every((id) => locked.has(id));
  applyLock(editing, host, !isAll);
}
