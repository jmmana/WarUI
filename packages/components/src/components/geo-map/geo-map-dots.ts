/*
 * Thousands of places drawn as a few paths instead of one node each. A dot is
 * a zero-length line with round ends and a stroke that does not scale, so it
 * keeps its size at every zoom and moving the map redraws nothing.
 */
import { svg, type SVGTemplateResult } from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';

/** More markers than this in view are drawn as dots. */
export const DENSE = 1500;

export interface Dot {
  x: number;
  y: number;
  radius: number;
}

interface DotPath {
  d: string;
  size: number;
  color: string;
}

const cache = new WeakMap<readonly Dot[], DotPath[]>();

/** One path per size and colour. */
function getDotPaths(
  dots: readonly Dot[],
  getColor: (index: number) => string,
): DotPath[] {
  let paths = cache.get(dots);
  if (paths) return paths;
  const groups = new Map<string, DotPath>();
  dots.forEach(({ x, y, radius }, i) => {
    const size = Math.round(radius) * 2;
    const color = getColor(i);
    const key = `${size}|${color}`;
    let group = groups.get(key);
    if (!group) groups.set(key, (group = { d: '', size, color }));
    group.d += `M${x.toFixed(2)} ${y.toFixed(2)}h0`;
  });
  paths = [...groups.values()];
  cache.set(dots, paths);
  return paths;
}

/** The dots of every marker; the table holds the same figures as text. */
export function renderDots(
  dots: readonly Dot[],
  getColor: (index: number) => string,
): SVGTemplateResult {
  return svg`<g class="dots" aria-hidden="true">${getDotPaths(
    dots,
    getColor,
  ).map(
    ({ d, size, color }) =>
      svg`<path class="dot" part="point" d=${d}
        vector-effect="non-scaling-stroke"
        style=${cssomStyle({
          'stroke-width': `${size}px`,
          ...(color ? { stroke: color } : {}),
        })}></path>`,
  )}</g>`;
}

/** The dot under a world position, given how large a pixel is there. */
export function getDotAt(
  dots: readonly Dot[],
  x: number,
  y: number,
  unit: number,
): number {
  let found = -1;
  let best = Infinity;
  dots.forEach((dot, i) => {
    const distance = Math.hypot(dot.x - x, dot.y - y) / unit;
    if (distance <= dot.radius + 2 && distance < best) {
      best = distance;
      found = i;
    }
  });
  return found;
}
