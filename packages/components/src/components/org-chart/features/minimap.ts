import type { OrgLayout } from '../org-layout.js';
import { svg } from 'lit';
import type { ChartBox } from '../../chart-kit/chart-element.js';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Host = Record<string, any>;
export function render(
  host: Host,
  layout: OrgLayout,
  box: ChartBox,
  z: number,
  tx: number,
  ty: number,
) {
  const w = 120;
  const h = 80;
  const s = Math.min((w - 8) / layout.width, (h - 8) / layout.height);
  const x0 = box.width - w - 8;
  const y0 = box.height - h - 8;
  return svg`<g part="minimap" aria-hidden="true" transform="translate(${x0} ${y0})">
    <rect width=${w} height=${h} style="fill:var(--war-color-surface);stroke:var(--war-color-border)"></rect>
    <g transform="translate(4 4) scale(${s})">${layout.placed.map((p) => svg`<rect x=${p.x} y=${p.y} width=${p.width} height=${p.height} style="fill:var(--war-color-on-surface);opacity:.45"></rect>`)}
    <rect x=${-tx / z} y=${-ty / z} width=${box.width / z} height=${box.height / z} style="fill:var(--war-color-primary);fill-opacity:.12;stroke:var(--war-color-primary);stroke-width:${2 / s}"></rect></g></svg>`;
}
