/** Opening and closing the editor of a step's label. */
import { loadFeature } from '../../base/features.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

/** Opens the editor of a step, once its code is here. */
export async function handleLabelOpen(
  host: WarWorkflowDesigner,
  id: string,
): Promise<void> {
  if (host.isLocked || !(await loadFeature(host, 'labels'))) return;
  if (!host.flow.steps.some((step) => step.id === id)) return;
  host.ui.editing = id;
  host.notify('label-edit-start', { id });
}

/** Closes the editor with no change. */
export function handleLabelCancel(host: WarWorkflowDesigner): void {
  const id = host.ui.editing;
  if (id === null) return;
  host.ui.editing = null;
  host.notify('label-edit-cancel', { id });
}
