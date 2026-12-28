/** Where steps are, and putting them somewhere else as one edit. */
import { getWithContents } from '@warlockcode/warui-core/workflow-designer/model';
import type {
  WorkflowBounds,
  WorkflowDirection,
  WorkflowPoint,
  WorkflowValue,
} from '@warlockcode/warui-core/workflow-designer/types';
import { createCanvasModel } from './canvas-model.js';
import { getLocked } from './lock.js';
import { computeClamped } from './snap.js';
import type { EditingController } from './editing-controller.js';
import { getStepName } from './texts.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

/** The corner of each step as the canvas draws it. */
export function getPlaces(
  host: WarWorkflowDesigner,
  ids: readonly string[],
): Map<string, WorkflowPoint> {
  const { model } = createCanvasModel(host, host.getText);
  const places = new Map<string, WorkflowPoint>();
  for (const id of ids) {
    const node = model.getNode(id);
    if (node) places.set(id, { x: node.x, y: node.y });
  }
  return places;
}

/** The box of every step as the canvas draws it, by id. */
export function getRects(
  host: WarWorkflowDesigner,
): Map<string, WorkflowBounds> {
  const { model } = createCanvasModel(host, host.getText);
  const steps = new Set(host.flow.steps.map((step) => step.id));
  return new Map(
    model.nodes
      .filter((node) => steps.has(node.id))
      .map(({ id, x, y, width, height }) => [id, { x, y, width, height }]),
  );
}

/** The boxes of the steps of `ids` that no lock keeps in place. */
function getMovingRects(
  host: WarWorkflowDesigner,
  ids: readonly string[],
): WorkflowBounds[] {
  const rects = getRects(host);
  const locked = getLocked(host.flow);
  return ids.flatMap((id) => (locked.has(id) ? [] : (rects.get(id) ?? [])));
}

/** The places of the steps that may move; says which one may not. */
function computeMovable(
  editing: EditingController,
  host: WarWorkflowDesigner,
  places: ReadonlyMap<string, WorkflowPoint>,
) {
  const before = getPlaces(host, [...places.keys()]);
  const locked = getLocked(host.flow);
  return [...before].flatMap(([id, from]) => {
    const step = host.flow.steps.find((item) => item.id === id)!;
    if (locked.has(id)) {
      editing.say('workflowLocked', {
        name: getStepName(step, host.types, host.getText),
      });
      return [];
    }
    const to = places.get(id)!;
    return to.x === from.x && to.y === from.y ? [] : [{ step, from, to }];
  });
}

/** The flow with the moved steps, and what they contain, at their places. */
function computeMoved(
  host: WarWorkflowDesigner,
  moved: ReturnType<typeof computeMovable>,
): WorkflowValue {
  const places = new Map(moved.map(({ step, to }) => [step.id, to]));
  // Contents that are hidden but placed follow their container.
  for (const { step, from, to } of moved)
    for (const id of getWithContents(host.flow, [step.id])) {
      const inside = host.flow.steps.find((item) => item.id === id);
      if (!inside?.position || places.has(id)) continue;
      const x = inside.position.x + to.x - from.x;
      places.set(id, { x, y: inside.position.y + to.y - from.y });
    }
  const steps = host.flow.steps.map((step) => {
    const position = places.get(step.id);
    return position ? { ...step, position } : step;
  });
  // A route between two moved steps goes with them.
  const delta = new Map(
    moved.map(({ step, from, to }) => [
      step.id,
      { x: to.x - from.x, y: to.y - from.y },
    ]),
  );
  const connections = host.flow.connections.map((link) => {
    const by = delta.get(link.from ?? '');
    if (!by || !delta.has(link.to ?? '') || !link.waypoints) return link;
    const waypoints = link.waypoints.map((p) => ({
      x: p.x + by.x,
      y: p.y + by.y,
    }));
    return { ...link, waypoints };
  });
  return { steps, connections };
}

/** Gives steps their places; false when nothing moves or it is refused. */
export function applyPlaces(
  editing: EditingController,
  host: WarWorkflowDesigner,
  places: ReadonlyMap<string, WorkflowPoint>,
  mergeKey?: string,
  name?: string,
): boolean {
  const moved = computeMovable(editing, host, places);
  const [first] = moved;
  if (!first) return false;
  const label =
    name ??
    (moved.length === 1
      ? host.getText('workflowEdit_move', {
          name: getStepName(first.step, host.types, host.getText),
        })
      : host.getText('workflowEdit_moveMany', { count: moved.length }));
  const next = computeMoved(host, moved);
  if (!editing.change(next, 'move', label, mergeKey)) return false;
  const delta = { x: first.to.x - first.from.x, y: first.to.y - first.from.y };
  const positions = Object.fromEntries(
    moved.map(({ step, to }) => [step.id, to]),
  );
  host.notify('move-end', { delta, positions });
  return true;
}

/** True when a locked step of a selection keeps all of it in place. */
export function isHeld(
  host: WarWorkflowDesigner,
  ids: readonly string[],
): boolean {
  if (host.options.lockedInSelection !== 'block') return false;
  const locked = getLocked(host.flow);
  return ids.some((id) => locked.has(id));
}

/** Moves steps by a distance. */
export function applyOffset(
  editing: EditingController,
  host: WarWorkflowDesigner,
  ids: readonly string[],
  { x, y }: WorkflowPoint,
): boolean {
  if (isHeld(host, ids)) {
    editing.say('workflowSelectionLocked');
    return false;
  }
  const moving = getMovingRects(host, ids);
  const by = computeClamped(moving, host.options.bounds, { x, y });
  const places = new Map(
    [...getPlaces(host, ids)].map(([id, at]) => [
      id,
      { x: at.x + by.x, y: at.y + by.y },
    ]),
  );
  return applyPlaces(editing, host, places);
}

const DIRECTIONS = {
  left: [-1, 0],
  right: [1, 0],
  up: [0, -1],
  down: [0, 1],
} as const;

/** One coordinate after a nudge: by a step, or to the next line of the grid. */
function computeNudged(
  at: number,
  way: number,
  step: number,
  grid: number | undefined,
): number {
  if (!way) return at;
  if (!grid) return at + way * step;
  const line = way > 0 ? Math.floor(at / grid) + 1 : Math.ceil(at / grid) - 1;
  return line * grid;
}

/** Nudges the selected steps; quick presses become one entry. */
export function applyNudge(
  editing: EditingController,
  host: WarWorkflowDesigner,
  direction: WorkflowDirection,
  large = false,
): void {
  const { options, selectedIds } = host;
  if (isHeld(host, selectedIds)) return editing.say('workflowSelectionLocked');
  const step = large
    ? (options.nudgeStepLarge ?? 10)
    : (options.nudgeStep ?? 1);
  const grid = options.nudgeUsesGrid ? (options.gridSize ?? 20) : undefined;
  const [right, down] = DIRECTIONS[direction];
  // The selection is clamped as one, so it keeps its shape at an edge.
  const moving = getMovingRects(host, selectedIds);
  const places = new Map(
    [...getPlaces(host, selectedIds)].map(([id, at]) => {
      const to = {
        x: computeNudged(at.x, right, step, grid),
        y: computeNudged(at.y, down, step, grid),
      };
      const by = { x: to.x - at.x, y: to.y - at.y };
      const clamped = computeClamped(moving, options.bounds, by);
      return [id, { x: at.x + clamped.x, y: at.y + clamped.y }];
    }),
  );
  const key =
    options.history?.coalesceNudges === false
      ? undefined
      : `nudge:${selectedIds.join(' ')}`;
  if (!applyPlaces(editing, host, places, key)) return;
  const [at] = getPlaces(host, selectedIds).values();
  if (at)
    editing.say('workflowPlace', { x: Math.round(at.x), y: Math.round(at.y) });
}
