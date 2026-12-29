/** Turns a flow into a laid out diagram model. */
import { layoutDiagram } from '@warlockcode/warui-core/diagram/layout';
import {
  createDiagramModel,
  type DiagramConnector,
  type DiagramModel,
  type DiagramNode,
} from '@warlockcode/warui-core/diagram/model';
import {
  getConnectionOutput,
  getHiddenSteps,
} from '@warlockcode/warui-core/workflow-designer/read';
import type {
  WorkflowConnection,
  WorkflowPoint,
  WorkflowStep,
} from '@warlockcode/warui-core/workflow-designer/types';
import { getLocked } from './lock.js';
import { getDrawOrder } from './order.js';
import {
  getBranchName,
  getStepName,
  getTypeName,
  type Translate,
} from './texts.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

interface Built {
  readonly key: string;
  /** What the layout depends on: a drag only offsets its result. */
  readonly layoutKey: string;
  readonly placed: readonly DiagramNode[];
  readonly model: DiagramModel;
  /** The branch name of each drawn connection, empty for a single way out. */
  readonly branches: ReadonlyMap<string, string>;
}

const built = new WeakMap<WarWorkflowDesigner, Built>();

const NODE = { width: 208, height: 68, x: 0, y: 0, type: 'step' };

/** The id of the placeholder at the empty end of a connection. */
export const getMissingId = (linkId: string): string => `missing:${linkId}`;

/** A null end is drawn as a placeholder; an id nobody has is not drawn. */
function isDrawn(
  link: WorkflowConnection,
  source: WorkflowStep | undefined,
  target: WorkflowStep | undefined,
): boolean {
  if (!link.id.trim() || (!source && !target)) return false;
  return (
    (link.from === null || Boolean(source?.id.trim())) &&
    (link.to === null || Boolean(target?.id.trim()))
  );
}

/** A node for each step that is shown. */
function createNodes(
  host: WarWorkflowDesigner,
  steps: readonly WorkflowStep[],
  t: Translate,
): DiagramNode[] {
  const locked = getLocked(host.flow);
  return [...steps]
    .filter((step) => step.id.trim())
    .map((step) => {
      const name = getStepName(step, host.types, t);
      const status = host.runStatus?.[step.id];
      const parts = [
        name,
        getTypeName(host.types.get(step.type), t),
        status && t(`workflowStatus_${status}`),
        locked.has(step.id) && t('workflowLockedState'),
      ];
      return {
        ...NODE,
        id: step.id,
        data: { label: parts.filter(Boolean).join(', ') },
      };
    });
}

/** The steps and connections that can be drawn: unique ids, both ends present. */
function getGraph(host: WarWorkflowDesigner, t: Translate) {
  const steps = new Map(host.flow.steps.map((step) => [step.id, step]));
  const branches = new Map<string, string>();
  const hidden = getHiddenSteps(host.flow);
  const nodes = createNodes(
    host,
    [...steps.values()].filter((step) => !hidden.has(step.id)),
    t,
  );
  const connectors: DiagramConnector[] = [];
  for (const link of host.flow.connections) {
    const known = (id: string | null) =>
      id === null ? undefined : steps.get(id);
    const [source, target] = [known(link.from), known(link.to)];
    if (branches.has(link.id) || !isDrawn(link, source, target)) continue;
    // An end inside a collapsed step is drawn on that step.
    const show = (id: string | null) =>
      id === null ? null : (hidden.get(id) ?? id);
    const [from, to] = [show(link.from), show(link.to)];
    if (from === to && (from !== link.from || to !== link.to)) continue;
    const gone = getMissingId(link.id);
    if (!source || !target)
      nodes.push({
        ...NODE,
        id: gone,
        data: { label: t('workflowMissingStep') },
      });
    const output = getConnectionOutput(host.flow, host.types, link);
    branches.set(
      link.id,
      source ? getBranchName(source, host.types, output, t) : '',
    );
    connectors.push({
      source: { nodeId: from ?? gone },
      target: { nodeId: to ?? gone },
      id: link.id,
      type: 'orthogonal',
      targetDecorator: 'arrow',
    });
  }
  return { nodes, connectors, branches };
}

/** The size each step was given, with the one a resize is showing. */
function getSizes(
  host: WarWorkflowDesigner,
): Map<string, Partial<DiagramNode>> {
  const sizes = new Map<string, Partial<DiagramNode>>(
    host.flow.steps.map((step) => [step.id, { ...step.size }]),
  );
  const { resized } = host.ui;
  if (resized) sizes.set(resized.id, resized.box);
  return sizes;
}

/** The bend points of each connection, with the ones a drag is showing. */
function getRoutes(host: WarWorkflowDesigner) {
  const routes = new Map(
    host.flow.connections.flatMap((link) =>
      link.waypoints?.length ? [[link.id, link.waypoints] as const] : [],
    ),
  );
  const { route } = host.ui;
  if (route) routes.set(route.id, route.waypoints);
  return routes;
}

/** The nodes as drawn now: in stacking order, with their size and drag offset. */
function getDrawnNodes(
  host: WarWorkflowDesigner,
  placed: readonly DiagramNode[],
  sizes: ReadonlyMap<string, Partial<DiagramNode>>,
): DiagramNode[] {
  const { drag } = host.ui;
  const rank = new Map(
    getDrawOrder(host.flow.steps).map((id, index) => [id, index]),
  );
  const at = (node: DiagramNode) => rank.get(node.id) ?? rank.size;
  return [...placed]
    .sort((a, b) => at(a) - at(b))
    .map((plain) => {
      // The layout uses one size for every step, so a resize moves no other.
      const node = { ...plain, ...sizes.get(plain.id) };
      const by = drag?.ids.includes(node.id) ? drag : undefined;
      return by ? { ...node, x: node.x + by.x, y: node.y + by.y } : node;
    });
}

/** The model of the placed nodes and the connections with their bend points. */
function createModel(
  nodes: DiagramNode[],
  connectors: DiagramConnector[],
  routes: ReadonlyMap<string, readonly WorkflowPoint[]>,
): DiagramModel {
  return createDiagramModel({
    nodes,
    connectors: connectors.map((link) => {
      const points = routes.get(link.id);
      // Only a polyline goes through bend points.
      return points
        ? { ...link, type: 'polyline' as const, points: [...points] }
        : link;
    }),
  });
}

/** Lays the nodes out; a step the user placed keeps its own position. */
function computePlaced(
  nodes: DiagramNode[],
  connectors: DiagramConnector[],
  orientation: 'TB' | 'LR' | 'RL',
  own: ReadonlyMap<string, WorkflowPoint | undefined>,
): DiagramNode[] {
  const places = layoutDiagram(nodes, connectors, {
    orientation,
    spacing: { x: 40, y: 60 },
    alignment: 'center',
  });
  return nodes.map((node) => {
    const at = own.get(node.id);
    const isSet = at && Number.isFinite(at.x) && Number.isFinite(at.y);
    return { ...node, ...places.get(node.id), ...(isSet ? at : {}) };
  });
}

/** The diagram of the flow; laid out again only when something drawn changes. */
export function createCanvasModel(
  host: WarWorkflowDesigner,
  t: Translate,
): Built {
  const { nodes, connectors, branches } = getGraph(host, t);
  const sideways = host.matches(':dir(rtl)') ? 'RL' : 'LR';
  const orientation = host.orientation === 'horizontal' ? sideways : 'TB';
  const own = new Map(
    host.flow.steps.map((step) => [step.id, step.position] as const),
  );
  const { drag } = host.ui;
  const layoutKey = JSON.stringify([
    host.flow.steps.map((step) => [step.zIndex, step.parent]),
    nodes,
    connectors,
    [...branches],
    orientation,
    [...own.values()],
  ]);
  const sizes = getSizes(host);
  const routes = getRoutes(host);
  const key =
    layoutKey + JSON.stringify([drag, [...sizes.values()], [...routes]]);
  const last = built.get(host);
  if (last?.key === key) return last;
  const placed =
    last?.layoutKey === layoutKey
      ? last.placed
      : computePlaced(nodes, connectors, orientation, own);
  const moved = getDrawnNodes(host, placed, sizes);
  const next = {
    key,
    layoutKey,
    placed,
    model: createModel(moved, connectors, routes),
    branches,
  };
  built.set(host, next);
  return next;
}
