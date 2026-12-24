/** Whether a gesture or key opens the label editor. */
import type { WorkflowLabelTrigger } from '@warlockcode/warui-core/workflow-designer/types';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

/** True when label editing is on and `trigger` is one of its triggers. */
export function hasLabelTrigger(
  host: WarWorkflowDesigner,
  trigger: WorkflowLabelTrigger,
): boolean {
  const { labelEditing } = host.options;
  if (!labelEditing?.enabled || host.isLocked) return false;
  return [labelEditing.trigger ?? ['dblclick', 'f2']].flat().includes(trigger);
}
