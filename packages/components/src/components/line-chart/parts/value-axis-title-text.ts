/** The text of the axis titles: options, wrapping and what is read aloud. */
import { html, nothing } from 'lit';
import type { Domain } from '../line-chart-core-types.js';
import type { LineChartHost } from '../line-chart-host.js';
import type { WarLineChartAxisTitle } from '../line-chart-types.js';

const CHAR_WIDTH = 6.6;

/** The title options of an axis; undefined when there is no text. */
export function getTitle(
  title: string | WarLineChartAxisTitle | undefined,
): WarLineChartAxisTitle | undefined {
  const options = typeof title === 'string' ? { text: title } : title;
  return options?.text || options?.subtitle ? options : undefined;
}

/** Title and subtitle as one name. */
export function getTitleName(title: WarLineChartAxisTitle): string {
  return [title.text, title.subtitle].filter(Boolean).join(', ');
}

/** Words put on lines no longer than `length` pixels; a longer word is cut. */
function formatTextLines(text: string, length: number): string[] {
  const most = Math.max(4, Math.floor(length / CHAR_WIDTH));
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (next.length <= most) {
      line = next;
      continue;
    }
    if (line) lines.push(line);
    let rest = word;
    for (; rest.length > most; rest = rest.slice(most))
      lines.push(rest.slice(0, most));
    line = rest;
  }
  if (line) lines.push(line);
  return lines;
}

/** The lines of a title and its subtitle on an axis `length` pixels long. */
export function getTitleLines(
  title: WarLineChartAxisTitle,
  length: number,
): { text: string; isSubtitle: boolean }[] {
  return [
    ...formatTextLines(title.text, length).map((text) => ({
      text,
      isSubtitle: false,
    })),
    ...formatTextLines(title.subtitle ?? '', length).map((text) => ({
      text,
      isSubtitle: true,
    })),
  ];
}

/** The id of the text that describes the axes; undefined with nothing to say. */
export function getAxisDescriptionId(chart: LineChartHost): string | undefined {
  const axes = [chart.yAxis, chart.y2Axis, chart.xAxis];
  const isSaid =
    axes.some((axis) => getTitle(axis?.title)) ||
    chart.yAxis?.includeZero === false ||
    chart.yAxis?.baseline !== undefined ||
    chart.yAxis?.type === 'log' ||
    chart.y2Axis?.type === 'log';
  return isSaid ? `${chart.uid}-axes` : undefined;
}

/** Says when the value axis was asked to start away from zero, and does. */
function getZeroNotes(chart: LineChartHost, domain: Domain): string[] {
  const { yAxis } = chart;
  const isAsked = yAxis?.includeZero === false || yAxis?.baseline !== undefined;
  return isAsked && yAxis?.type !== 'log' && (domain.min > 0 || domain.max < 0)
    ? [chart.localize.message('lineChartNotFromZero')]
    : [];
}

/** The log axes and their base, as sentences. */
function getScaleNotes(chart: LineChartHost): string[] {
  const named = [
    ['lineChartLogAxis', chart.yAxis],
    ['lineChartLogSecondAxis', chart.y2Axis],
  ] as const;
  return named.flatMap(([message, axis]) =>
    axis?.type === 'log'
      ? [chart.localize.message(message, { base: axis.logBase ?? 10 })]
      : [],
  );
}

/** The axis titles and scales as the description of the drawing. */
export function renderAxisDescription(chart: LineChartHost, domain: Domain) {
  const id = getAxisDescriptionId(chart);
  if (!id) return nothing;
  const named = [
    ['lineChartValueAxis', chart.yAxis],
    ['lineChartSecondAxis', chart.y2Axis],
    ['lineChartCategoryAxis', chart.xAxis],
  ] as const;
  const text = named
    .flatMap(([message, axis]) => {
      const title = getTitle(axis?.title);
      return title
        ? [chart.localize.message(message, { title: getTitleName(title) })]
        : [];
    })
    .concat(getScaleNotes(chart), getZeroNotes(chart, domain))
    .join(' ');
  return html`<div class="sr-only" id=${id}>${text}</div>`;
}
