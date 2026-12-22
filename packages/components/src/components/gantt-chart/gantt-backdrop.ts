import { html, nothing } from 'lit';
import { ticks } from '@warlockcode/warui-core/gantt/scale';
import { getData, getToday } from './gantt-state.js';
import { computePlace, type GanttView } from './gantt-view.js';

/** Days off, when days are wide enough to be seen. */
function renderDaysOff(view: GanttView) {
  const { days, layout } = view;
  if (layout.dayWidth < 6) return nothing;
  const { calendar } = getData(view.host);
  return ticks('day', days.start, days.end)
    .filter((tick) => !calendar.isWorking(tick.start))
    .map((tick) => {
      const { x, width } = computePlace(view, tick.start, tick.end);
      return html`<i
        class="off"
        style="inset-inline-start:${x}px;width:${width}px"
      ></i>`;
    });
}

/** Behind the rows: days off, period lines and the line of today. */
export function renderBackdrop(view: GanttView, top: number, height: number) {
  const { host, days } = view;
  const today = getToday(host);
  const { x } = computePlace(view, today, today + 1);
  return html`<div
    class="backdrop"
    aria-hidden="true"
    style="inset-inline-start:${view.tableWidth}px;width:${
      view.layout.width
    }px;inset-block-start:${top}px;height:${height}px"
  >
    ${renderDaysOff(view)}
    ${ticks(host.scale, days.start, days.end, host.firstDayOfWeek).map(
      (tick) =>
        html`<i
          class="line"
          style="inset-inline-start:${computePlace(view, tick.start, tick.end).x}px"
        ></i>`,
    )}
    ${
      today >= days.start && today < days.end
        ? html`<i
            class="today"
            part="today"
            style="inset-inline-start:${x + view.layout.dayWidth / 2}px"
          ></i>`
        : nothing
    }
  </div>`;
}
