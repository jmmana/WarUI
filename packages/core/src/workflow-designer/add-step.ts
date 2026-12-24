/** Where a new step goes and how it joins the flow. */
import {
  connectSteps,
  getConnectionOutput,
  getFreeId,
  getFreeOutput,
  type WorkflowTypes,
} from './model.js';
import {
  getInputLimit,
  getStepKind,
  getStepOutputs,
  isFanOut,
} from './step-types.js';
import type {
  WorkflowConnection,
  WorkflowStep,
  WorkflowStepType,
  WorkflowValue,
} from './types.js';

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

/** Puts `step` on every way into `end`, and leads it to `end`. */
function insertBefore(
  value: WorkflowValue,
  types: WorkflowTypes,
  step: WorkflowStep,
  end: string,
): WorkflowValue {
  const type = types.get(step.type);
  const output = getStepOutputs(step, type)[0]?.id;
  const steps = [...value.steps, step];
  if (output === undefined || getInputLimit(type) === 0)
    return { steps, connections: value.connections };
  let free = getInputLimit(type);
  const connections = value.connections.map((c) =>
    c.to === end && free-- > 0 ? { ...c, to: step.id } : c,
  );
  return {
    steps,
    connections: [
      ...connections,
      { id: getFreeId(value, 'link'), from: step.id, to: end, output },
    ],
  };
}

/** Adds a step, connected as `place` asks when the rules allow it. A step added after an end goes before it. */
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
  if (
    source &&
    !place.connection &&
    getStepKind(types.get(source.type)) === 'end'
  )
    return insertBefore(value, types, step, source.id);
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
