/** Undo and redo: they take back or repeat an entry, and say which. */
import type { EditingController } from './editing-controller.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

/** Takes back or repeats one entry and announces its label. */
export function applyHistoryStep(
  editing: EditingController,
  host: WarWorkflowDesigner,
  direction: 'undo' | 'redo',
): void {
  if (editing.transactions.isOpen)
    throw new Error(`${direction}() is not possible during a transaction`);
  if (!editing.isRecording) return;
  const entry = editing.history[direction]();
  if (!entry) return;
  const selection = editing.history.getSelection(entry.id);
  if (selection) host.choose(selection, 'api');
  const describe = host.options.history?.describe;
  const label =
    editing.history.getEntry(entry.id, describe)?.label ?? entry.label;
  editing.say(direction === 'undo' ? 'workflowUndid' : 'workflowRedid', {
    name: label,
  });
}
