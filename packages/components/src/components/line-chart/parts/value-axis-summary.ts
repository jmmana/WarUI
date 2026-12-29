/** The name, the summary and the tick texts of each drawn axis. */
import { devWarn } from '../../../base/dev-warn.js';
import type { Domain } from '../line-chart-core-types.js';
import type { LineChartHost } from '../line-chart-host.js';
import { getYLabel } from '../line-chart-label-text.js';
import type { LineScene } from '../line-chart-scene.js';
import type {
  WarLineChartXAxis,
  WarLineChartYAxis,
} from '../line-chart-types.js';
import { getAxisText } from './value-axis-notes.js';
import { getTitle, getTitleName } from './value-axis-title-text.js';

export type AxisId = 'x' | 'y' | 'y2';

/** One drawn axis as it is said. */
export interface SpokenAxis {
  id: AxisId;
  name: string;
  summary: string;
  ticks: string[];
  options: WarLineChartXAxis | WarLineChartYAxis;
}

/** A value as its label writes it, or as a plain number when the label is blank. */
export function getSpokenValue(
  chart: LineChartHost,
  value: number,
  index: number,
  domain: Domain,
  labels: Parameters<typeof getYLabel>[4],
): string {
  return (
    getYLabel(chart, value, index, domain, labels).trim() ||
    getYLabel(chart, value, index, domain, {})
  );
}

/** The title of an axis, or its fallback name, with its unit. */
function getSpokenName(
  scene: LineScene,
  id: AxisId,
  options: SpokenAxis['options'],
): string {
  const title = getTitle(options.title);
  if (!title && options.focusable)
    devWarn('war-line-chart', `the focusable ${id} axis has no \`title\`.`);
  const fallback =
    id === 'x'
      ? getAxisText(scene.chart, 'lineChartAxisX')
      : getAxisText(scene.chart, 'lineChartAxisNumber', {
          number: id === 'y' ? 1 : 2,
        });
  const name = title ? getTitleName(title) : fallback;
  return options.unit ? `${name} (${options.unit})` : name;
}

/** The scale type, the range and what is unusual; `description` replaces it all. */
function getSummary(
  scene: LineScene,
  axis: Omit<SpokenAxis, 'summary'>,
  type: 'Linear' | 'Log' | 'Symlog' | 'Category' | 'Time',
): string {
  const { chart } = scene;
  const { id, name, options, ticks } = axis;
  if (options.description) return options.description;
  const hasGaps =
    id !== 'x' &&
    chart.resolved.series.some(
      (s) =>
        s.visible && s.axis === id && s.points.some((p) => p?.value === null),
    );
  const zone = type === 'Time' ? chart.xAxis?.timeZone : undefined;
  const notes = [
    options.reverse && getAxisText(chart, 'lineChartReversed', { axis: name }),
    hasGaps && getAxisText(chart, 'lineChartAxisGaps'),
    zone && getAxisText(chart, 'lineChartAxisZone', { zone }),
  ];
  const values = {
    name,
    type: getAxisText(chart, `lineChartType${type}`),
    min: ticks[0] ?? '',
    max: ticks.at(-1) ?? '',
    notes: notes.filter(Boolean).join(' '),
  };
  const template = chart.accessibility?.axisSummaryTemplate;
  const text = template
    ? template.replace(/\{(\w+)\}/g, (slot, key: string) =>
        key in values ? values[key as keyof typeof values] : slot,
      )
    : getAxisText(chart, 'lineChartAxisSummary', values);
  return text.trim();
}

/** A value axis, its bounds and ticks written as its labels are. */
function getValueSpoken(
  scene: LineScene,
  id: 'y' | 'y2',
  domain: Domain,
): SpokenAxis {
  const { chart } = scene;
  const options = (id === 'y' ? chart.yAxis : chart.y2Axis) ?? {};
  const write = (value: number, index: number) =>
    getSpokenValue(chart, value, index, domain, options.labels);
  const axis = {
    id,
    name: getSpokenName(scene, id, options),
    ticks: domain.ticks.map(write),
    options,
  };
  const type = options.type ?? 'linear';
  const summary = getSummary(
    scene,
    { ...axis, ticks: [write(domain.min, 0), write(domain.max, 1)] },
    type === 'log' ? 'Log' : type === 'symlog' ? 'Symlog' : 'Linear',
  );
  return { ...axis, summary };
}

/** The drawn axes in reading order: categories, then values. */
export function getSpokenAxes(scene: LineScene): SpokenAxis[] {
  const { chart, domain, domain2, isFirstUnused, cats, time, xTexts } = scene;
  if (!cats.length) return [];
  const options = chart.xAxis ?? {};
  const axis = {
    id: 'x' as const,
    name: getSpokenName(scene, 'x', options),
    // Labels a formatter leaves blank are still read, as the category itself.
    ticks: time?.ticks?.map((tick) => tick.text).filter((text) => text.trim())
      .length
      ? time.ticks.map((tick) => tick.text)
      : xTexts.map((text, i) => text.trim() || cats[i]!),
    options,
  };
  const x = {
    ...axis,
    summary: getSummary(scene, axis, time ? 'Time' : 'Category'),
  };
  return [
    x,
    ...(isFirstUnused ? [] : [getValueSpoken(scene, 'y', domain)]),
    ...(domain2 ? [getValueSpoken(scene, 'y2', domain2)] : []),
  ];
}
