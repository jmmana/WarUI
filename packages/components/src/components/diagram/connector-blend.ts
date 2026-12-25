/** The stroke that blends from one colour to another along a connector. */
import type { DiagramRoute } from '@warlockcode/warui-core/diagram/edges';
import type { DiagramConnector, DiagramNode } from '@warlockcode/warui-core/diagram/model';
import { sanitizeDiagramPaint } from '@warlockcode/warui-core/diagram/style';
import { svg, type TemplateResult } from 'lit';
import type { DiagramHost } from './diagram-host.js';

/** The colour of a node: its border, or else its fill. */
function getNodeColor(host: DiagramHost, node: DiagramNode): string | undefined {
  const { style } = host.resolveStyle(node, []);
  const own = typeof style.stroke === 'string' ? style.stroke : style.fill;
  return typeof own === 'string' ? sanitizeDiagramPaint(own) : undefined;
}

/** The gradient of one connector and the paint that refers to it. */
export function renderConnectorBlend(
  host: DiagramHost,
  connector: DiagramConnector,
  route: DiagramRoute,
  source: DiagramNode,
  target: DiagramNode,
): { paint: string; defs: TemplateResult } {
  const value = connector.style?.strokeGradient;
  const colours = typeof value === 'object' ? value : undefined;
  const from = (colours ? sanitizeDiagramPaint(colours.from) : getNodeColor(host, source)) ?? 'currentColor';
  const to = (colours ? sanitizeDiagramPaint(colours.to) : getNodeColor(host, target)) ?? 'currentColor';
  const id = `war-blend-${host.model.connectors.findIndex((other) => other.id === connector.id)}`;
  // User space: the box of a straight line has no height, which would hide it.
  const defs = svg`<linearGradient id=${id} gradientUnits="userSpaceOnUse" x1=${route.source.x} y1=${route.source.y} x2=${route.target.x} y2=${route.target.y}><stop offset="0" stop-color=${from}></stop><stop offset="1" stop-color=${to}></stop></linearGradient>`;
  return { paint: `url(#${id})`, defs };
}
