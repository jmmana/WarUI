import { svg, type SVGTemplateResult } from 'lit';
import { field } from '../chart-kit/chart-element.js';
import type { WarHierarchyNode } from '../chart-kit/hierarchy.js';
import type { WarTreemapRect } from './treemap-layout.js';

/** Nodes with a value, in their first order when `stable`. */
export function getOrderedTiles(
  list: WarHierarchyNode[],
  order: Map<string, number> | undefined,
): WarHierarchyNode[] {
  const own = list.filter((n) => n.value > 0);
  if (!order) return own;
  for (const n of own) if (!order.has(n.key)) order.set(n.key, order.size);
  return own.sort((a, b) => order.get(a.key)! - order.get(b.key)!);
}

/** Shrinks a laid-out rectangle by half the gap on every side. */
export function getInsetRect(raw: WarTreemapRect, gap: number): WarTreemapRect {
  return {
    x: raw.x + gap / 2,
    y: raw.y + gap / 2,
    width: Math.max(0, raw.width - gap),
    height: Math.max(0, raw.height - gap),
  };
}

/** Area inside a branch tile left for its children, below `top`. */
export function getChildArea(
  r: WarTreemapRect,
  top: number,
  padding: number,
): WarTreemapRect {
  return {
    x: r.x + padding,
    y: r.y + top,
    width: Math.max(0, r.width - padding * 2),
    height: Math.max(0, r.height - top - padding),
  };
}

/** Rectangle or ellipse of one tile, with its style text already resolved. */
export function renderTileShape(
  r: WarTreemapRect,
  isRound: boolean,
  radius: number,
  style: unknown,
): SVGTemplateResult {
  return isRound
    ? svg`<ellipse class="shape" cx=${r.x + r.width / 2} cy=${r.y + r.height / 2} rx=${r.width / 2} ry=${r.height / 2} style=${style}></ellipse>`
    : svg`<rect class="shape" x=${r.x} y=${r.y} width=${r.width} height=${r.height} rx=${Math.min(radius, r.width / 2, r.height / 2)} style=${style}></rect>`;
}

/** Image and text label of one tile; `text` is empty for branches with a header. */
export function renderTileLabel(
  r: WarTreemapRect,
  isRound: boolean,
  align: 'start' | 'center' | 'end',
  isBranch: boolean,
  text: string,
  raw: unknown,
  imageField: string | undefined,
): SVGTemplateResult {
  const image = imageField
    ? (field(raw, imageField) as string | undefined)
    : undefined;
  const room = Math.floor((r.width - 6) / 7);
  const fitted =
    text.length <= room ? text : room > 1 ? `${text.slice(0, room - 1)}…` : '';
  const centered = align === 'center' || isRound;
  const x = centered
    ? r.x + r.width / 2
    : align === 'end'
      ? r.x + r.width - 3
      : r.x + 3;
  const anchor = centered ? 'middle' : align === 'end' ? 'end' : 'start';
  const y = isRound && !isBranch ? r.y + r.height / 2 + 4 : r.y + 13;
  return svg`${image ? svg`<image href=${image} x=${r.x + r.width / 2 - 10} y=${r.y + r.height / 2 - 10} width="20" height="20" aria-hidden="true"></image>` : ''}
      ${
        fitted && r.height >= 15
          ? svg`<text part="node-label" aria-hidden="true" x=${x} y=${y} text-anchor=${anchor} paint-order="stroke" stroke="var(--war-color-surface)" stroke-width="3px">${fitted}</text>`
          : ''
      }`;
}
