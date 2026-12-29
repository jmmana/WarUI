/** `zoom.rangeInputs`: two fields that show the window and set it. */
import { css } from 'lit';
import type { LineChartHost } from '../line-chart-host.js';
import type { WarLineChartRangeInputs } from '../line-chart-zoom-types.js';
import { applyUserSpan } from './zoom-apply.js';
import { DAY, getFirstInstant, getWallTime } from './time-zone.js';
import { getPanel } from './zoom-panel.js';
import { getSpan, getZoomState } from './zoom-state.js';
import {
  getAxisZone,
  getEndShare,
  getShownRange,
  getValueAt,
  type ZoomAxis,
} from './zoom-window.js';

type Side = 'from' | 'to';
type Format = NonNullable<WarLineChartRangeInputs['format']>;

const styles = css`
  .zoom-range {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-block: 4px;
    font: 13px var(--war-font-family, system-ui, sans-serif);
    color: var(--war-color-on-surface);
  }
  .zoom-range input {
    margin-inline-start: 4px;
    min-height: 24px;
    border: 1px solid var(--war-color-border);
    border-radius: 4px;
    background: var(--war-color-surface);
    color: inherit;
    font: inherit;
  }
  .zoom-range input[aria-invalid='true'] {
    border: 2px solid var(--war-color-danger);
  }
`;

const getFormat = (chart: LineChartHost, axis: ZoomAxis): Format =>
  chart.zoom!.rangeInputs!.format ?? (axis.isTime ? 'date' : 'text');

const getLocale = (chart: LineChartHost): string | undefined =>
  chart.zoom?.rangeInputs?.locale || chart.locale || undefined;

/** The value of one end of the window, as its field writes it. */
function getText(chart: LineChartHost, axis: ZoomAxis, side: Side): string {
  const span = getSpan(chart, axis, chart.viewport);
  const at = side === 'from' ? 0 : 1;
  const format = getFormat(chart, axis);
  if (format === 'text')
    return axis.keys[getShownRange(axis, span)[at]] ?? '';
  const value = getValueAt(axis, span[at]);
  if (format === 'number')
    return value.toLocaleString(getLocale(chart), {
      useGrouping: false,
      maximumFractionDigits: 2,
    });
  const instant = axis.isTime
    ? value
    : Date.parse(axis.keys[getShownRange(axis, span)[at]] ?? '');
  if (!Number.isFinite(instant)) return '';
  const wall = getWallTime(instant, getAxisZone(chart, axis));
  return new Date(wall).toISOString().slice(0, format === 'date' ? 10 : 16);
}

/** What a typed text asks for; null when it cannot be read. */
function getEnd(
  chart: LineChartHost,
  axis: ZoomAxis,
  text: string,
  side: Side,
): number | string | null {
  const { parse } = chart.zoom!.rangeInputs!;
  if (parse) return parse(text, side);
  const format = getFormat(chart, axis);
  if (format === 'text') return axis.keys.includes(text) ? text : null;
  if (!text.trim()) return null;
  if (format === 'number') {
    const parts = new Intl.NumberFormat(getLocale(chart)).formatToParts(1.5);
    const mark = parts.find((part) => part.type === 'decimal')?.value ?? '.';
    const value = Number(text.trim().replace(mark, '.'));
    return Number.isFinite(value) ? value : null;
  }
  const wall = Date.parse(format === 'date' ? text : `${text}Z`);
  if (!Number.isFinite(wall)) return null;
  if (!axis.isTime) return axis.keys.includes(text) ? text : null;
  const zone = getAxisZone(chart, axis);
  // A "To" day is shown whole.
  return format === 'date' && side === 'to'
    ? getFirstInstant(wall + DAY, zone) - 1
    : getFirstInstant(wall, zone);
}

/** Shows a message under the fields and marks the ones it is about. */
function applyNote(panel: HTMLElement, text: string, wrong: Element[]): void {
  panel.querySelector('[role="status"]')!.textContent = text;
  for (const input of panel.querySelectorAll('input'))
    input.setAttribute('aria-invalid', String(wrong.includes(input)));
}

/** Applies what the two fields say, or says why not. */
function handleCommit(chart: LineChartHost, panel: HTMLElement): void {
  const { axis } = getZoomState(chart);
  const inputs = [...panel.querySelectorAll('input')];
  if (!axis || inputs.every((el) => el.value === el.dataset.shown)) return;
  const say = (key: string, wrong: Element[]) =>
    applyNote(panel, chart.localize.message(key), wrong);
  const ends = inputs.map((el) =>
    getEnd(chart, axis, el.value, el.dataset.side as Side),
  );
  const wrong = inputs.filter((_, i) => ends[i] === null);
  if (wrong.length) return say('lineChartRangeInvalid', wrong);
  const [from, to] = [0, 1].map((side) =>
    getEndShare(axis, ends[side], side as 0 | 1),
  ) as [number, number];
  if (from > to) return say('lineChartRangeReversed', inputs);
  const span = getSpan(chart, axis, {
    ...chart.viewport,
    x: [ends[0]!, ends[1]!],
  });
  const isCut = Math.abs(span[0] - from) + Math.abs(span[1] - to) > 1e-6;
  applyNote(panel, '', []);
  if (isCut) say('lineChartRangeClamped', []);
  for (const el of inputs) el.dataset.shown = el.value;
  applyUserSpan(chart, span, (span[0] + span[1]) / 2, 'api');
  applyValues(chart, panel);
}

/** Writes the window into the fields, but not over text being typed. */
function applyValues(chart: LineChartHost, panel: HTMLElement): void {
  const { axis } = getZoomState(chart);
  if (!axis) return;
  const format = getFormat(chart, axis);
  for (const input of panel.querySelectorAll('input')) {
    const type = { date: 'date', datetime: 'datetime-local' } as const;
    input.type = type[format as 'date'] ?? 'text';
    if (format === 'number') input.inputMode = 'decimal';
    const root = chart.renderRoot as ShadowRoot;
    if (root.activeElement === input && input.value !== input.dataset.shown)
      continue;
    input.value = input.dataset.shown = getText(
      chart,
      axis,
      input.dataset.side as Side,
    );
  }
}

function createInputs(chart: LineChartHost): HTMLElement {
  const panel = document.createElement('div');
  panel.className = 'zoom-range';
  const note = document.createElement('span');
  note.setAttribute('role', 'status');
  note.id = `${chart.uid}-range-note`;
  for (const side of ['from', 'to'] as const) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.dataset.side = side;
    input.setAttribute('aria-describedby', note.id);
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') handleCommit(chart, panel);
    });
    label.append(document.createElement('span'), input);
    panel.append(label);
  }
  // Leaving the pair applies it, so both ends can be typed.
  panel.addEventListener('focusout', (event) => {
    if (!panel.contains(event.relatedTarget as Node | null))
      handleCommit(chart, panel);
  });
  panel.append(note);
  return panel;
}

/** Builds, names and fills the range fields. */
export function applyRangeInputs(chart: LineChartHost): void {
  const panel = getPanel(
    chart,
    'inputs',
    chart.zoom?.rangeInputs,
    'top',
    styles,
    () => createInputs(chart),
  );
  if (!panel) return;
  const [from, to] = panel.querySelectorAll('label > span');
  from!.textContent = chart.localize.message('lineChartFrom');
  to!.textContent = chart.localize.message('lineChartTo');
  applyValues(chart, panel);
}
