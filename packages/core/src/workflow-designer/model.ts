/** Pure edits of a workflow value: every function returns a new value and never changes its input. */
import { getInputLimit, getStepOutputs, isFanOut } from './step-types.js';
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
  return {
    steps: items<WorkflowStep>(value?.steps, ['id', 'type']),
    connections: items<WorkflowConnection>(value?.connections, [
      'id',
      'from',
      'to',
    ]),
  };
}

/** A new id that no step or connection of the value uses. */
export function getFreeId(value: WorkflowValue, prefix: string): string {
  const used = new Set(
    [...value.steps, ...value.connections].map((item) => item.id),
  );
  let number = 1;
  while (used.has(`${prefix}-${number}`)) number += 1;
  return `${prefix}-${number}`;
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

/** A step of a type, with the default value of each of its properties. */
export function createStep(
  value: WorkflowValue,
  type: WorkflowStepType,
): WorkflowStep {
  const defaults = Object.entries(type.properties ?? {})
    .filter(([, field]) => field.defaultValue !== undefined)
    .map(([key, field]) => [key, field.defaultValue] as const);
  const step = { id: getFreeId(value, type.id), type: type.id };
  return defaults.length
    ? { ...step, properties: Object.fromEntries(defaults) }
    : step;
}

/** Where a new step goes: on a connection, or after a step. */
export interface WorkflowPlace {
  readonly connection?: string;
  readonly after?: string;
  readonly output?: string;
}

/** Splits a connection in two and puts `step` in the middle. */
function insertOnConnection(
  value: WorkflowValue,
  types: WorkflowTypes,
  step: WorkflowStep,
  link: WorkflowConnection,
): WorkflowValue {
  const steps = [...value.steps, step];
  const type = types.get(step.type);
  const output = getStepOutputs(step, type)[0]?.id;
  if (output === undefined || getInputLimit(type) === 0)
    return { steps, connections: value.connections };
  const first = { ...link, to: step.id };
  const connections = value.connections.map((c) =>
    c.id === link.id ? first : c,
  );
  const second = {
    id: getFreeId(value, 'link'),
    from: step.id,
    to: link.to,
    output,
  };
  return { steps, connections: [...connections, second] };
}

/** Adds a step, connected as `place` asks when the rules allow it. */
export function addStep(
  value: WorkflowValue,
  types: WorkflowTypes,
  step: WorkflowStep,
  place: WorkflowPlace = {},
): WorkflowValue {
  const added = {
    steps: [...value.steps, step],
    connections: value.connections,
  };
  const source = value.steps.find((item) => item.id === place.after);
  const port = place.output ?? (source && getFreeOutput(value, types, source));
  const link = place.connection
    ? value.connections.find((c) => c.id === place.connection)
    : value.connections.find(
        (c) =>
          c.from === source?.id &&
          getConnectionOutput(value, types, c) === port,
      );
  if (
    link &&
    !(source && isFanOut(types.get(source.type)) && !place.connection)
  )
    return insertOnConnection(value, types, step, link);
  return (
    (source && connectSteps(added, types, source.id, step.id, port)) || added
  );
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

/** The chosen steps and the connections among them, for the clipboard. */
export function copySteps(
  value: WorkflowValue,
  ids: readonly string[],
): WorkflowValue {
  const chosen = new Set(ids);
  return {
    steps: value.steps.filter((step) => chosen.has(step.id)),
    connections: value.connections.filter(
      (c) => chosen.has(c.from) && chosen.has(c.to),
    ),
  };
}

/** Adds copied steps under new ids; returns the value and the new step ids. */
export function pasteSteps(
  value: WorkflowValue,
  copied: WorkflowValue,
): { value: WorkflowValue; ids: string[] } {
  let next = value;
  const renamed = new Map<string, string>();
  for (const step of copied.steps) {
    const id = getFreeId(next, step.type);
    renamed.set(step.id, id);
    next = {
      steps: [...next.steps, { ...structuredClone(step), id }],
      connections: next.connections,
    };
  }
  for (const link of copied.connections) {
    const from = renamed.get(link.from);
    const to = renamed.get(link.to);
    if (!from || !to) continue;
    const connection = { ...link, id: getFreeId(next, 'link'), from, to };
    next = {
      steps: next.steps,
      connections: [...next.connections, connection],
    };
  }
  return { value: next, ids: [...renamed.values()] };
}
