/** Shared frame and mark drawing of the `war-bar-chart` category axis. */
import { svg } from 'lit';
import type { AxisContext } from './bar-chart-axis.js';

export interface AxisFrame {
  c: AxisContext;
  edge: number;
  /** +1 when the labels grow towards larger screen coordinates. */
  outward: number;
  at: (index: number) => number;
}

/** Draws one tick or band line across the axis. */
export function renderMark(
  f: AxisFrame,
  v: number,
  from: number,
  to: number,
  kind: string,
) {
  const horizontal = f.c.horizontal;
  return svg`<line class=${kind}
      x1=${horizontal ? from : v} x2=${horizontal ? to : v}
      y1=${horizontal ? v : from} y2=${horizontal ? v : to}></line>`;
}
