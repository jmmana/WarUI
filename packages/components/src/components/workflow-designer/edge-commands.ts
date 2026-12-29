/** Reshaping and reconnecting a connection, as one edit each. */
import {
  canConnect,
  disconnect,
} from '@warlockcode/warui-core/workflow-designer/model';
import type {
  WorkflowConnection,
  WorkflowDirection,
  WorkflowPoint,
} from '@warlockcode/warui-core/workflow-designer/types';
import type { EditingController } from './editing-controller.js';
import { getLocked } from './lock.js';
import { computeOnGrid } from './route.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

export type ConnectionEnd = 'from' | 'to';

/** The grid bend points snap to, when snapping is on. */
export function getGrid(host: WarWorkflowDesigner): number | undefined {
  const { snapToGrid, gridSize = 20 } = host.options;
  return snapToGrid ? gridSize : undefined;
}

/** The connection with this id. */
export function getConnection(
  host: WarWorkflowDesigner,
  id: string,
): WorkflowConnection | undefined {
  return host.flow.connections.find((item) => item.id === id);
}

/** Replaces one connection and reports its new route. */
function applyConnection(
  editing: EditingController,
  host: WarWorkflowDesigner,
  next: WorkflowConnection,
  mergeKey?: string,
): boolean {
  const connections = host.flow.connections.map((item) =>
    item.id === next.id ? next : item,
  );
  const value = { steps: host.flow.steps, connections };
  const label = host.getText('workflowEdit_route');
  if (!editing.change(value, 'update', label, mergeKey)) return false;
  const { id, from, to, waypoints = [] } = next;
  host.notify('edge-route-change', { id, from, to, waypoints });
  return true;
}

/** Gives a connection these bend points; none leaves the automatic route. */
export function applyWaypoints(
  editing: EditingController,
  host: WarWorkflowDesigner,
  id: string,
  waypoints: readonly WorkflowPoint[],
  mergeKey?: string,
): boolean {
  const link = getConnection(host, id);
  if (!link) return false;
  const next: {
    -readonly [K in keyof WorkflowConnection]: WorkflowConnection[K];
  } = { ...link, waypoints };
  if (!waypoints.length) delete next.waypoints;
  return applyConnection(editing, host, next, mergeKey);
}

/** Adds a bend point at `index`, the last one by default. */
export function applyNewWaypoint(
  editing: EditingController,
  host: WarWorkflowDesigner,
  id: string,
  point: WorkflowPoint,
  index?: number,
): boolean {
  // A point that is not finite would be saved as null.
  if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) return false;
  const points = [...(getConnection(host, id)?.waypoints ?? [])];
  points.splice(index ?? points.length, 0, computeOnGrid(point, getGrid(host)));
  return applyWaypoints(editing, host, id, points);
}

/** Removes the bend point at `index`. */
export function applyRemovedWaypoint(
  editing: EditingController,
  host: WarWorkflowDesigner,
  id: string,
  index: number,
): boolean {
  const points = getConnection(host, id)?.waypoints ?? [];
  if (!points[index]) return false;
  const rest = points.filter((_, at) => at !== index);
  return applyWaypoints(editing, host, id, rest);
}

/** True when an end of a connection may be dragged to another step. */
export function isReconnectable(
  host: WarWorkflowDesigner,
  link: WorkflowConnection,
  end: ConnectionEnd,
): boolean {
  if (!host.options.reconnectable) return false;
  const step = link[end];
  return step === null || !getLocked(host.flow).has(step);
}

/** True when `end` of a connection may be moved to `stepId`. */
export function canReconnect(
  host: WarWorkflowDesigner,
  link: WorkflowConnection,
  end: ConnectionEnd,
  stepId: string,
): boolean {
  const other = end === 'from' ? link.to : link.from;
  if (stepId === link[end] || other === null) return false;
  const full = (host.options.lockMode ?? 'position') !== 'position';
  if (full && getLocked(host.flow).has(stepId)) return false;
  const [from, to] = end === 'from' ? [stepId, other] : [other, stepId];
  const without = disconnect(host.flow, link.id);
  const output = end === 'from' ? undefined : link.output;
  if (!canConnect(without, host.types, from, to, output)) return false;
  return host.options.isValidReconnection?.(link, end, stepId) ?? true;
}

/** Moves one end to another step; false when that is not allowed. */
export function applyReconnection(
  editing: EditingController,
  host: WarWorkflowDesigner,
  id: string,
  end: ConnectionEnd,
  stepId: string,
): boolean {
  const link = getConnection(host, id);
  if (!link || !canReconnect(host, link, end, stepId)) return false;
  // A new start takes its first way out.
  const { output, ...plain } = link;
  const next =
    end === 'from' || output === undefined
      ? { ...plain, [end]: stepId }
      : { ...plain, output, [end]: stepId };
  return applyConnection(editing, host, next);
}

/** Moves the bend points of the selected connections; true when any moved. */
export function applyShift(
  editing: EditingController,
  host: WarWorkflowDesigner,
  { x, y }: WorkflowPoint,
): boolean {
  const chosen = host.ui.selectedConnections;
  let isMoved = false;
  const connections = host.flow.connections.map((link) => {
    if (!chosen.includes(link.id) || !link.waypoints?.length) return link;
    isMoved = true;
    const waypoints = link.waypoints.map((p) => ({ x: p.x + x, y: p.y + y }));
    return { ...link, waypoints };
  });
  if (!isMoved) return false;
  const value = { steps: host.flow.steps, connections };
  const label = host.getText('workflowEdit_route');
  return editing.change(value, 'update', label, `shift:${chosen.join(' ')}`);
}

/** How far a nudge takes the bend points. */
export function getNudge(
  host: WarWorkflowDesigner,
  direction: WorkflowDirection,
  large = false,
): WorkflowPoint {
  const { nudgeStep = 1, nudgeStepLarge = 10 } = host.options;
  const step = large ? nudgeStepLarge : nudgeStep;
  const x = direction === 'left' ? -step : direction === 'right' ? step : 0;
  const y = direction === 'up' ? -step : direction === 'down' ? step : 0;
  return { x, y };
}
