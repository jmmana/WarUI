/** The handles of the selected connection: its ends, bend points and middles. */
import type { WorkflowPoint } from '@warlockcode/warui-core/workflow-designer/types';
import {
  getConnection,
  isReconnectable,
  type ConnectionEnd,
} from './edge-commands.js';
import { getProjection, type Projection } from './projection.js';
import { getMiddles } from './route.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

export interface EdgeHandle {
  /** `way:1`, `mid:0`, `end:from`: what the button stands for. */
  readonly key: string;
  readonly at: WorkflowPoint;
  readonly label: string;
}

/** The one selected connection, when its handles are shown. */
export function getEditedConnection(host: WarWorkflowDesigner) {
  const { edgeEditable, reconnectable } = host.options;
  const chosen = host.ui.selectedConnections;
  if (!(edgeEditable || reconnectable) || host.isLocked) return undefined;
  if (chosen.length !== 1 || host.selectedIds.length) return undefined;
  return getConnection(host, chosen[0]!);
}

/** Where the drawn line of a connection starts and ends. */
export function getRouteEnds(
  host: WarWorkflowDesigner,
  id: string,
): [WorkflowPoint, WorkflowPoint] | undefined {
  const canvas = host.renderRoot.querySelector('war-diagram');
  const path = canvas?.shadowRoot?.querySelector<SVGPathElement>(
    `[data-connector-id="${CSS.escape(id)}"] path[d]`,
  );
  if (!path) return undefined;
  const end = path.getTotalLength();
  return [path.getPointAtLength(0), path.getPointAtLength(end)];
}

/** What the selected connection offers. */
function getHandles(host: WarWorkflowDesigner): EdgeHandle[] {
  const link = getEditedConnection(host);
  const ends = link && getRouteEnds(host, link.id);
  if (!link || !ends) return [];
  const t = host.getText;
  const points = link.waypoints ?? [];
  const handles: EdgeHandle[] = [];
  if (host.options.edgeEditable) {
    const count = points.length;
    points.forEach((at, index) => {
      const label = t('workflowWaypoint', { position: index + 1, count });
      handles.push({ key: `way:${index}`, at, label });
    });
    getMiddles(ends[0], points, ends[1]).forEach((at, index) => {
      const label = t('workflowAddWaypoint', { position: index + 1 });
      handles.push({ key: `mid:${index}`, at, label });
    });
  }
  for (const [end, at] of [
    ['from', ends[0]],
    ['to', ends[1]],
  ] as [ConnectionEnd, WorkflowPoint][])
    if (isReconnectable(host, link, end)) {
      const key = end === 'from' ? 'workflowMoveStart' : 'workflowMoveEnd';
      handles.push({ key: `end:${end}`, at, label: t(key) });
    }
  return handles;
}

function renderButton(
  host: WarWorkflowDesigner,
  view: Projection,
  { key, at, label }: EdgeHandle,
): HTMLButtonElement {
  const button = host.ownerDocument.createElement('button');
  button.type = 'button';
  button.className = `bend ${key.split(':')[0]}`;
  button.dataset.bend = key;
  button.setAttribute('aria-label', label);
  button.style.left = `${view.getX(at.x)}px`;
  button.style.top = `${view.getY(at.y)}px`;
  return button;
}

/** Draws the handles again over the canvas, keeping the one with the focus. */
export function renderEdgeHandles(host: WarWorkflowDesigner): void {
  const root = host.shadowRoot!;
  const active = root.activeElement as HTMLElement | null;
  const focused = active?.dataset.bend;
  for (const old of root.querySelectorAll('.bend')) old.remove();
  const handles = getHandles(host);
  const view = handles.length ? getProjection(root) : undefined;
  if (!view) return;
  for (const handle of handles) {
    const button = renderButton(host, view, handle);
    view.main.append(button);
    if (handle.key === focused) button.focus();
  }
}

/** Draws the handles once the canvas has drawn the routes they sit on. */
export async function renderDrawnHandles(
  host: WarWorkflowDesigner,
): Promise<void> {
  const canvas = host.renderRoot.querySelector<
    HTMLElement & { updateComplete: Promise<unknown> }
  >('war-diagram');
  await canvas?.updateComplete;
  renderEdgeHandles(host);
}
