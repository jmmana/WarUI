/** Connecting two steps, within the rules of their types. */
import {
  connectSteps,
  getFreeOutput,
} from '@warlockcode/warui-core/workflow-designer/model';
import type { EditingController } from './editing-controller.js';
import { getStepName } from './texts.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

/** Connects two steps and says so; false when it is not allowed. */
export function applyConnect(
  editing: EditingController,
  host: WarWorkflowDesigner,
  from: string,
  to: string,
  output?: string,
): boolean {
  const value = host.flow;
  const source = value.steps.find((step) => step.id === from);
  // Without an output, take the first free one.
  const free = source && getFreeOutput(value, host.types, source);
  const next = connectSteps(value, host.types, from, to, output ?? free);
  if (!next) {
    editing.say('workflowNotAllowed');
    return false;
  }
  if (!editing.change(next, 'connect')) return false;
  const target = next.steps.find((step) => step.id === to)!;
  const name = getStepName(target, host.types, host.getText);
  editing.say('workflowConnected', { name });
  return true;
}
