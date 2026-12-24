/** Plans a deletion: what goes, what stays and which connections take its place. */
import { getFreeId, removeSteps } from './model.js';
import type {
  WorkflowConnection,
  WorkflowDanglingEdgePolicy,
  WorkflowDeletionResult,
  WorkflowValue,
} from './types.js';

export interface WorkflowDeletionPlan extends WorkflowDeletionResult {
  readonly value: WorkflowValue;
  /** Connections the `bridge` policy adds. */
  readonly bridged: readonly WorkflowConnection[];
  /** Bridges left out because a step would lead to itself. */
  readonly loops: readonly string[];
  /** True when the `block` policy refuses. */
  readonly isBlocked: boolean;
}

export interface WorkflowDeletionOptions {
  readonly policy?: WorkflowDanglingEdgePolicy;
  readonly isFirstOnly?: boolean;
}

interface Chosen {
  steps: Set<string>;
  edges: Set<string>;
  skipped: string[];
  unknown: string[];
}

/** Splits the ids into what may go and what may not. */
function choose(
  value: WorkflowValue,
  ids: readonly string[],
  keepsEdges: boolean,
): Chosen {
  const chosen: Chosen = {
    steps: new Set(),
    edges: new Set(),
    skipped: [],
    unknown: [],
  };
  const isHeld = (id: string) =>
    !keepsEdges &&
    value.connections.some(
      (c) => c.deletable === false && (c.from === id || c.to === id),
    );
  for (const id of new Set(ids)) {
    const step = value.steps.find((item) => item.id === id);
    const edge = value.connections.find((item) => item.id === id);
    const found = step ?? edge;
    if (!found) chosen.unknown.push(id);
    else if (found.deletable === false || (step && isHeld(id)))
      chosen.skipped.push(id);
    else (step ? chosen.steps : chosen.edges).add(id);
  }
  return chosen;
}

/** Leaves the connections in place with the deleted end empty. */
function detach(value: WorkflowValue, gone: Set<string>): WorkflowValue {
  const end = (id: string | null) => (id !== null && gone.has(id) ? null : id);
  return {
    steps: value.steps.filter((step) => !gone.has(step.id)),
    connections: value.connections
      .map((c) => ({ ...c, from: end(c.from), to: end(c.to) }))
      .filter((c) => c.from !== null || c.to !== null),
  };
}

/** Joins the surviving neighbours of each deleted step. */
function bridge(
  value: WorkflowValue,
  gone: Set<string>,
  isFirstOnly: boolean,
): Pick<WorkflowDeletionPlan, 'value' | 'bridged' | 'loops'> {
  const survives = (id: string | null): id is string =>
    id !== null && !gone.has(id);
  const steps = value.steps.filter((step) => !gone.has(step.id));
  const kept = value.connections.filter(
    (c) =>
      !(c.from !== null && gone.has(c.from)) &&
      !(c.to !== null && gone.has(c.to)),
  );
  const bridged: WorkflowConnection[] = [];
  const loops: string[] = [];
  for (const id of gone) {
    let into = value.connections.filter((c) => c.to === id && survives(c.from));
    let out = value.connections.filter((c) => c.from === id && survives(c.to));
    if (isFirstOnly) [into, out] = [into.slice(0, 1), out.slice(0, 1)];
    for (const first of into)
      for (const second of out) {
        const [from, to, output] = [first.from!, second.to!, first.output];
        const same = (c: WorkflowConnection) =>
          c.from === from && c.to === to && c.output === output;
        if (from === to) loops.push(from);
        else if (!kept.some(same) && !bridged.some(same)) {
          const link = getFreeId(
            { steps, connections: [...value.connections, ...bridged] },
            'link',
          );
          bridged.push({ id: link, from, to, ...(output && { output }) });
        }
      }
  }
  const next = { steps, connections: [...kept, ...bridged] };
  return { value: next, bridged, loops };
}

/** The value after the chosen steps go, as the policy says. */
function apply(
  base: WorkflowValue,
  gone: Set<string>,
  policy: WorkflowDanglingEdgePolicy | undefined,
  isFirstOnly: boolean,
): Pick<WorkflowDeletionPlan, 'value' | 'bridged' | 'loops'> {
  if (policy === 'bridge') return bridge(base, gone, isFirstOnly);
  const none = { bridged: [], loops: [] };
  if (policy === 'detach') return { ...none, value: detach(base, gone) };
  if (policy !== 'cascade')
    return { ...none, value: removeSteps(base, [...gone]) };
  const value = {
    steps: base.steps.filter((step) => !gone.has(step.id)),
    connections: base.connections.filter(
      (c) => !gone.has(c.from as string) && !gone.has(c.to as string),
    ),
  };
  return { ...none, value };
}

/** What deleting `ids` (steps or connections) would do; the value is not changed. */
export function planDeletion(
  value: WorkflowValue,
  ids: readonly string[],
  { policy, isFirstOnly = false }: WorkflowDeletionOptions = {},
): WorkflowDeletionPlan {
  const chosen = choose(value, ids, policy === 'detach');
  const gone = chosen.steps;
  const base = {
    steps: value.steps,
    connections: value.connections.filter((c) => !chosen.edges.has(c.id)),
  };
  const rest = { skippedIds: chosen.skipped, unknownIds: chosen.unknown };
  const isBlocked =
    policy === 'block' &&
    base.connections.some(
      (c) => gone.has(c.from as string) || gone.has(c.to as string),
    );
  if (isBlocked)
    return {
      ...rest,
      bridged: [],
      loops: [],
      value,
      nodeIds: [...gone],
      edgeIds: [],
      isBlocked,
    };
  const done = apply(base, gone, policy, isFirstOnly);
  const left = new Set(done.value.connections.map((c) => c.id));
  return {
    ...rest,
    ...done,
    nodeIds: [...gone],
    edgeIds: value.connections.filter((c) => !left.has(c.id)).map((c) => c.id),
    isBlocked,
  };
}
