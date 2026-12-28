/**
 * Paint the diagram only sometimes needs: connectors that blend two colours, and
 * what the application draws for a node in an export (`exportNode`), cleaned
 * like the rest of the file. Loaded as part of the `exportFiles` feature.
 */
import type { DiagramRoute } from '@warlockcode/warui-core/diagram/edges';
import type {
  DiagramConnector,
  DiagramNode,
} from '@warlockcode/warui-core/diagram/model';
import { sanitizeDiagramPaint } from '@warlockcode/warui-core/diagram/style';
import { nothing, svg } from 'lit';
import type { DiagramHost } from './diagram-host.js';
import { createSafeSvg } from './export-sanitizer.js';

/** The colour of a node: its border, or else its fill. */
function getNodeColor(
  host: DiagramHost,
  node: DiagramNode,
): string | undefined {
  const { style } = host.resolveStyle(node, []);
  const own = typeof style.stroke === 'string' ? style.stroke : style.fill;
  return typeof own === 'string' ? sanitizeDiagramPaint(own) : undefined;
}

/** Paints one connector with a gradient, unless a state colour has to show. */
export function render(
  host: DiagramHost,
  connector: DiagramConnector,
  line: { stroke?: string },
  route: DiagramRoute,
  hasStateColor: boolean,
) {
  const value = connector.style?.strokeGradient;
  const source = host.model.getNode(connector.source.nodeId);
  const target = host.model.getNode(connector.target.nodeId);
  if (hasStateColor || host.highContrastActive || !source || !target)
    return nothing;
  const colours = typeof value === 'object' ? value : undefined;
  const from =
    (colours
      ? sanitizeDiagramPaint(colours.from)
      : getNodeColor(host, source)) ?? 'currentColor';
  const to =
    (colours ? sanitizeDiagramPaint(colours.to) : getNodeColor(host, target)) ??
    'currentColor';
  const id = `war-blend-${host.model.connectors.findIndex((other) => other.id === connector.id)}`;
  line.stroke = `url(#${id})`;
  // User space: the box of a straight line has no height, which would hide it.
  return svg`<linearGradient id=${id} gradientUnits="userSpaceOnUse" x1=${route.source.x} y1=${route.source.y} x2=${route.target.x} y2=${route.target.y}><stop offset="0" stop-color=${from}></stop><stop offset="1" stop-color=${to}></stop></linearGradient>`;
}

/** Writes the colour each gradient stop has on screen: a file has no theme to resolve it. */
function applyStopColors(host: DiagramHost, clone: Element): void {
  for (const stop of clone.querySelectorAll('stop')) {
    const live = host.shadowRoot?.querySelector(
      `[id="${stop.parentElement!.id}"] [offset="${stop.getAttribute('offset')}"]`,
    );
    if (live)
      stop.setAttribute(
        'style',
        `stop-color:${getComputedStyle(live).getPropertyValue('stop-color')}`,
      );
  }
}

/** The child of the diagram that is slotted over a node, if any. */
function getSlottedElement(host: HTMLElement, id: string): Element | null {
  const name = `node:${id}`;
  return (
    [...host.children].find((child) => child.getAttribute('slot') === name) ??
    null
  );
}

/** Puts the application's drawing over a node, in place of its texts. */
function setNodeDrawing(
  group: Element,
  node: DiagramNode,
  content: Element,
): void {
  group
    .querySelectorAll(
      ':scope > .node-label, :scope > .er-title, :scope > .er-row',
    )
    .forEach((drawn) => drawn.remove());
  const added = group.ownerDocument.importNode(content, true);
  // A table is drawn in diagram coordinates, so its group does not move what it holds.
  if (!group.hasAttribute('transform'))
    added.setAttribute('transform', `translate(${node.x} ${node.y})`);
  group.append(added);
}

/** Finishes the cloned diagram: its gradients, and the application's drawing of each node. */
export function applyExportContent(host: DiagramHost, clone: Element): void {
  applyStopColors(host, clone);
  const draw = host.exportNode;
  if (!draw) return;
  for (const group of clone.querySelectorAll('g[data-node-id]')) {
    const node = host.model.getNode(group.getAttribute('data-node-id')!);
    if (!node) continue;
    let content: Element | undefined;
    try {
      const { width, height } = node;
      content = createSafeSvg(
        draw({
          node,
          width,
          height,
          element: getSlottedElement(host, node.id),
        }),
      );
    } catch (error) {
      // One failing node keeps its default drawing; the export goes on.
      console.warn(`war-diagram: exportNode failed for "${node.id}"`, error);
    }
    if (content) setNodeDrawing(group, node, content);
  }
}
