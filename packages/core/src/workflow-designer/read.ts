/**
 * Reading a workflow: all the first paint needs, apart from the edits of
 * `model.ts` so that they download only when the flow is changed.
 */
import { getStepOutputs } from './step-types.js';
import type {
  WorkflowConnection,
  WorkflowStep,
  WorkflowStepType,
  WorkflowValue,
} from './types.js';

export type WorkflowTypes = ReadonlyMap<string, WorkflowStepType>;

export const EMPTY_WORKFLOW: WorkflowValue = { steps: [], connections: [] };

/** Reads any input, such as the `value` attribute, as a workflow value. */
export function readWorkflow(input: unknown): WorkflowValue {
  let raw = input;
  if (typeof input === 'string') {
    try {
      raw = JSON.parse(input);
    } catch {
      return EMPTY_WORKFLOW;
    }
  }
  const value = raw as Partial<WorkflowValue> | null | undefined;
  const items = <T>(list: unknown, keys: string[]): T[] =>
    Array.isArray(list)
      ? ((list as (Record<string, unknown> | null)[]).filter(
          (item) => item && keys.every((key) => typeof item[key] === 'string'),
        ) as T[])
      : [];
  const isEnd = (end: unknown) => end === null || typeof end === 'string';
  return {
    steps: items<WorkflowStep>(value?.steps, ['id', 'type']),
    connections: items<WorkflowConnection>(value?.connections, ['id']).filter(
      ({ from, to }) => isEnd(from) && isEnd(to),
    ),
  };
}

/** The output a connection leaves from. */
export function getConnectionOutput(
  value: WorkflowValue,
  types: WorkflowTypes,
  connection: WorkflowConnection,
): string | undefined {
  if (connection.output !== undefined) return connection.output;
  const step = value.steps.find((item) => item.id === connection.from);
  return step && getStepOutputs(step, types.get(step.type))[0]?.id;
}
