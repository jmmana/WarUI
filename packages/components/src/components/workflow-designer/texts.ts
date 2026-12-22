/** The texts of the designer in the language of the page, and the names built from them. */
import {
  getStepKind,
  getStepOutputs,
} from '@warlockcode/warui-core/workflow-designer/step-types';
import type { WorkflowTypes } from '@warlockcode/warui-core/workflow-designer/model';
import type {
  WorkflowPort,
  WorkflowStep,
  WorkflowStepType,
} from '@warlockcode/warui-core/workflow-designer/types';

export type Translate = (
  key: string,
  values?: Record<string, string | number>,
) => string;

const formatCapital = (text: string): string =>
  text.charAt(0).toUpperCase() + text.slice(1);

/** The label of a step type: its own, or the translation of a built-in one. */
export function getTypeName(
  type: WorkflowStepType | undefined,
  t: Translate,
): string {
  if (!type) return '?';
  if (type.label !== undefined) return type.label;
  const key = `workflowType${formatCapital(type.id)}`;
  const text = t(key);
  return text === key ? type.id : text;
}

/** The name of a step: its label, or that of its type. */
export function getStepName(
  step: WorkflowStep,
  types: WorkflowTypes,
  t: Translate,
): string {
  return step.label || getTypeName(types.get(step.type), t);
}

/** The label of a way out; the built-in branches are translated. */
export function getPortName(port: WorkflowPort, t: Translate): string {
  if (port.label !== undefined) return port.label;
  const key = `workflowBranch${formatCapital(port.id)}`;
  const text = t(key);
  return text === key ? port.id : text;
}

/** The branch name a connection leaving `step` by `output` shows, if the step has several. */
export function getBranchName(
  step: WorkflowStep,
  types: WorkflowTypes,
  output: string | undefined,
  t: Translate,
): string {
  const ports = getStepOutputs(step, types.get(step.type));
  if (ports.length < 2) return '';
  const port = ports.find((item) => item.id === output) ?? ports[0]!;
  return getPortName(port, t);
}

/** The icon of a step, or one that stands for its kind. */
export function getStepIcon(type: WorkflowStepType | undefined): string {
  const icons = {
    start: '▶',
    end: '■',
    action: '⚙',
    decision: '◆',
    split: '⑂',
    join: '⑃',
    loop: '↻',
  };
  return type?.icon ?? icons[getStepKind(type)];
}
