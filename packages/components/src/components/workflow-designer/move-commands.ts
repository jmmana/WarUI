/** Where steps are, and putting them somewhere else as one edit. */
import type { WorkflowPoint } from '@warlockcode/warui-core/workflow-designer/types';
import { createCanvasModel } from './canvas-model.js';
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

/** Gives steps their places; false when nothing moves or it is refused. */
export function applyPlaces(
  editing: EditingController,
  host: WarWorkflowDesigner,
  places: ReadonlyMap<string, WorkflowPoint>,
): boolean {
  const before = getPlaces(host, [...places.keys()]);
  const moved = [...before].filter(([id, at]) => {
    const to = places.get(id)!;
    return to.x !== at.x || to.y !== at.y;
  });
  const [first] = moved;
  if (!first) return false;
  const { flow } = host;
  const steps = flow.steps.map((step) => {
    const position = places.get(step.id);
    return position ? { ...step, position } : step;
  });
  const step = flow.steps.find((item) => item.id === first[0])!;
  const label =
    moved.length === 1
      ? host.getText('workflowEdit_move', {
          name: getStepName(step, host.types, host.getText),
        })
      : host.getText('workflowEdit_moveMany', { count: moved.length });
  return editing.change(
    { steps, connections: flow.connections },
    'move',
    label,
  );
}

/** Moves steps by a distance. */
export function applyOffset(
  editing: EditingController,
  host: WarWorkflowDesigner,
  ids: readonly string[],
  { x, y }: WorkflowPoint,
): boolean {
  const places = new Map(
    [...getPlaces(host, ids)].map(([id, at]) => [
      id,
      { x: at.x + x, y: at.y + y },
    ]),
  );
  return applyPlaces(editing, host, places);
}
