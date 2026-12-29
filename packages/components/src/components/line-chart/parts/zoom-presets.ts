/** `zoom.rangePresets`: buttons for the usual ranges, up to the latest value. */
import { css } from 'lit';
import type { LineChartHost } from '../line-chart-host.js';
import type {
  WarLineChartPresetSelect,
  WarLineChartRangePreset,
} from '../line-chart-zoom-types.js';
import { applyMove } from './zoom-api.js';
import { DAY, getFirstInstant, getWallTime } from './time-zone.js';
import { getPanel } from './zoom-panel.js';
import { getSpan, getZoomState, isOtherSpan } from './zoom-state.js';
import {
  getAxisZone,
  getEndShare,
  getValueAt,
  type Span,
} from './zoom-window.js';

const styles = css`
  .zoom-presets {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin-block: 4px;
  }
  .zoom-presets button {
    min-width: 32px;
    min-height: 26px;
    border: 1px solid var(--war-color-border);
    border-radius: 4px;
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    font: 13px var(--war-font-family, system-ui, sans-serif);
    cursor: pointer;
  }
  .zoom-presets button[aria-pressed='true'] {
    border: 2px solid var(--war-color-primary);
  }
  .zoom-presets button[aria-disabled='true'] {
    opacity: 0.5;
    cursor: default;
  }
  .zoom-presets button:focus-visible {
    outline: 2px solid var(--war-color-primary);
    outline-offset: 1px;
  }
`;

const UNITS = { D: 'day', W: 'week', M: 'month', Y: 'year' } as const;
const DEFAULTS = ['1M', '3M', '6M', 'YTD', '1Y', 'All'];
const picked = new WeakMap<HTMLElement, string>();

/** `count` calendar units before an instant, in `zone`; a short month ends it. */
function getStart(
  end: number,
  count: number,
  unit: keyof typeof UNITS,
  zone: string,
) {
  const date = new Date(getWallTime(end, zone));
  if (unit === 'D' || unit === 'W')
    date.setTime(date.getTime() - count * (unit === 'D' ? 1 : 7) * DAY);
  else {
    const day = date.getUTCDate();
    date.setUTCDate(1);
    date.setUTCMonth(date.getUTCMonth() - count * (unit === 'M' ? 1 : 12));
    const month = date.getUTCMonth();
    date.setUTCDate(day);
    if (date.getUTCMonth() !== month) date.setUTCDate(0);
  }
  return getFirstInstant(date.getTime(), zone);
}

/** The first instant of the year of an instant, in `zone`. */
function getYearStart(end: number, zone: string): number {
  const year = new Date(getWallTime(end, zone)).getUTCFullYear();
  return getFirstInstant(Date.UTC(year, 0, 1), zone);
}

/** The window of one preset; none when the axis cannot answer it. */
function getPresetSpan(
  chart: LineChartHost,
  item: string | WarLineChartRangePreset,
): { span: Span; isOver: boolean } | undefined {
  const { axis } = getZoomState(chart);
  if (!axis) return undefined;
  if (item === 'All') return { span: [0, 1], isOver: false };
  const { anchor = 'last' } = chart.zoom!.rangePresets!;
  const toInstant = (index: number) =>
    axis.isTime
      ? getValueAt(axis, axis.getShare(index))
      : Date.parse(axis.keys[index]!);
  let end = toInstant(axis.keys.length - 1);
  if (anchor === 'now') end = Date.now();
  else if (anchor !== 'last')
    end = typeof anchor === 'number' ? anchor : Date.parse(anchor);
  let range: readonly [number | string, number | string];
  if (typeof item !== 'string') {
    const at = axis.isTime || Number.isFinite(end) ? end : axis.last;
    range = item.range(at, axis.isTime ? axis.first : toInstant(0) || 0);
  } else {
    const [, count, unit] = /^(\d+)([DWMY])$/.exec(item) ?? [];
    if (!Number.isFinite(end) || (!unit && item !== 'YTD')) return undefined;
    const zone = getAxisZone(chart, axis);
    const start = unit
      ? getStart(end, Number(count), unit as keyof typeof UNITS, zone)
      : getYearStart(end, zone);
    range = [start, end];
  }
  // Without a time axis an instant is turned back into its category.
  const [from, to] = range.map((value) => {
    if (axis.isTime || typeof value === 'string' || typeof item !== 'string')
      return value;
    return (
      axis.keys.find((key) => Date.parse(key) >= value) ?? axis.keys.at(-1)!
    );
  });
  const share = getEndShare(axis, from, 0);
  return {
    span: getSpan(chart, axis, { ...chart.viewport, x: [from!, to!] }),
    isOver: share < -1e-9,
  };
}

/** What a screen reader says: "1 month" for `1M`. */
function getName(
  chart: LineChartHost,
  item: string | WarLineChartRangePreset,
): string {
  if (typeof item !== 'string') return item.name ?? item.label;
  if (item === 'All') return chart.localize.message('lineChartAllData');
  if (item === 'YTD') return chart.localize.message('lineChartYearToDate');
  const [, count, unit] = /^(\d+)([DWMY])$/.exec(item) ?? [];
  if (!unit) return item;
  return new Intl.NumberFormat(chart.locale || undefined, {
    style: 'unit',
    unit: UNITS[unit as keyof typeof UNITS],
    unitDisplay: 'long',
  }).format(Number(count));
}

const getItems = (chart: LineChartHost) =>
  chart.zoom!.rangePresets!.items ?? DEFAULTS;

const getLabel = (item: string | WarLineChartRangePreset): string =>
  typeof item === 'string' ? item : item.label;

function handleSelect(
  chart: LineChartHost,
  panel: HTMLElement,
  item: string | WarLineChartRangePreset,
): void {
  const preset = getPresetSpan(chart, item);
  if (!preset) return;
  const label = getLabel(item);
  picked.set(panel, label);
  chart.emit<WarLineChartPresetSelect>('preset-select', { label });
  applyMove(chart, preset.span, 'api', { animate: true, announce: true });
  applyStates(chart, panel);
}

/** Presses the preset the window matches, the one picked first. */
function applyStates(chart: LineChartHost, panel: HTMLElement): void {
  const { axis } = getZoomState(chart);
  if (!axis) return;
  const now = getSpan(chart, axis, chart.viewport);
  const isClosed = chart.zoom!.rangePresets!.overflow === 'disable';
  const matches: HTMLButtonElement[] = [];
  const buttons = panel.querySelectorAll('button');
  getItems(chart).forEach((item, i) => {
    const button = buttons[i]!;
    const preset = getPresetSpan(chart, item);
    const isOff = !preset || (isClosed && preset.isOver);
    button.setAttribute('aria-disabled', String(isOff));
    button.setAttribute('aria-label', getName(chart, item));
    if (!isOff && !isOtherSpan(preset.span, now)) matches.push(button);
  });
  const chosen =
    matches.find((el) => el.textContent === picked.get(panel)) ?? matches[0];
  for (const button of buttons)
    button.setAttribute('aria-pressed', String(button === chosen));
}

function createPresets(chart: LineChartHost): HTMLElement {
  const panel = document.createElement('div');
  panel.className = 'zoom-presets';
  panel.setAttribute('role', 'group');
  for (const item of getItems(chart)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = getLabel(item);
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-disabled') !== 'true')
        handleSelect(chart, panel, item);
    });
    panel.append(button);
  }
  return panel;
}

/** Builds the range buttons and marks the one shown. */
export function applyPresets(chart: LineChartHost): void {
  const options = chart.zoom?.rangePresets;
  let isNew = false;
  const panel = getPanel(chart, 'presets', options, 'top', styles, () => {
    isNew = true;
    return createPresets(chart);
  });
  if (!panel) return;
  panel.setAttribute('aria-label', chart.localize.message('lineChartTimeRange'));
  const first = getItems(chart).find(
    (item) => getLabel(item) === options!.selected,
  );
  if (isNew && first) return handleSelect(chart, panel, first);
  applyStates(chart, panel);
}
