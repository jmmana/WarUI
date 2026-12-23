/** The rules that a workflow must obey, as a list of problems. */
import { getConnectionOutput, type WorkflowTypes } from './model.js';
import {
  getInputLimit,
  getStepKind,
  getStepOutputs,
  isFanOut,
} from './step-types.js';
import type {
  WorkflowField,
  WorkflowProblem,
  WorkflowStep,
  WorkflowStepType,
  WorkflowValue,
} from './types.js';

const isEmpty = (value: unknown): boolean =>
  value === undefined || value === null || value === '';

/** True when the field shows for these properties. */
export function isFieldShown(
  field: WorkflowField,
  properties: Readonly<Record<string, unknown>>,
): boolean {
  return !field.hidden && (field.visibleWhen?.(properties) ?? true);
}

/** Why a property is not valid: true, a message of `validate`, or false. */
export function checkField(
  field: WorkflowField,
  value: unknown,
  properties: Readonly<Record<string, unknown>>,
): string | boolean {
  if (isEmpty(value))
    return (
      Boolean(field.required) || field.validate?.(value, properties) || false
    );
  if (field.type === 'number') {
    const number = Number(value);
    if (
      Number.isNaN(number) ||
      number < (field.min ?? -Infinity) ||
      number > (field.max ?? Infinity)
    )
      return true;
  }
  if (
    field.pattern !== undefined &&
    !new RegExp(`^(?:${field.pattern})$`, 'u').test(String(value))
  )
    return true;
  return field.validate?.(value, properties) || false;
}

/** The ids reached by following connections from `from`. */
export function getReachable(
  value: WorkflowValue,
  from: readonly string[],
): Set<string> {
  const seen = new Set(from);
  const queue = [...from];
  for (let id = queue.shift(); id !== undefined; id = queue.shift())
    for (const link of value.connections)
      if (link.from === id && link.to !== null && !seen.has(link.to)) {
        seen.add(link.to);
        queue.push(link.to);
      }
  return seen;
}

/** Problems of the flow as a whole: its start and end. */
function checkEnds(
  value: WorkflowValue,
  types: WorkflowTypes,
): WorkflowProblem[] {
  const ofKind = (kind: string) =>
    value.steps.filter((step) => getStepKind(types.get(step.type)) === kind);
  const starts = ofKind('start');
  const problems: WorkflowProblem[] = [];
  if (!starts.length)
    problems.push({ code: 'missingStart', severity: 'error' });
  for (const step of starts.slice(1))
    problems.push({ code: 'manyStarts', severity: 'error', stepId: step.id });
  if (!ofKind('end').length)
    problems.push({ code: 'missingEnd', severity: 'error' });
  if (!starts.length) return problems;
  const reached = getReachable(
    value,
    starts.map((step) => step.id),
  );
  // What a step contains is its own flow, not reached from the start.
  for (const step of value.steps)
    if (!reached.has(step.id) && step.parent === undefined)
      problems.push({
        code: 'unreachable',
        severity: 'error',
        stepId: step.id,
      });
  return problems;
}

/** Connections that break the rules of the steps they join. */
function checkConnections(
  value: WorkflowValue,
  types: WorkflowTypes,
): WorkflowProblem[] {
  const steps = new Map(value.steps.map((step) => [step.id, step]));
  const arriving = new Map<string, number>();
  const leaving = new Set<string>();
  return value.connections.flatMap((link): WorkflowProblem[] => {
    const source = steps.get(link.from!);
    const target = steps.get(link.to!);
    const port = getConnectionOutput(value, types, link);
    const count = (arriving.get(link.to!) ?? 0) + 1;
    arriving.set(link.to!, count);
    const key = JSON.stringify([link.from, port]);
    const taken = leaving.has(key);
    leaving.add(key);
    const valid =
      source &&
      target &&
      link.from !== link.to &&
      getStepOutputs(source, types.get(source.type)).some(
        (item) => item.id === port,
      ) &&
      count <= getInputLimit(types.get(target.type)) &&
      (!taken || isFanOut(types.get(source.type)));
    return valid
      ? []
      : [
          {
            code: 'invalidConnection',
            severity: 'error',
            connectionId: link.id,
            stepId: source?.id ?? target?.id,
          },
        ];
  });
}

/** Cycles that pass through no loop step. */
function checkCycles(
  value: WorkflowValue,
  types: WorkflowTypes,
): WorkflowProblem[] {
  const isLoop = new Set(
    value.steps
      .filter((s) => getStepKind(types.get(s.type)) === 'loop')
      .map((s) => s.id),
  );
  const open = {
    steps: value.steps,
    connections: value.connections.filter(
      (c) => !isLoop.has(c.from!) && !isLoop.has(c.to!),
    ),
  };
  return value.steps
    .filter((step) => {
      const next = open.connections
        .filter((c) => c.from === step.id)
        .flatMap((c) => c.to ?? []);
      return getReachable(open, next).has(step.id);
    })
    .slice(0, 1)
    .map((step) => ({ code: 'cycle', severity: 'error', stepId: step.id }));
}

/** Open branches, forks with one side, and properties of one step. */
function checkStep(
  value: WorkflowValue,
  types: WorkflowTypes,
  step: WorkflowStep,
): WorkflowProblem[] {
  const type = types.get(step.type);
  if (!type)
    return [
      {
        code: 'unknownType',
        severity: 'error',
        stepId: step.id,
        name: step.type,
      },
    ];
  const problems: WorkflowProblem[] = [];
  const out = value.connections.filter((c) => c.from === step.id);
  const used = new Set(out.map((c) => getConnectionOutput(value, types, c)));
  for (const port of getStepOutputs(step, type))
    if (!used.has(port.id) && step.parent === undefined)
      problems.push({
        code: 'danglingBranch',
        severity: 'error',
        stepId: step.id,
        name: port.label ?? port.id,
      });
  const kind = getStepKind(type);
  const sides =
    kind === 'split'
      ? out.length
      : value.connections.filter((c) => c.to === step.id).length;
  if ((kind === 'split' || kind === 'join') && sides < 2)
    problems.push({
      code: 'fewBranches',
      severity: 'warning',
      stepId: step.id,
    });
  return [...problems, ...checkProperties(type, step)];
}

/** Properties of a step that its type does not accept. */
function checkProperties(
  type: WorkflowStepType,
  step: WorkflowStep,
): WorkflowProblem[] {
  const properties = step.properties ?? {};
  return Object.entries(type.properties ?? {}).flatMap(
    ([name, field]): WorkflowProblem[] => {
      const failure =
        isFieldShown(field, properties) &&
        checkField(field, properties[name], properties);
      if (failure === false) return [];
      const detail = typeof failure === 'string' ? failure : undefined;
      return [
        {
          code: 'property',
          severity: 'error',
          stepId: step.id,
          name: field.label ?? name,
          detail,
        },
      ];
    },
  );
}

/** Every problem of a workflow; an empty list means it is valid. */
export function validateWorkflow(
  value: WorkflowValue,
  types: WorkflowTypes,
): WorkflowProblem[] {
  const ids = new Set<string>();
  const repeated: WorkflowProblem[] = [];
  for (const step of value.steps) {
    if (ids.has(step.id))
      repeated.push({
        code: 'duplicateId',
        severity: 'error',
        stepId: step.id,
      });
    ids.add(step.id);
  }
  return [
    ...checkEnds(value, types),
    ...repeated,
    ...checkConnections(value, types),
    ...checkCycles(value, types),
    ...value.steps.flatMap((step) => checkStep(value, types, step)),
  ];
}
