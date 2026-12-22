/** The built-in step types and how a step reads its type. */
import type {
  WorkflowPort,
  WorkflowStep,
  WorkflowStepKind,
  WorkflowStepType,
} from './types.js';

export const WORKFLOW_BUILT_IN_TYPES: readonly WorkflowStepType[] = [
  { id: 'start', kind: 'start', icon: '▶', inputs: 0 },
  { id: 'action', kind: 'action', icon: '⚙' },
  {
    id: 'decision',
    kind: 'decision',
    icon: '◆',
    outputs: [{ id: 'yes' }, { id: 'no' }],
  },
  { id: 'split', kind: 'split', icon: '⑂' },
  { id: 'join', kind: 'join', icon: '⑃' },
  {
    id: 'loop',
    kind: 'loop',
    icon: '↻',
    outputs: [{ id: 'body' }, { id: 'done' }],
  },
  { id: 'end', kind: 'end', icon: '■', outputs: [] },
];

/** The built-in types with the application's own added or put over them, by id. */
export function getWorkflowTypes(
  own: readonly WorkflowStepType[] = [],
): Map<string, WorkflowStepType> {
  const types = new Map(WORKFLOW_BUILT_IN_TYPES.map((type) => [type.id, type]));
  for (const type of own)
    types.set(type.id, { ...types.get(type.id), ...type });
  return types;
}

/** The kind of a step type; an unknown type behaves as an action. */
export function getStepKind(
  type: WorkflowStepType | undefined,
): WorkflowStepKind {
  return type?.kind ?? 'action';
}

/** The ways out of a step, in order. */
export function getStepOutputs(
  step: WorkflowStep,
  type: WorkflowStepType | undefined,
): readonly WorkflowPort[] {
  if (getStepKind(type) === 'end') return [];
  return step.branches ?? type?.outputs ?? [{ id: 'out' }];
}

/** True when more than one connection may leave one way out. */
export function isFanOut(type: WorkflowStepType | undefined): boolean {
  return getStepKind(type) === 'split';
}

/** How many connections may arrive at a step. */
export function getInputLimit(type: WorkflowStepType | undefined): number {
  if (getStepKind(type) === 'start') return 0;
  return type?.inputs ?? Infinity;
}
