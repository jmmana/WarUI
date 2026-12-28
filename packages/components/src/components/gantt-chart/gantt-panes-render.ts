/** The two panes. */
import { html, nothing } from 'lit';
import { renderBackdrop } from './gantt-backdrop.js';
import { renderGridHead, renderScaleHead } from './gantt-header.js';
import { computeRowRange, renderRows } from './gantt-rows.js';
import { getRows } from './gantt-state.js';
import type { GanttView } from './gantt-view.js';

/** The message of a pane without tasks. */
const renderEmpty = (view: GanttView) =>
  getRows(view.host).rows.length
    ? nothing
    : html`<p class="empty">${view.fmt.text('Empty')}</p>`;

/** The rows to mount now; the headers cover part of the scroller. */
const getRange = (view: GanttView) => {
  const { top, height } = view.host.viewport;
  const room = Math.max(
    view.host.rowHeight,
    height - (view.host.headHeight ?? 48),
  );
  return computeRowRange(view, top, room);
};

/** The task table: a tree grid with its own sideways scroll. */
export function renderGridPane(view: GanttView) {
  const { host, fmt } = view;
  const { rows } = getRows(host);
  const { start, end } = getRange(view);
  return html`<section
    id="grid"
    class="grid-pane"
    part="grid-pane"
    aria-label=${fmt.text('GridRegion')}
  >
    <div class="grid-scroll" @scroll=${host.handleScroll}>
      <div
        class="canvas"
        role="treegrid"
        aria-label=${host.label || fmt.text('Label')}
        aria-rowcount=${rows.length + 1}
        aria-readonly=${String(host.readonly)}
        style="width:${view.sum}px"
      >
        ${renderGridHead(view)}
        <div
          class="body"
          role="rowgroup"
          style="height:${rows.length * host.rowHeight}px"
        >
          ${renderRows(view, start, end, 'grid')}
        </div>
      </div>
      ${renderEmpty(view)}
    </div>
  </section>`;
}

/** The dates: header, days off, bars and links. */
export function renderTimelinePane(view: GanttView) {
  const { host, fmt } = view;
  const { rows } = getRows(host);
  const { start, end } = getRange(view);
  return html`<section
    id="timeline"
    class="timeline-pane"
    part="timeline-pane"
    aria-label=${fmt.text('Timeline')}
    tabindex=${rows.length ? nothing : '0'}
    @scroll=${host.handleScroll}
  >
    <div
      class="canvas"
      role="grid"
      aria-label=${fmt.text('TimelineRows')}
      aria-rowcount=${rows.length + 1}
      aria-readonly=${String(host.readonly)}
      style="width:${view.layout.width}px"
    >
      ${renderScaleHead(view)}
      <div
        class="body"
        role="rowgroup"
        style="height:${rows.length * host.rowHeight}px"
      >
        ${renderBackdrop(
          view,
          start * host.rowHeight,
          (end - start) * host.rowHeight,
        )}
        ${renderRows(view, start, end, 'timeline')}
        ${host.renderLinks(view, start, end)}
      </div>
    </div>
    ${renderEmpty(view)}
  </section>`;
}
