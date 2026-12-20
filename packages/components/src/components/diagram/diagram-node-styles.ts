import type { DiagramConnector,DiagramNode,DiagramPoint } from '@warlockcode/warui-core/diagram/model';
import type { DiagramLazyShapeSet,DiagramNodeInput,DiagramShapeAnchor } from '@warlockcode/warui-core/diagram/shapes';
import { getDiagramShapeAnchors,intersectDiagramShapeOutline,normalizeDiagramNode,resolveDiagramNodeSize } from '@warlockcode/warui-core/diagram/shapes';
import type { DiagramNodeState,DiagramNodeStyle,DiagramResolvedStyle } from '@warlockcode/warui-core/diagram/style';
import { resolveDiagramNodeStyle } from '@warlockcode/warui-core/diagram/style';
import { NODE_THEME } from './diagram-constants.js';
import type { DiagramHost } from './diagram-host.js';
import type { WarDiagram } from './war-diagram.js';

/** Executes getComputedNodeStyle for WarDiagram. */
export function getComputedNodeStyle(host: DiagramHost, id: string,): (DiagramResolvedStyle & { states: DiagramNodeState[] }) | undefined {
  const node = host.model.getNode(id);
  if (!node) return undefined;
  const states = statesOf(host, node);
  return { ...host.resolveStyle(node, states), states };
}

/** Executes statesOf for WarDiagram. */
export function statesOf(host: DiagramHost, node: DiagramNode): DiagramNodeState[] {
  const states: DiagramNodeState[] = [];
  if (host.hoveredId === node.id) states.push('hover');
  if (host.focusedId === node.id) states.push('focused');
  if (host.highlightedIds.includes(node.id)) states.push('highlighted');
  if (host.selectedIds.includes(node.id)) states.push('selected');
  if (node.disabled) states.push('disabled');
  return states;
}

/** Executes resolveStyle for WarDiagram. */
export function resolveStyle(host: DiagramHost, node: DiagramNode, states: readonly DiagramNodeState[],): DiagramResolvedStyle {
  const shape = (host.constructor as unknown as typeof WarDiagram).shapes.resolve(node.shape);
  return resolveDiagramNodeStyle({
    theme: NODE_THEME,
    shape: shape.name,
    shapeDefinition: shape.definition.defaultStyle,
    shapeDefaults: host.shapeDefaults[shape.name],
    classes: (node.classes ?? []).map(
      (name) => [name, host.styleClasses[name]] as const,
    ),
    node: node.style,
    states,
  });
}

/** Computes highContrastActive for WarDiagram. */
export function highContrastActive(host: DiagramHost): boolean {
  if (host.highContrast === 'on') return true;
  if (host.highContrast === 'off') return false;
  const view = host.ownerDocument.defaultView;
  if (typeof view?.matchMedia !== 'function') return false;
  return (
    view.matchMedia('(forced-colors: active)').matches ||
    view.matchMedia('(prefers-contrast: more)').matches
  );
}

/** Executes setNodeState for WarDiagram. */
export function setNodeState(host: DiagramHost, kind: 'hoveredId' | 'focusedId', id: string | undefined,): void {
  const previous = host[kind];
  if (previous === id) return;
  host[kind] = id;
  for (const changed of [previous, id])
    if (changed !== undefined)
      host.emit('node-state-change', {
        id: changed,
        states: host.getNodeStates(changed),
      });
}

/** Executes loadShapeSet for WarDiagram. */
export function loadShapeSet(host: DiagramHost, set: DiagramLazyShapeSet): void {
  if (host.requestedShapeSets.has(set)) return;
  host.requestedShapeSets.add(set);
  void (host.constructor as unknown as typeof WarDiagram).shapes.load(set).then(
    () => host.requestUpdate(),
    () => host.requestedShapeSets.delete(set),
  );
}

/** Executes getConnector for WarDiagram. */
export function getConnector(host: DiagramHost, id: string): DiagramConnector | undefined {
  return host.model.connectors.find((connector) => connector.id === id);
}

/** Executes addConnector for WarDiagram. */
export function addConnector(host: DiagramHost, connector: DiagramConnector): void {
  host.model.addConnector(connector);
  host.requestUpdate();
  host.emit('connector-add', { connector: host.getConnector(connector.id) });
}

/** Executes completeNode for WarDiagram. */
export function completeNode(host: DiagramHost, input: DiagramNodeInput): DiagramNode {
  if (resolveDiagramNodeSize(input).conflict)
    console.warn(
      `Diagram node ${input.id} has a minimum size above its maximum; the minimum is used.`,
    );
  return normalizeDiagramNode(input);
}

/** Executes updateNode for WarDiagram. */
export function updateNode(host: DiagramHost, id: string, update: Partial<Omit<DiagramNode, 'id'>>,): DiagramNode | undefined {
  const previous = host.model.getNode(id);
  if (!previous) return undefined;
  const merged = completeNode(host, { ...previous, ...update, id });
  const clamped =
    (update.width !== undefined && update.width !== merged.width) ||
    (update.height !== undefined && update.height !== merged.height);
  host.model.updateNode(id, {
    ...update,
    width: merged.width,
    height: merged.height,
  });
  const node = host.model.getNode(id)!;
  host.requestUpdate();
  if (previous.width !== node.width || previous.height !== node.height)
    host.emit('node-resize', {
      id,
      previous: { width: previous.width, height: previous.height },
      size: { width: node.width, height: node.height },
      clamped,
    });
  const before = previous.shape ?? null;
  const after = node.shape ?? null;
  if (before !== after)
    host.emit('shape-change', { id, previous: before, shape: after });
  return node;
}

/** Executes getShapeAnchors for WarDiagram. */
export function getShapeAnchors(host: DiagramHost, id: string): DiagramShapeAnchor[] {
  const node = host.model.getNode(id);
  return node ? getDiagramShapeAnchors(node, (host.constructor as unknown as typeof WarDiagram).shapes) : [];
}

/** Executes intersectShapeOutline for WarDiagram. */
export function intersectShapeOutline(host: DiagramHost, id: string, toward: DiagramPoint): DiagramPoint | null {
  const node = host.model.getNode(id);
  return node
    ? intersectDiagramShapeOutline(node, toward, (host.constructor as unknown as typeof WarDiagram).shapes)
    : null;
}

/** Executes defineStyleClass for WarDiagram. */
export function defineStyleClass(host: DiagramHost, name: string, style: DiagramNodeStyle): void {
  host.styleClasses = { ...host.styleClasses, [name]: style };
}

/** Executes addNodeClass for WarDiagram. */
export function addNodeClass(host: DiagramHost, id: string, name: string): boolean {
  const node = host.model.getNode(id);
  if (!node) return false;
  if (!node.classes?.includes(name)) {
    host.model.updateNode(id, { classes: [...(node.classes ?? []), name] });
    host.requestUpdate();
  }
  return true;
}

/** Executes removeNodeClass for WarDiagram. */
export function removeNodeClass(host: DiagramHost, id: string, name: string): boolean {
  const node = host.model.getNode(id);
  if (!node) return false;
  if (node.classes?.includes(name)) {
    host.model.updateNode(id, {
      classes: node.classes.filter((item) => item !== name),
    });
    host.requestUpdate();
  }
  return true;
}

/** Executes setShapeDefaults for WarDiagram. */
export function setShapeDefaults(host: DiagramHost, shape: string, style: DiagramNodeStyle | undefined): void {
  const next = { ...host.shapeDefaults };
  const key = shape.trim().toLowerCase();
  if (style) next[key] = style;
  else delete next[key];
  host.shapeDefaults = next;
}

/** Executes getShapeDefaults for WarDiagram. */
export function getShapeDefaults(host: DiagramHost, shape: string): DiagramNodeStyle | undefined {
  return host.shapeDefaults[shape.trim().toLowerCase()];
}

/** Executes getNodeStates for WarDiagram. */
export function getNodeStates(host: DiagramHost, id: string): DiagramNodeState[] {
  const node = host.model.getNode(id);
  if (!node) return [];
  return statesOf(host, node);
}
