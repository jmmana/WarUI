/** The axis states a screen reader is told: reversed axes and values beyond their axis. */
import { en } from '@warlockcode/warui-core/i18n/messages/line-chart-axis';
import type { ResolvedSeries } from '../line-chart-core-types.js';
import type { LineChartHost } from '../line-chart-host.js';

/** Most values beyond an axis that are named one by one. */
const LISTED = 5;

/** An axis text of this part: the app's or the locale's, else English. */
export function getAxisText(
  chart: LineChartHost,
  key: keyof typeof en,
  values?: Record<string, string | number>,
): string {
  const text = chart.localize.message(key, values);
  if (text !== key) return text;
  // Nothing registered: English, without pulling the registry off the first load.
  return en[key].replace(/\{(\w+)\}/g, (slot, name: string) =>
    String(values?.[name] ?? slot),
  );
}

/** What to say of a value its axis clamps or clips away; empty for one inside. */
export function getClampNote(
  chart: LineChartHost,
  series: ResolvedSeries,
  value: number | null,
): string {
  const axis = series.axis === 'y2' ? chart.y2Axis : chart.yAxis;
  if (value === null || !axis?.overflow) return '';
  const { min, max } = axis;
  const isSwapped = min !== undefined && max !== undefined && min > max;
  const [low, high] = isSwapped ? [max, min] : [min, max];
  if (high !== undefined && value > high)
    return getAxisText(chart, 'lineChartAboveMax');
  return low !== undefined && value < low
    ? getAxisText(chart, 'lineChartBelowMin')
    : '';
}

/** The values beyond their axis, the first ones by name. */
function getBeyondNotes(chart: LineChartHost): string[] {
  // Points are only walked on an axis that hides or moves values: large data.
  const all = chart.resolved.series
    .filter((series) => {
      const axis = series.axis === 'y2' ? chart.y2Axis : chart.yAxis;
      return series.visible && axis?.overflow !== undefined;
    })
    .flatMap((series) =>
      series.points.flatMap((point) => {
        const note = point && getClampNote(chart, series, point.value);
        return note ? [{ series, point, note }] : [];
      }),
    );
  const named = all.slice(0, LISTED).map(({ series, point, note }) =>
    getAxisText(chart, 'lineChartBeyondValue', {
      series: series.name,
      category: point.category,
      value: String(point.value),
      note,
    }),
  );
  return all.length > LISTED
    ? [
        ...named,
        getAxisText(chart, 'lineChartBeyondMore', {
          count: all.length - LISTED,
        }),
      ]
    : named;
}

/** Sentences on what is unusual in the axes; none for a plain chart. */
export function getAxisStateNotes(chart: LineChartHost): string[] {
  const axes = [
    [chart.xAxis, 'lineChartAxisX'],
    [chart.yAxis, 'lineChartAxisY'],
    [chart.y2Axis, 'lineChartAxisY2'],
  ] as const;
  const reversed = axes.flatMap(([axis, name]) => {
    if (!axis?.reverse) return [];
    // The value axes are named by the chart's own texts, the category axis by these.
    const text =
      name === 'lineChartAxisX'
        ? getAxisText(chart, name)
        : chart.localize.message(name);
    return [getAxisText(chart, 'lineChartReversed', { axis: text })];
  });
  return [...reversed, ...getBeyondNotes(chart)];
}
