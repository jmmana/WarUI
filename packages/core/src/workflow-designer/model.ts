/** Pure edits of a workflow value: every function returns a new value and never changes its input. */
import { getConnectionOutput, type WorkflowTypes } from './read.js';
import { getInputLimit, getStepOutputs, isFanOut } from './step-types.js';
import type { WorkflowStep, WorkflowValue } from './types.js';

export {
  EMPTY_WORKFLOW,
  getConnectionOutput,
  readWorkflow,
  type WorkflowTypes,
} from './read.js';

export { addStep, createStep, type WorkflowPlace } from './add-step.js';

/** A new id that no step or connection of the value uses. */
export function getFreeId(value: WorkflowValue, prefix: string): string {
  const used = new Set(
    [...value.steps, ...value.connections].map((item) => item.id),
  );
  let number = 1;
  while (used.has(`${prefix}-${number}`)) number += 1;
  return `${prefix}-${number}`;
}

/** The first way out of a step that nothing leaves from; the first one when all are taken. */
export function getFreeOutput(
  value: WorkflowValue,
  types: WorkflowTypes,
  step: WorkflowStep,
): string | undefined {
  const outputs = getStepOutputs(step, types.get(step.type));
  const used = new Set(
    value.connections
      .filter((c) => c.from === step.id)
      .map((c) => getConnectionOutput(value, types, c)),
  );
  return (outputs.find((port) => !used.has(port.id)) ?? outputs[0])?.id;
}

/** True when the connection `from` → `to` obeys the rules of both step types. */
export function canConnect(
  value: WorkflowValue,
  types: WorkflowTypes,
  from: string,
  to: string,
  output?: string,
): boolean {
  const source = value.steps.find((step) => step.id === from);
  const target = value.steps.find((step) => step.id === to);
  if (!source || !target || from === to) return false;
  const outputs = getStepOutputs(source, types.get(source.type));
  const port = output ?? outputs[0]?.id;
  if (!outputs.some((item) => item.id === port)) return false;
  if (
    value.connections.filter((c) => c.to === to).length >=
    getInputLimit(types.get(target.type))
  )
    return false;
  const leaving = value.connections.filter(
    (c) => c.from === from && getConnectionOutput(value, types, c) === port,
  );
  return isFanOut(types.get(source.type))
    ? !leaving.some((c) => c.to === to)
    : leaving.length === 0;
}

/** Connects two steps, replacing what the output led to; undefined when the rules forbid it. */
export function connectSteps(
  value: WorkflowValue,
  types: WorkflowTypes,
  from: string,
  to: string,
  output?: string,
): WorkflowValue | undefined {
  const source = value.steps.find((step) => step.id === from);
  if (!source) return undefined;
  const port = output ?? getStepOutputs(source, types.get(source.type))[0]?.id;
  const connections = isFanOut(types.get(source.type))
    ? value.connections
    : value.connections.filter(
        (c) => c.from !== from || getConnectionOutput(value, types, c) !== port,
      );
  const base = { steps: value.steps, connections };
  if (!canConnect(base, types, from, to, port)) return undefined;
  const connection = { id: getFreeId(value, 'link'), from, to, output: port };
  return { steps: value.steps, connections: [...connections, connection] };
}

export function disconnect(
  value: WorkflowValue,
  connectionId: string,
): WorkflowValue {
  return {
    steps: value.steps,
    connections: value.connections.filter((c) => c.id !== connectionId),
  };
}

/** Removes steps and joins the neighbours of a step that had one way in and one out. */
export function removeSteps(
  value: WorkflowValue,
  ids: readonly string[],
): WorkflowValue {
  let { steps, connections } = value;
  for (const id of ids) {
    const into = connections.filter((c) => c.to === id);
    const out = connections.filter((c) => c.from === id);
    steps = steps.filter((step) => step.id !== id);
    connections = connections.filter((c) => c.from !== id && c.to !== id);
    const [first, second] = [into[0], out[0]];
    if (into.length === 1 && out.length === 1 && first!.from !== second!.to)
      connections = [...connections, { ...first!, to: second!.to }];
  }
  return { steps, connections };
}

/** Changes a step; connections of branches that no longer exist go away. */
export function updateStep(
  value: WorkflowValue,
  id: string,
  patch: Partial<Omit<WorkflowStep, 'id' | 'type'>>,
): WorkflowValue {
  const steps = value.steps.map((step) =>
    step.id === id ? { ...step, ...patch, id, type: step.type } : step,
  );
  const branches =
    patch.branches && new Set(patch.branches.map((branch) => branch.id));
  const connections = branches
    ? value.connections.filter(
        (c) =>
          c.from !== id || c.output === undefined || branches.has(c.output),
      )
    : value.connections;
  return { steps, connections };
}

/** The ids, with every step contained in one of them. */
export function getWithContents(
  value: WorkflowValue,
  ids: readonly string[],
): string[] {
  const all = new Set(ids);
  // A set yields what is added while it is walked, so this goes all the way down.
  for (const id of all)
    for (const step of value.steps) if (step.parent === id) all.add(step.id);
  return [...all];
}

/** The chosen steps and the connections among them, for the clipboard. */
export function copySteps(
  value: WorkflowValue,
  ids: readonly string[],
): WorkflowValue {
  const chosen = new Set(getWithContents(value, ids));
  return {
    steps: value.steps.filter((step) => chosen.has(step.id)),
    connections: value.connections.filter(
      (c) => chosen.has(c.from!) && chosen.has(c.to!),
    ),
  };
}

/** Adds copied steps under new ids; returns the value and the new step ids. */
export function pasteSteps(
  value: WorkflowValue,
  copied: WorkflowValue,
  createId?: (step: WorkflowStep) => string,
): {
  value: WorkflowValue;
  ids: string[];
  renamed: ReadonlyMap<string, string>;
} {
  let next = value;
  const renamed = new Map<string, string>();
  for (const step of copied.steps) {
    const wanted = createId?.(step);
    const taken = [...next.steps, ...next.connections].some(
      (item) => item.id === wanted,
    );
    const id = wanted && !taken ? wanted : getFreeId(next, wanted || step.type);
    renamed.set(step.id, id);
    next = {
      steps: [...next.steps, { ...structuredClone(step), id }],
      connections: next.connections,
    };
  }
  // A copied step stays inside the copy of its container.
  next = {
    steps: next.steps.map((step) => {
      const parent = renamed.get(step.parent ?? '');
      return parent && !value.steps.some((item) => item.id === step.id)
        ? { ...step, parent }
        : step;
    }),
    connections: next.connections,
  };
  for (const link of copied.connections) {
    const from = renamed.get(link.from!);
    const to = renamed.get(link.to!);
    if (!from || !to) continue;
    const connection = { ...link, id: getFreeId(next, 'link'), from, to };
    next = {
      steps: next.steps,
      connections: [...next.connections, connection],
    };
  }
  return { value: next, ids: [...renamed.values()], renamed };
}
