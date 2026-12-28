/** The stacking order of steps: `zIndex` among the steps of one container. */
import type {
  WorkflowStep,
  WorkflowZOrder,
} from '@warlockcode/warui-core/workflow-designer/types';

/** The steps of each container, the lowest first. */
export function getLayers(
  steps: readonly WorkflowStep[],
): Map<string, WorkflowStep[]> {
  const ids = new Set(steps.map((step) => step.id));
  const layers = new Map<string, WorkflowStep[]>();
  for (const step of steps) {
    const parent = ids.has(step.parent ?? '') ? step.parent! : '';
    const layer = layers.get(parent);
    if (layer) layer.push(step);
    else layers.set(parent, [step]);
  }
  for (const layer of layers.values())
    layer.sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0));
  return layers;
}

/** The ids in the order they are drawn: contents always above their container. */
export function getDrawOrder(steps: readonly WorkflowStep[]): string[] {
  const layers = getLayers(steps);
  const order = new Set<string>();
  const add = (parent: string) => {
    for (const step of layers.get(parent) ?? []) {
      if (order.has(step.id)) continue;
      order.add(step.id);
      add(step.id);
    }
  };
  add('');
  // Steps in a loop of containers are drawn too.
  for (const step of steps) order.add(step.id);
  return [...order];
}

/** One container after a command; `overlaps` says which steps cover each other. */
function computeLayer(
  layer: readonly string[],
  chosen: ReadonlySet<string>,
  command: WorkflowZOrder,
  overlaps: (a: string, b: string) => boolean,
): string[] {
  const moving = layer.filter((id) => chosen.has(id));
  const rest = layer.filter((id) => !chosen.has(id));
  if (!moving.length || !rest.length) return [...layer];
  if (command === 'front') return [...rest, ...moving];
  if (command === 'back') return [...moving, ...rest];
  const isForward = command === 'forward';
  const edge = layer.indexOf(isForward ? moving.at(-1)! : moving[0]!);
  const beyond = isForward
    ? layer.slice(edge + 1)
    : layer.slice(0, edge).reverse();
  const next = beyond.find(
    (id) => !chosen.has(id) && moving.some((own) => overlaps(own, id)),
  );
  if (next === undefined) return [...layer];
  const at = rest.indexOf(next) + (isForward ? 1 : 0);
  return [...rest.slice(0, at), ...moving, ...rest.slice(at)];
}

/** The new `zIndex` of every step of the containers a command changes. */
export function computeOrder(
  steps: readonly WorkflowStep[],
  chosen: ReadonlySet<string>,
  command: WorkflowZOrder,
  overlaps: (a: string, b: string) => boolean,
): Map<string, number> {
  const result = new Map<string, number>();
  for (const layer of getLayers(steps).values()) {
    const before = layer.map((step) => step.id);
    const after = computeLayer(before, chosen, command, overlaps);
    if (after.join('\n') === before.join('\n')) continue;
    after.forEach((id, index) => result.set(id, index));
  }
  return result;
}
