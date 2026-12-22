import { html, nothing, type TemplateResult } from 'lit';
import {
  DAY_MS,
  parseClock,
  weekDayOf,
} from '@warlockcode/warui-core/scheduler/civil';
import { isSkippedWall } from '@warlockcode/warui-core/scheduler/edit';
import {
  isLong,
  layoutDay,
  layoutRow,
  type SchedulerBar,
  type SchedulerBlock,
} from '@warlockcode/warui-core/scheduler/layout';
import type { SchedulerOccurrence } from '@warlockcode/warui-core/scheduler/types';
import type { SchedulerColumn } from './scheduler-columns.js';
import { getWallAt, type SchedulerContext } from './scheduler-context.js';
import { renderEvent } from './scheduler-event.js';
import { formatTime } from './scheduler-format.js';
import { getState } from './scheduler-state.js';
import type { WarScheduler } from './war-scheduler.js';

/** The pieces of one render of the time grid. */
interface Grid {
  host: WarScheduler;
  ctx: SchedulerContext;
  columns: readonly SchedulerColumn[];
  /** Start minute of each row. */
  minutes: number[];
  blocks: SchedulerBlock[][];
  bars: SchedulerBar[];
}

/** The events a column shows. */
export const getColumnItems = (
  ctx: SchedulerContext,
  column: SchedulerColumn,
): readonly SchedulerOccurrence[] =>
  column.holds
    ? ctx.items.filter((i) => column.holds!(i.event.resourceId))
    : ctx.items;

/** Start minute of every slot between the minimum and maximum times. */
export function getSlotMinutes(ctx: SchedulerContext): number[] {
  const { minMinute, maxMinute } = ctx.rules;
  const count = Math.ceil((maxMinute - minMinute) / ctx.slot);
  return Array.from({ length: count }, (_, i) => minMinute + i * ctx.slot);
}

/** The bars of the all-day strip, column by column when they are resources. */
function getAllDayBars(
  ctx: SchedulerContext,
  columns: readonly SchedulerColumn[],
): SchedulerBar[] {
  const long = (items: readonly SchedulerOccurrence[]) => items.filter(isLong);
  if (columns[0]?.resourceId === undefined)
    return layoutRow(
      long(ctx.items),
      columns.map((c) => c.day),
    );
  return columns.flatMap((column, col) =>
    layoutRow(long(getColumnItems(ctx, column)), [column.day]).map((bar) => ({
      ...bar,
      first: col,
      last: col,
    })),
  );
}

/** Whether a span of a column is chosen. */
function isSelected(
  grid: Grid,
  col: number,
  from: number,
  to: number,
  allDay = false,
): boolean {
  const selection = getState(grid.host).selection;
  const column = grid.columns[col]!;
  if (selection?.allDay !== allDay) return false;
  if (selection.resourceId !== (column.resourceId || undefined)) return false;
  return selection.startWall < to && selection.endWall > from;
}

/** The shading of a slot, and what it is called. */
function getSlotState(grid: Grid, column: SchedulerColumn, minute: number) {
  const { ctx, host } = grid;
  const from = getWallAt(column.day, minute);
  const to = getWallAt(column.day, minute + ctx.slot);
  if (isSkippedWall(from, ctx.zone))
    return { kind: 'skipped', note: ctx.text('schedulerSkipped') };
  const blocked = ctx.rules.blocked.some(
    (b) =>
      (b.resourceId === undefined || b.resourceId === column.resourceId) &&
      b.from < to &&
      b.to > from,
  );
  if (blocked) return { kind: 'blocked', note: ctx.text('schedulerBlocked') };
  const work = host.businessHours;
  if (!work) return { kind: '', note: '' };
  const open =
    (work.days ?? [1, 2, 3, 4, 5]).includes(weekDayOf(column.day)) &&
    minute >= parseClock(work.start, 0) &&
    minute < parseClock(work.end, 1440);
  return { kind: open ? '' : 'off', note: '' };
}

/** Where a timed block sits inside the body of the grid. */
function getBlockStyle(grid: Grid, col: number, block: SchedulerBlock): string {
  const { minMinute, maxMinute } = grid.ctx.rules;
  const total = maxMinute - minMinute;
  const from = Math.max(block.from, minMinute);
  const to = Math.min(Math.max(block.to, from + 15), maxMinute);
  const across = (col + block.lane / block.lanes) / grid.columns.length;
  return (
    `inset-block-start:${((from - minMinute) / total) * 100}%;` +
    `block-size:${((to - from) / total) * 100}%;` +
    `inset-inline-start:calc(var(--gutter) + (100% - var(--gutter)) * ${across});` +
    `inline-size:calc((100% - var(--gutter)) / ${grid.columns.length * block.lanes} - 2px);`
  );
}

/** The blocks that start in one slot. */
function renderRowBlocks(grid: Grid, col: number, row: number): unknown {
  const { minMinute, maxMinute } = grid.ctx.rules;
  return grid.blocks[col]!.filter((b) => b.to > minMinute && b.from < maxMinute)
    .filter(
      (b) =>
        Math.max(0, Math.floor((b.from - minMinute) / grid.ctx.slot)) === row,
    )
    .map((block) =>
      renderEvent(grid.host, grid.ctx, block.item, {
        className: 'timed',
        style: getBlockStyle(grid, col, block),
        time: formatTime(grid.ctx.locale, block.item.startWall),
        grip: true,
      }),
    );
}

/** One bookable cell of the time grid. */
function renderSlot(grid: Grid, col: number, row: number): TemplateResult {
  const column = grid.columns[col]!;
  const minute = grid.minutes[row]!;
  const { kind, note } = getSlotState(grid, column, minute);
  const from = getWallAt(column.day, minute);
  const cursor = getState(grid.host).cursor;
  const time = formatTime(grid.ctx.locale, from);
  return html`<div
    role="gridcell"
    part="slot"
    class="slot ${kind}"
    data-col=${col}
    data-row=${row}
    tabindex=${cursor.col === col && cursor.row === row ? 0 : -1}
    aria-label=${[column.label, time, note].filter(Boolean).join(', ')}
    aria-selected=${isSelected(grid, col, from, getWallAt(column.day, minute + grid.ctx.slot))}
    aria-disabled=${kind === 'blocked' || kind === 'skipped' ? 'true' : nothing}
  >
    ${renderRowBlocks(grid, col, row)}
  </div>`;
}

/** The body row of one slot time. */
function renderRow(grid: Grid, row: number): TemplateResult {
  const minute = grid.minutes[row]!;
  const hour = minute % 60 === 0;
  return html`<div role="row" class="row ${hour ? 'hour' : ''}">
    <div role="rowheader" class="time-label">
      <span class=${hour ? '' : 'hidden'}
        >${formatTime(grid.ctx.locale, minute * 60_000)}</span
      >
    </div>
    ${grid.columns.map((_, col) => renderSlot(grid, col, row))}
  </div>`;
}

/** One cell of the all-day strip, with the bars that begin in it. */
function renderAllDayCell(grid: Grid, col: number): TemplateResult {
  const column = grid.columns[col]!;
  const cursor = getState(grid.host).cursor;
  const label = `${column.label}, ${grid.ctx.text('schedulerAllDay')}`;
  return html`<div
    role="gridcell"
    class="all-day-cell"
    data-col=${col}
    data-row="-1"
    tabindex=${cursor.col === col && cursor.row === -1 ? 0 : -1}
    aria-label=${label}
    aria-selected=${isSelected(grid, col, column.day, column.day + DAY_MS, true)}
  >
    ${grid.bars
      .filter((bar) => bar.first === col)
      .map((bar) =>
        renderEvent(grid.host, grid.ctx, bar.item, {
          className: `bar ${bar.before ? 'before' : ''} ${bar.after ? 'after' : ''}`,
          style: `--lane:${bar.lane};--span:${bar.last - bar.first + 1};`,
          grip: bar.item.allDay && !bar.after,
        }),
      )}
  </div>`;
}

/** The day headings and the all-day strip, which stay while the hours scroll. */
function renderHead(grid: Grid): TemplateResult {
  const lanes = Math.max(0, ...grid.bars.map((b) => b.lane + 1));
  const today = grid.ctx.now - (grid.ctx.now % DAY_MS);
  return html`<div role="rowgroup" class="head">
    <div role="row" class="row">
      <div role="columnheader" class="corner"></div>
      ${grid.columns.map(
        (column) =>
          html`<div
            role="columnheader"
            part="column-header"
            class="column-head ${column.day === today ? 'today' : ''}"
            aria-label=${column.label}
          >
            ${column.heading}
          </div>`,
      )}
    </div>
    <div role="row" class="row all-day" style="--lanes:${lanes}">
      <div role="rowheader" class="time-label">
        <span>${grid.ctx.text('schedulerAllDay')}</span>
      </div>
      ${grid.columns.map((_, col) => renderAllDayCell(grid, col))}
    </div>
  </div>`;
}

/** The line at the current time, in today's columns. */
function renderNow(grid: Grid): unknown {
  const { minMinute, maxMinute } = grid.ctx.rules;
  const day = grid.ctx.now - (grid.ctx.now % DAY_MS);
  const minute = (grid.ctx.now - day) / 60_000;
  if (minute < minMinute || minute > maxMinute) return nothing;
  const top = ((minute - minMinute) / (maxMinute - minMinute)) * 100;
  return grid.columns.map((column, col) =>
    column.day === day
      ? html`<div
          part="now"
          class="now"
          aria-hidden="true"
          style="inset-block-start:${top}%;inset-inline-start:calc(var(--gutter) + (100% - var(--gutter)) * ${col / grid.columns.length});inline-size:calc((100% - var(--gutter)) / ${grid.columns.length})"
        ></div>`
      : nothing,
  );
}

/** The day and week views: hours down, days or resources across. */
export function renderTimeGrid(
  host: WarScheduler,
  ctx: SchedulerContext,
  columns: readonly SchedulerColumn[],
): TemplateResult {
  const grid: Grid = {
    host,
    ctx,
    columns,
    minutes: getSlotMinutes(ctx),
    blocks: columns.map((c) => layoutDay(getColumnItems(ctx, c), c.day)),
    bars: getAllDayBars(ctx, columns),
  };
  return html`<div class="scroller">
    <div
      role="grid"
      part="grid"
      class="time-grid"
      aria-label=${ctx.text(`schedulerView${formatViewName(ctx.view)}`)}
      aria-multiselectable="true"
      style="--cols:${columns.length}"
    >
      ${renderHead(grid)}
      <div role="rowgroup" class="slots">
        ${grid.minutes.map((_, row) => renderRow(grid, row))}
        ${grid.host.hasUpdated ? renderNow(grid) : nothing}
      </div>
    </div>
  </div>`;
}

/** `work-week` as `WorkWeek`, the end of a text key. */
export const formatViewName = (view: string): string =>
  view.replace(/(^|-)(\w)/g, (_, _dash: string, c: string) => c.toUpperCase());
