/** The value axes on screen and the size of their tick marks. */
import type { Domain } from '../line-chart-core-types.js';
import type { LineScene } from '../line-chart-scene.js';
import { isAxisOnRight } from './value-axis-sides.js';
import type {
  WarLineChartTickStyle,
  WarLineChartYAxis,
} from '../line-chart-types.js';

/** One value axis as drawn: its options, domain, mapping and side. */
export interface DrawnAxis {
  options: WarLineChartYAxis;
  domain: Domain;
  at: (value: number) => number;
  isEnd: boolean;
}

/** The value axes on screen. */
export function getDrawnAxes(scene: LineScene): DrawnAxis[] {
  const { chart, domain, domain2, yAt, yAt2 } = scene;
  const out: DrawnAxis[] = [
    {
      options: chart.yAxis ?? {},
      domain,
      at: yAt,
      isEnd: isAxisOnRight(chart, 'y'),
    },
  ];
  if (domain2)
    out.push({
      options: chart.y2Axis ?? {},
      domain: domain2,
      at: yAt2,
      isEnd: isAxisOnRight(chart, 'y2'),
    });
  return out;
}

/** What says how long the tick marks of an axis are. */
export interface TickOptions {
  tickSize?: number;
  tickStyle?: WarLineChartTickStyle;
  minorTicks?: WarLineChartYAxis['minorTicks'];
}

/** Length of the major tick marks; 0 for none. */
export function getTickSize(options: TickOptions): number {
  const { tickSize, tickStyle, minorTicks } = options;
  const size = tickSize ?? (tickStyle ? 6 : minorTicks ? 5 : 0);
  return Math.max(0, size);
}

/** How far the marks reach out of and into the plot. */
export function getTickReach(
  options: TickOptions,
  size: number,
): { out: number; in: number } {
  const direction = options.tickStyle?.direction ?? 'outside';
  if (direction === 'inside') return { out: 0, in: size };
  if (direction === 'cross') return { out: size / 2, in: size / 2 };
  return { out: size, in: 0 };
}
