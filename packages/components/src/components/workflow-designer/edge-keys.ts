/** The keys of the handles of a connection. */
import type { WorkflowPoint } from '@warlockcode/warui-core/workflow-designer/types';
import {
  applyNewWaypoint,
  applyReconnection,
  applyRemovedWaypoint,
  applyWaypoints,
  canReconnect,
  getGrid,
  type ConnectionEnd,
} from './edge-commands.js';
import { getEditedConnection, getRouteEnds } from './edge-handles.js';
import type { EditingController } from './editing-controller.js';
import { getMiddles } from './route.js';
import { getStepName } from './texts.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

const ARROWS: Readonly<Record<string, readonly [number, number]>> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** Moves a bend point by a step, or one line of the grid. */
function applyMove(
  host: WarWorkflowDesigner,
  editing: EditingController,
  index: number,
  [x, y]: readonly [number, number],
  isLarge: boolean,
): void {
  const link = getEditedConnection(host)!;
  const { nudgeStep = 1, nudgeStepLarge = 10 } = host.options;
  const step = getGrid(host) ?? (isLarge ? nudgeStepLarge : nudgeStep);
  const points = (link.waypoints ?? []).map((point, at): WorkflowPoint =>
    at === index ? { x: point.x + x * step, y: point.y + y * step } : point,
  );
  const key = `bend:${link.id}:${index}`;
  applyWaypoints(editing, host, link.id, points, key);
  const at = points[index]!;
  editing.say('workflowPlace', { x: Math.round(at.x), y: Math.round(at.y) });
}

/** Sends an end to the next step, in the order of the flow, that accepts it. */
function applyNextStep(
  host: WarWorkflowDesigner,
  editing: EditingController,
  end: ConnectionEnd,
  way: number,
): void {
  const link = getEditedConnection(host)!;
  const ids = host.flow.steps.map((step) => step.id);
  const from = ids.indexOf(link[end] ?? '');
  for (let offset = 1; offset < ids.length; offset++) {
    const id = ids[(from + way * offset + ids.length * 2) % ids.length]!;
    if (!canReconnect(host, link, end, id)) continue;
    applyReconnection(editing, host, link.id, end, id);
    const step = host.flow.steps.find((item) => item.id === id)!;
    const name = getStepName(step, host.types, host.getText);
    editing.say('workflowConnected', { name });
    return;
  }
  editing.say('workflowNotAllowed');
}

/** True when the key was for the focused handle of a connection. */
export function handleBendKey(
  host: WarWorkflowDesigner,
  editing: EditingController,
  event: KeyboardEvent,
): boolean {
  const key = (event.composedPath()[0] as HTMLElement).dataset?.bend;
  const link = getEditedConnection(host);
  if (!key || !link || event.ctrlKey || event.metaKey) return false;
  const [part, rest] = key.split(':') as ['way' | 'mid' | 'end', string];
  const arrow = ARROWS[event.key];
  const isRemove = event.key === 'Delete' || event.key === 'Backspace';
  const isPress = event.key === 'Enter' || event.key === ' ';
  if (part === 'way' && arrow)
    applyMove(host, editing, Number(rest), arrow, event.shiftKey);
  else if (part === 'way' && isRemove)
    applyRemovedWaypoint(editing, host, link.id, Number(rest));
  else if (part === 'mid' && isPress) {
    const ends = getRouteEnds(host, link.id)!;
    const middles = getMiddles(ends[0], link.waypoints ?? [], ends[1]);
    const index = Number(rest);
    applyNewWaypoint(editing, host, link.id, middles[index]!, index);
  } else if (part === 'end' && arrow)
    applyNextStep(host, editing, rest as ConnectionEnd, arrow[0] || arrow[1]);
  else if (!isRemove && !isPress) return false;
  event.preventDefault();
  event.stopImmediatePropagation();
  return true;
}

/** A double click on a bend point removes it. */
export function handleBendRemove(
  host: WarWorkflowDesigner,
  editing: EditingController,
  event: MouseEvent,
): void {
  const key = (event.composedPath()[0] as HTMLElement).dataset?.bend;
  const link = getEditedConnection(host);
  if (!link || !key?.startsWith('way:')) return;
  applyRemovedWaypoint(editing, host, link.id, Number(key.slice(4)));
}
