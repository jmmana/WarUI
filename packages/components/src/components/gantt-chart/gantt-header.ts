import { html, nothing } from 'lit';
import {
  ticks,
  upperUnit,
  type GanttScale,
} from '@warlockcode/warui-core/gantt/scale';
import { getHeaderText } from './gantt-cells.js';
import { computePlace, type GanttView } from './gantt-view.js';

/** Label of one period of a header row. */
function formatTick(
  view: GanttView,
  unit: GanttScale | 'year',
  start: number,
): string {
  const { fmt } = view;
  if (unit === 'day') return fmt.day(start, { day: 'numeric' });
  if (unit === 'week')
    return fmt.day(start, { day: 'numeric', month: 'short' });
  if (unit === 'month')
    return view.host.scale === 'month'
      ? fmt.day(start, { month: 'short' })
      : fmt.day(start, { month: 'long', year: 'numeric' });
  if (unit === 'year') return fmt.day(start, { year: 'numeric' });
  const quarter = Math.floor(new Date(start * 86_400_000).getUTCMonth() / 3);
  return `Q${quarter + 1}`;
}

/** One row of period labels over the visible days. */
function renderTier(view: GanttView, unit: GanttScale | 'year', name: string) {
  const { days, host } = view;
  return html`<div class="tier ${name}">
    ${ticks(unit, days.start, days.end, host.firstDayOfWeek).map((tick) => {
      const { x, width } = computePlace(view, tick.start, tick.end);
      return html`<div
        class="tick"
        style="inset-inline-start:${x}px;width:${width}px"
      >
        <span>${formatTick(view, unit, tick.start)}</span>
      </div>`;
    })}
  </div>`;
}

/** Column headers of the table and the two time rows of the timeline. */
export function renderHeader(view: GanttView) {
  const { host, fmt, columns } = view;
  return html`<div class="head" role="row" aria-rowindex="1" part="header">
    ${
      view.showTable
        ? html`<div class="table">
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
          </div>`
        : nothing
    }
    ${
      view.showLane
        ? html`<div
            class="scale"
            role="columnheader"
            aria-label=${fmt.text('Timeline')}
            style="width:${view.layout.width}px"
          >
            <div aria-hidden="true">
              ${renderTier(view, upperUnit(host.scale), 'upper')}
              ${renderTier(view, host.scale, 'lower')}
            </div>
          </div>`
        : nothing
    }
  </div>`;
}
