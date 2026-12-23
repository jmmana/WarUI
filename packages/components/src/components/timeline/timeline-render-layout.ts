import { html, nothing } from 'lit';
import { DAY, type WarTimelineItem } from './timeline-core.js';
import type { TimelineHost } from './timeline-host.js';
import {
  getGroupedItems,
  renderBands,
  renderLinksLayer,
  renderNowMarker,
  renderWindow,
} from './timeline-render-canvas-parts.js';

/** Executes row for WarTimeline. */
export function row(host: TimelineHost, item: WarTimelineItem, flags: string[]) {
  const { color, node } = host.card(item, flags);
  const custom = host.renderOpposite?.(item.source);
  return html`<li
    part="item"
    aria-posinset=${host.items_.indexOf(item) + 1}
    aria-setsize=${host.items_.length}
  >
    <div part="opposite">${custom ?? host.when(item).split(' – ')[0]}</div>
    <div part="rail" aria-hidden="true">
      <span
        part="marker"
        data-shape=${item.source.milestone ? 'diamond' : host.marker}
        data-css=${color ? `--_color:${color}` : ''}
        >${item.source.icon ?? ''}</span
      >
      <span part="connector"></span>
    </div>
    <div part="body">${node}${host.actions(item)}</div>
  </li>`;
}

/** Executes evenList for WarTimeline. */
export function evenList(host: TimelineHost, items: WarTimelineItem[], flag: (i: WarTimelineItem) => string[],) {
  let rows = items;
  let before = 0;
  let after = 0;
  if (host.windowing) {
    const size = host.itemSize;
    const view = host.scroller?.clientHeight || Number(host.height) || 400;
    const first = Math.max(0, Math.floor(host.offset / size) - 3);
    const count = Math.ceil(view / size) + 6;
    rows = items.slice(first, first + count);
    before = first * size;
    after = Math.max(0, items.length - first - rows.length) * size;
  }
  const out: unknown[] = [];
  let heading = '';
  let nowDone = !host.showNow;
  for (const item of rows) {
    if (host.groupHeadings) {
      const next = host.formatDate(
        item.start,
        host.groupHeadings === 'year'
          ? { year: 'numeric' }
          : { month: 'long', year: 'numeric' },
      );
      if (next !== heading) {
        heading = next;
        out.push(html`<li part="heading">${heading}</li>`);
      }
    }
    if (!nowDone && item.start > host.time) {
      nowDone = true;
      out.push(
        html`<li part="now-row">
          ${host.text.now} · ${host.formatDate(host.time)}
        </li>`,
      );
    }
    out.push(host.row(item, flag(item)));
  }
  return html`<ol class="even" aria-label=${host.plural(items.length)}>
    ${before ? html`<li aria-hidden="true" data-css="block-size:${before}px"></li>` : nothing}
    ${out}
    ${after ? html`<li aria-hidden="true" data-css="block-size:${after}px"></li>` : nothing}
  </ol>`;
}

/** Executes axisRow for WarTimeline. */
export function axisRow(host: TimelineHost, [from, to]: [number, number]) {
  const px = (t: number) => ((t - from) / DAY) * host.pxPerDay;
  const stepDays =
    [1, 7, 30, 91, 365, 1826, 3652].find((d) => d * host.pxPerDay >= 70) ??
    36525;
  const ticks = [];
  for (let t = from, n = 0; t <= to && n < 400; t += stepDays * DAY, n++)
    ticks.push(
      html`<span part="tick" data-css="inset-inline-start:${px(t)}px"
        >${
          host.tickFormat
            ? host.tickFormat(t)
            : host.formatDate(
                t,
                stepDays >= 365
                  ? { year: 'numeric' }
                  : stepDays >= 30
                    ? { month: 'short', year: '2-digit' }
                    : { month: 'short', day: 'numeric' },
              )
        }</span
      >`,
    );
  return html`<div part="axis" aria-hidden="true">${ticks}</div>`;
}

/** Renders the canvas of a timeline. */
export function renderCanvas(host: TimelineHost, items: WarTimelineItem[]) {
  const extent = host.extent(items);
  const flag = host.flags(items);
  const horizontal = host.orientation === 'horizontal';
  return html`<div part="canvas">
    ${host.scaled && host.axis && horizontal ? host.axisRow(extent) : nothing}
    ${renderBands(host, extent[0])}
    ${getGroupedItems(host, items).map(
      ([name, rows]) =>
        html`<div part="lane">
          ${name ? html`<div part="lane-title">${name}</div>` : nothing}
          ${host.scaled ? host.scaledList(rows, extent, flag) : host.evenList(rows, flag)}
        </div>`,
    )}
    ${renderNowMarker(host, extent[0])} ${renderWindow(host, extent[0])}
    ${renderLinksLayer(host)}
  </div>`;
}

/** Executes details for WarTimeline. */
export function details(host: TimelineHost, id: string, part: string) {
  const item = host.items_.find((i) => i.id === id);
  if (!item) return nothing;
  const e = item.source;
  return html`<div
    part=${part}
    role=${part === 'popover' ? 'tooltip' : 'region'}
    aria-label=${item.title}
  >
    <strong>${host.iso(item.title)}</strong>
    <div>${host.when(item)}</div>
    <slot name="tooltip"></slot>
    <div>${e.description}</div>
    ${Object.entries(e.meta ?? {}).map(([k, v]) => html`<div>${k}: ${v}</div>`)}
    ${part === 'popover' ? nothing : html`<button type="button" @click=${() => (host.value = '')}>${host.text.close}</button>`}
  </div>`;
}

export { renderCanvas as canvas };
export { renderScaledList as scaledList } from './timeline-render-scaled.js';
