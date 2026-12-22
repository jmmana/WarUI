/** Other tilings, round tiles, images, centred labels and stable order of the treemap. */
import { svg, type SVGTemplateResult } from 'lit';
import { field } from '../../chart-kit/chart-element.js';
import type { WarHierarchyNode } from '../../chart-kit/hierarchy.js';
import { getTreemapLayout, type WarTreemapRect } from '../treemap-layout.js';
import { renderTileLabel, renderTileShape } from '../treemap-tile.js';
import type { WarTreemap } from '../war-treemap.js';

export { getTreemapLayout as layoutTiles };

/** Keeps the tiles in the order in which they were first seen. */
export function getFirstSeenOrder(list: WarHierarchyNode[], order: Map<string, number>): WarHierarchyNode[] {
  for (const n of list) if (!order.has(n.key)) order.set(n.key, order.size);
  return list.sort((a, b) => order.get(a.key)! - order.get(b.key)!);
}

/** True when tiles are drawn as circles. */
export function isRoundTile(chart: WarTreemap): boolean {
  return chart.shape === 'ellipse' || chart.tile === 'pack';
}

/** Shape, image and label of one tile, as the options ask for them. */
export function renderStyledTile(
  chart: WarTreemap,
  r: WarTreemapRect,
  style: unknown,
  { isBranch, text, raw }: { isBranch: boolean; text: string; raw: unknown },
): SVGTemplateResult {
  const isRound = isRoundTile(chart);
  const shape = isRound
    ? svg`<ellipse class="shape" cx=${r.x + r.width / 2} cy=${r.y + r.height / 2} rx=${r.width / 2} ry=${r.height / 2} style=${style}></ellipse>`
    : renderTileShape(r, chart.radius, style);
  const image = chart.imageField
    ? (field(raw, chart.imageField) as string | undefined)
    : undefined;
  const align = chart.labelAlign;
  const isCentered = align === 'center' || isRound;
  const x = isCentered
    ? r.x + r.width / 2
    : align === 'end'
      ? r.x + r.width - 3
      : r.x + 3;
  const anchor = isCentered ? 'middle' : align === 'end' ? 'end' : 'start';
  const y = isRound && !isBranch ? r.y + r.height / 2 + 4 : r.y + 13;
  return svg`${shape}${image ? svg`<image href=${image} x=${r.x + r.width / 2 - 10} y=${r.y + r.height / 2 - 10} width="20" height="20" aria-hidden="true"></image>` : ''}
      ${renderTileLabel(r, text, x, anchor, y)}`;
}
