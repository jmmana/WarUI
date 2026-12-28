/** Giving a step a size, from the handles or the keyboard. */
import type { WorkflowBounds } from '@warlockcode/warui-core/workflow-designer/types';
import type { EditingController } from './editing-controller.js';
import { getLocked } from './lock.js';
import { getStepName } from './texts.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

/** True when the user may resize this step now. */
export function isResizable(host: WarWorkflowDesigner, id: string): boolean {
  const step = host.flow.steps.find((item) => item.id === id);
  return Boolean(
    step &&
    host.options.resizable &&
    !host.isLocked &&
    step.resizable !== false &&
    !getLocked(host.flow).has(id),
  );
}

/** What the events of a resize say about a box. */
export function getSizeDetail(id: string, box: WorkflowBounds) {
  const { x, y, width, height } = box;
  return { id, size: { width, height }, position: { x, y } };
}

/** Keeps a new box as one edit; quick key presses become one entry. */
export function applySize(
  editing: EditingController,
  host: WarWorkflowDesigner,
  id: string,
  box: WorkflowBounds,
  mergeKey?: string,
): boolean {
  const step = host.flow.steps.find((item) => item.id === id);
  if (!step) return false;
  const { size, position } = getSizeDetail(id, box);
  const steps = host.flow.steps.map((item) =>
    item === step ? { ...item, size, position } : item,
  );
  const name = getStepName(step, host.types, host.getText);
  const label = host.getText('workflowEdit_resize', { name });
  const next = { steps, connections: host.flow.connections };
  if (!editing.change(next, 'update', label, mergeKey)) return false;
  host.notify('resize-end', { id, size, position });
  return true;
}
