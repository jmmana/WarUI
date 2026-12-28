import { html } from 'lit';
import { ticks, type GanttTick } from '@warlockcode/warui-core/gantt/scale';
import { getHeaderText } from './gantt-cells.js';
import { getClosestLevel, type GanttTierUnit } from './gantt-levels.js';
import { computePlace, type GanttView } from './gantt-view.js';

/** Label of one period of a header row. */
function formatTick(
  view: GanttView,
  unit: GanttTierUnit,
  start: number,
  isUpper: boolean,
): string {
  const { fmt } = view;
  const short = { day: 'numeric', month: 'short' } as const;
  if (unit === 'hour' || unit === '6h')
    return fmt.day(start, { hour: '2-digit', hourCycle: 'h23' });
  if (unit === 'day')
    return fmt.day(
      start,
      isUpper ? { ...short, weekday: 'short' } : { day: 'numeric' },
    );
  if (unit === 'week')
    return fmt.day(start, isUpper ? { ...short, year: 'numeric' } : short);
  if (unit === 'month')
    return isUpper
      ? fmt.day(start, { month: 'long', year: 'numeric' })
      : fmt.day(start, { month: 'short' });
  if (unit === 'year') return fmt.day(start, { year: 'numeric' });
  const quarter = Math.floor(new Date(start * 86_400_000).getUTCMonth() / 3);
  return `Q${quarter + 1}`;
}

/** The periods of a unit over the visible days; hours cut each day in parts. */
function getTierTicks(view: GanttView, unit: GanttTierUnit): GanttTick[] {
  const { days, host } = view;
  if (unit !== 'hour' && unit !== '6h')
    return ticks(unit, days.start, days.end, host.firstDayOfWeek);
  const size = (unit === 'hour' ? 1 : 6) / 24;
  const { left, width } = host.viewport;
  const { dayWidth, range } = view.layout;
  // Only the hours near the screen: whole days of them would be thousands.
  const from = range.start + Math.max(0, (left - 300) / dayWidth);
  const to = Math.min(days.end, range.start + (left + width + 300) / dayWidth);
  const list: GanttTick[] = [];
  for (let at = Math.floor(from / size) * size; at < to; at += size)
    list.push({ start: at, end: at + size });
  return list;
}

/** One row of period labels over the visible days. */
export function renderTier(
  view: GanttView,
  unit: GanttTierUnit,
  name: 'upper' | 'lower',
) {
  return html`<div class="tier ${name}">
    ${getTierTicks(view, unit).map((tick) => {
      const { x, width } = computePlace(view, tick.start, tick.end);
      return html`<div
        class="tick"
        style="inset-inline-start:${x}px;width:${width}px"
      >
        <span>${formatTick(view, unit, tick.start, name === 'upper')}</span>
      </div>`;
    })}
  </div>`;
}

/** Column headers of the table. */
export function renderGridHead(view: GanttView) {
  const { host, fmt, columns } = view;
  return html`<div class="head" role="row" aria-rowindex="1" part="header">
    ${columns.map(
      (column) =>
        html`<div
          class="cell"
          role="columnheader"
          style="width:${column.width ?? 120}px"
        >
          <span class="text">${getHeaderText(column, fmt)}</span>
          ${host.renderPart('pane', view, column)}
        </div>`,
    )}
  </div>`;
}

/** The two time rows of the timeline. */
export function renderScaleHead(view: GanttView) {
  const { fmt } = view;
  const { upper, lower } = getClosestLevel(view.host.scale, view.host.zoom);
  return html`<div class="head" role="row" aria-rowindex="1" part="header">
    <div
      class="scale"
      role="columnheader"
      aria-label=${fmt.text('Timeline')}
      style="width:${view.layout.width}px"
    >
      <span class="hidden">${fmt.text('Timeline')}</span>
      <div aria-hidden="true">
        ${renderTier(view, upper, 'upper')} ${renderTier(view, lower, 'lower')}
      </div>
    </div>
  </div>`;
}
