import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { GanttNode } from '@warlockcode/warui-core/gantt/tree';
import { fixedRowWindow } from '../../base/row-window.js';
import { renderBar } from './gantt-bar.js';
import { formatBarLabel, formatCell } from './gantt-cells.js';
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

/** One task: its table cells and its place on the timeline. */
function renderRow(view: GanttView, node: GanttNode, index: number) {
  const { host, columns } = view;
  const isActive = host.activeRow() === node;
  const laneColumn = view.showTable ? columns.length : 0;
  const tab = isActive ? host.activeColumn(view) : -1;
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
    aria-selected=${String(host.selectedId === node.id)}
    style="inset-block-start:${index * host.rowHeight}px"
  >
    ${
      view.showTable
        ? html`<div class="table">
            ${columns.map((column, i) => renderCell(view, node, column, i, tab))}
          </div>`
        : nothing
    }
    ${
      view.showLane
        ? html`<div
            class="lane"
            role="gridcell"
            data-col=${laneColumn}
            tabindex=${tab === laneColumn ? 0 : -1}
            aria-label=${formatBarLabel(host, node, view.fmt)}
            aria-describedby=${host.readonly ? nothing : 'keys'}
            style="width:${view.layout.width}px"
          >
            ${renderBar(view, node)}
          </div>`
        : nothing
    }
  </div>`;
}

/** The first and last rows to mount, the focused one always among them. */
export function computeRowRange(
  view: GanttView,
  scrollTop: number,
  height: number,
) {
  const { rows } = getRows(view.host);
  return fixedRowWindow(rows.length, view.host.rowHeight, 6, scrollTop, height);
}

/** The rows in view. */
export function renderRows(view: GanttView, start: number, end: number) {
  const { rows, index } = getRows(view.host);
  const shown = rows.slice(start, end);
  const active = view.host.activeRow();
  const at = active ? index.get(active) : undefined;
  if (at !== undefined && (at < start || at >= end)) shown.push(active!);
  return repeat(
    shown,
    (node) => node.id,
    (node) => renderRow(view, node, index.get(node)!),
  );
}
