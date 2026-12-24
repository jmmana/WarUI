import type { WarElement } from '../../base/war-element.js';
import type { LineChartHost } from './line-chart-host-types.js';

export type {
  LineChartHost,
  LineChartInternals,
} from './line-chart-host-types.js';

/** Gives the split files typed access to the private members of the line chart. */
export function getLineChartHost(element: WarElement): LineChartHost {
  return element as unknown as LineChartHost;
}
