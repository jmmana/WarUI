import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { GanttNode } from '@warlockcode/warui-core/gantt/tree';
import { fixedRowWindow } from '../../base/row-window.js';
import { renderBar } from './gantt-bar.js';
import { formatBarLabel, formatBarNote, formatCell } from './gantt-cells.js';
import { getRowOptions } from './gantt-scroll.js';
import { getRows } from './gantt-state.js';
import type { WarGanttColumn } from './gantt-types.js';
import type { GanttView } from './gantt-view.js';

/** The expand button or the space of one, before a task name. */
function renderTwisty(view: GanttView, node: GanttNode) {
  if (!node.children.length) return html`<span class="twisty"></span>`;
  const isOpen = !view.host.collapsed.has(node.id);
  return html`<span
    class="twisty ${isOpen ? 'open' : ''}"
    part="toggle"
    aria-hidden="true"
    data-toggle=${node.id}
  ></span>`;
}

/** One table cell; the name cell carries the outline. */
function renderCell(
  view: GanttView,
  node: GanttNode,
  column: WarGanttColumn,
  at: number,
  tab: number,
) {
  const isName = column.field === 'name';
  return html`<div
    class="cell ${isName ? 'name' : ''}"
    role="gridcell"
    part="cell"
    data-col=${at}
    tabindex=${tab === at ? 0 : -1}
    style="width:${column.width ?? 120}px;${
      isName ? `--level:${node.level - 1}` : ''
    }"
  >
    ${isName ? renderTwisty(view, node) : nothing}${
      isName && view.host.renaming === node.id
        ? view.host.renderPart('edit', node)
        : html`<span class="text" dir="auto"
            >${formatCell(view.host, node, column, view.fmt)}</span
          >`
    }
  </div>`;
}

/** What both rows of one task share. */
function getRowState(view: GanttView, node: GanttNode) {
  const { host, columns } = view;
  const isActive = host.activeRow() === node;
  return {
    tab: isActive ? host.activeColumn(view) : -1,
    laneColumn: view.showTable ? columns.length : 0,
    selected: String(host.selectedId === node.id),
  };
}

/** The table cells of one task. */
function renderGridRow(view: GanttView, node: GanttNode, index: number) {
  const { host, columns } = view;
  const { tab, selected } = getRowState(view, node);
  return html`<div
    class="row"
    role="row"
    part="row"
    data-id=${node.id}
    aria-rowindex=${index + 2}
    aria-level=${node.level}
    aria-posinset=${node.position}
    aria-setsize=${node.setSize}
    aria-expanded=${
      node.children.length ? String(!host.collapsed.has(node.id)) : nothing
    }
    aria-selected=${selected}
    style="inset-block-start:${index * host.rowHeight}px"
  >
    ${columns.map((column, i) => renderCell(view, node, column, i, tab))}
  </div>`;
}

/** The place of one task on the timeline. */
function renderLaneRow(view: GanttView, node: GanttNode, index: number) {
  const { host } = view;
  const { tab, laneColumn, selected } = getRowState(view, node);
  return html`<div
    class="row"
    role="row"
    part="row"
    data-id=${node.id}
    aria-rowindex=${index + 2}
    aria-selected=${selected}
    style="inset-block-start:${index * host.rowHeight}px"
  >
    <div
      class="lane"
      role="gridcell"
      data-col=${laneColumn}
      tabindex=${tab === laneColumn ? 0 : -1}
      aria-label=${formatBarLabel(host, node, view.fmt)}
      aria-description=${formatBarNote(host, node, view.fmt) || nothing}
      aria-describedby=${host.readonly ? nothing : 'keys'}
      style="width:${view.layout.width}px"
    >
      ${renderBar(view, node)}
    </div>
  </div>`;
}

/** The first and last rows to mount, the focused one always among them. */
export function computeRowRange(
  view: GanttView,
  scrollTop: number,
  height: number,
) {
  const { rows } = getRows(view.host);
  const { enabled, overscan } = getRowOptions(view.host);
  if (!enabled) return { start: 0, end: rows.length, before: 0, after: 0 };
  const { geometry, rowHeight } = view.host;
  return (
    geometry?.range(overscan, scrollTop, height) ??
    fixedRowWindow(rows.length, rowHeight, overscan, scrollTop, height)
  );
}

/** The rows in view, for the table or for the timeline. */
export function renderRows(
  view: GanttView,
  start: number,
  end: number,
  pane: 'grid' | 'timeline',
) {
  const { rows, index } = getRows(view.host);
  const shown = rows.slice(start, end);
  const active = view.host.activeRow();
  const at = active ? index.get(active) : undefined;
  // In the order of the tasks: a row moved in the page loses the focus.
  if (at !== undefined && at < start) shown.unshift(active!);
  else if (at !== undefined && at >= end) shown.push(active!);
  return repeat(
    shown,
    (node) => node.id,
    (node) =>
      (pane === 'grid' ? renderGridRow : renderLaneRow)(
        view,
        node,
        index.get(node)!,
      ),
  );
}
