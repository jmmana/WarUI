/** The flow as an ordered list: the order in which a reader meets the steps. */
import { getConnectionOutput, type WorkflowTypes } from './model.js';
import { getStepKind, getStepOutputs } from './step-types.js';
import type { WorkflowStep, WorkflowValue } from './types.js';

export interface WorkflowOutlineLink {
  readonly connectionId: string;
  readonly to: string;
  /** Position of the target in the outline, from 1. */
  readonly number: number;
  /** The branch name, when the step has more than one way out. */
  readonly branch?: string;
}

export interface WorkflowOutlineItem {
  readonly step: WorkflowStep;
  /** Position in the outline, from 1. */
  readonly number: number;
  readonly links: readonly WorkflowOutlineLink[];
}

/** Steps depth first from the start, branch by branch; then those nothing leads to. */
function orderSteps(
  value: WorkflowValue,
  types: WorkflowTypes,
): WorkflowStep[] {
  const steps = new Map(value.steps.map((step) => [step.id, step]));
  const isStart = (step: WorkflowStep) =>
    getStepKind(types.get(step.type)) === 'start';
  const seen = new Set<string>();
  const order: WorkflowStep[] = [];
  const visit = (first: WorkflowStep) => {
    const stack = [first];
    for (let step = stack.pop(); step; step = stack.pop()) {
      if (seen.has(step.id)) continue;
      seen.add(step.id);
      order.push(step);
      const ports = getStepOutputs(step, types.get(step.type)).map(
        (port) => port.id,
      );
      const next = value.connections
        .filter((c) => c.from === step!.id)
        .sort(
          (a, b) =>
            ports.indexOf(getConnectionOutput(value, types, a)!) -
            ports.indexOf(getConnectionOutput(value, types, b)!),
        )
        .flatMap((c) => steps.get(c.to) ?? []);
      stack.push(...next.reverse());
    }
  };
  value.steps.filter(isStart).forEach(visit);
  const targets = new Set(value.connections.map((c) => c.to));
  value.steps.filter((step) => !targets.has(step.id)).forEach(visit);
  value.steps.forEach(visit);
  return order;
}

export function getWorkflowOutline(
  value: WorkflowValue,
  types: WorkflowTypes,
): WorkflowOutlineItem[] {
  const order = orderSteps(value, types);
  const numbers = new Map(order.map((step, index) => [step.id, index + 1]));
  return order.map((step, index) => {
    const ports = getStepOutputs(step, types.get(step.type));
    const links = value.connections
      .filter((c) => c.from === step.id && numbers.has(c.to))
      .map((c) => {
        const port = ports.find(
          (item) => item.id === getConnectionOutput(value, types, c),
        );
        const branch = ports.length > 1 ? (port?.label ?? port?.id) : undefined;
        return {
          connectionId: c.id,
          to: c.to,
          number: numbers.get(c.to)!,
          branch,
        };
      });
    return { step, number: index + 1, links };
  });
}
