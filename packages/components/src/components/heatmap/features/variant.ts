/** Calendar, week by hour, month, correlation, density and binned grids of the heatmap. */
import { field } from '../../chart-kit/chart-element.js';
import { binGrid, correlationGrid, densityGrid, timeGrid, type WarHeatmapGrid } from '../heatmap-data.js';
import type { HeatmapHost } from '../heatmap-host.js';

/** Bins records by time. */
function getTimeGrid(host: HeatmapHost, records: unknown[]): WarHeatmapGrid {
  const v = host.variant;
  return timeGrid(records, {
    field: host.timeField,
    value: records.some((r) => field(r, host.valueField) !== undefined)
      ? host.valueField
      : '',
    bucket: v === 'calendar' ? 'day' : v === 'month' ? 'month' : 'weekday-hour',
    zone: host.timeZone,
    weekStart: host.weekStart,
    locale: host.resolvedLocale,
    hour12: host.hour12,
    calendar: host.calendarSystem,
    combine: host.combine,
  });
}

/** The grid of the current variant; none for one that reads like a matrix. */
export function parseVariantGrid(host: HeatmapHost, records: unknown[]): WarHeatmapGrid | undefined {
  const v = host.variant;
  if (v === 'calendar' || v === 'weekhour' || v === 'month')
    return getTimeGrid(host, records);
  if (v === 'correlation') return correlationGrid(records);
  if (v === 'density')
    return densityGrid(records, host.xField, host.yField, host.weightField, host.pointRadius);
  if (v === 'bins')
    return binGrid(records, host.xField, host.yField, host.binsX, host.binsY);
  return undefined;
}
