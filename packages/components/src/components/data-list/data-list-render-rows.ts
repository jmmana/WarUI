import { html,nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { DataListHost } from './data-list-host.js';
import type { DisplayEntry,Row } from './data-list-types.js';
import { masonryPlace } from './layout.js';
import { headerId, renderGroupHeader } from './data-list-group-headers.js';
import { renderBody } from './data-list-render-body.js';
import { renderAfterRow } from './data-list-selection-render.js';

type LayoutName = ReturnType<DataListHost['currentLayout']>;
type Section = {
  header?: Extract<DisplayEntry, { type: 'header' }>;
  parts: unknown[];
};

/** Renders one row followed by its after-row content. */
function renderRowWithAfter(host: DataListHost, row: Row, previous: Row | undefined, layout: LayoutName) {
  return html`${renderBody(host, row, previous, layout)}${renderAfterRow(host, row)}`;
}

/** Groups display entries into top-level sections of header and row parts. */
function createSections(host: DataListHost, entries: DisplayEntry[], layout: LayoutName) {
  const sections: Section[] = [];
  let previousRow: Row | undefined;
  for (const entry of entries) {
    if (entry.type === 'header' && entry.group.level === 0)
      sections.push({
        header: entry,
        parts: [renderGroupHeader(host, entry.group, entry.collapsed)],
      });
    else {
      if (!sections.length) sections.push({ parts: [] });
      const section = sections[sections.length - 1]!;
      if (entry.type === 'header') {
        section.parts.push(renderGroupHeader(host, entry.group, entry.collapsed));
        previousRow = undefined;
      } else {
        section.parts.push(renderRowWithAfter(host, entry.row, previousRow, layout));
        previousRow = entry.row;
      }
    }
  }
  return sections;
}

/** Renders the grouped body as labelled group sections. */
export function renderGroupedBody(host: DataListHost, layout: LayoutName) {
  const entries =
    host.virtualize && !host.rangeMode
      ? host.display!.slice(
          host.viewportStart,
          host.viewportStart + host.viewportCount,
        )
      : host.display!;
  return createSections(host, entries, layout).map(
    (section) =>
      html`<div
        role="group"
        class="group"
        aria-labelledby=${section.header ? headerId(host, section.header.group) : nothing}
      >
        ${section.parts}
      </div>`,
  );
}

/** Renders the masonry body as placed columns. */
export function renderMasonryBody(host: DataListHost, visible: Row[], columns: number, layout: LayoutName) {
  const bodyAt = (index: number) =>
    renderRowWithAfter(host, visible[index]!, visible[index - 1], layout);
  const heights = visible.map(
    (row) => host.sizes.get(row.key) ?? host.estimatedItemSize,
  );
  const placed = masonryPlace(
    heights,
    columns,
    host.masonryOptions.placement ?? 'shortest',
  );
  return placed.map(
    (indices) =>
      html`<div class="mcol">
        ${repeat(indices, (index) => visible[index]!.token, bodyAt)}
      </div>`,
  );
}

/** Renders the plain keyed row body. */
export function renderPlainBody(host: DataListHost, visible: Row[], layout: LayoutName) {
  return repeat(
    visible,
    (row) => row.token,
    (_row, index) =>
      renderRowWithAfter(host, visible[index]!, visible[index - 1], layout),
  );
}
