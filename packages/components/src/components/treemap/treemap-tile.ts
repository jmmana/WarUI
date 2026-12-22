import { svg, type SVGTemplateResult } from 'lit';
import type { WarTreemapRect } from './treemap-layout.js';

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

/** Rectangle of one tile, with its style text already resolved. */
export function renderTileShape(
  r: WarTreemapRect,
  radius: number,
  style: unknown,
): SVGTemplateResult {
  return svg`<rect class="shape" x=${r.x} y=${r.y} width=${r.width} height=${r.height} rx=${Math.min(radius, r.width / 2, r.height / 2)} style=${style}></rect>`;
}

/** Text label of one tile at a point; `text` is empty for branches with a header. */
export function renderTileLabel(
  r: WarTreemapRect,
  text: string,
  x = r.x + 3,
  anchor = 'start',
  y = r.y + 13,
): SVGTemplateResult | '' {
  const room = Math.floor((r.width - 6) / 7);
  const fitted =
    text.length <= room ? text : room > 1 ? `${text.slice(0, room - 1)}…` : '';
  return fitted && r.height >= 15
    ? svg`<text part="node-label" aria-hidden="true" x=${x} y=${y} text-anchor=${anchor} paint-order="stroke" stroke="var(--war-color-surface)" stroke-width="3px">${fitted}</text>`
    : '';
}

export { getOrderedTiles } from './treemap-order.js';
