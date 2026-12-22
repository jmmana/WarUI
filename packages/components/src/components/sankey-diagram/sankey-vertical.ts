/** Top to bottom orientation and inside labels of the sankey diagram. */
import { svg, type SVGTemplateResult } from 'lit';
import type { ChartBox } from '../chart-kit/chart-element.js';

/** Room of the flow when it runs from top to bottom. */
export function getVerticalRoom(box: ChartBox): { left: number; top: number; length: number; breadth: number } {
  return {
    left: 16,
    top: 16,
    length: Math.max(60, box.height - 70),
    breadth: Math.max(60, box.width - 32),
  };
}

/** Curve of a link that runs from top to bottom. */
export function getDownwardPath([x0, y0]: [number, number], [x1, y1]: [number, number], isBack: boolean, curvature: number): string {
  return isBack
    ? `M${x0} ${y0}C${x0 + 60} ${y0} ${x1 + 60} ${y1} ${x1} ${y1}`
    : `M${x0} ${y0}C${x0} ${y0 + (y1 - y0) * curvature} ${x1} ${y0 + (y1 - y0) * (1 - curvature)} ${x1} ${y1}`;
}

/** The label lines under a node. */
export function renderLabelsBelow(lines: string[], x: number, y: number, fontSize: number): SVGTemplateResult[] {
  return lines.map(
    (l, k) =>
      svg`<text part="node-label" aria-hidden="true" x=${x} y=${y + k * (fontSize + 2)} text-anchor="middle" style="font-size:${fontSize}px;fill:var(--war-color-on-surface)">${l}</text>`,
  );
}

/** The label lines written over the bar of a node. */
export function renderLabelsInside(lines: string[], x: number, y: number, fontSize: number): SVGTemplateResult[] {
  return lines.map(
    (l, k) =>
      svg`<text part="node-label" aria-hidden="true" x=${x} y=${y + k * (fontSize + 2)} dominant-baseline="central"
              text-anchor="middle"
              style="font-size:${fontSize - (k ? 1 : 0)}px;font-weight:${k ? 400 : 600};fill:var(--war-color-on-surface);paint-order:stroke;stroke:var(--war-color-surface);stroke-width:3px;${k ? 'opacity:.75' : ''}">${l}</text>`,
  );
}
