import { html, nothing } from 'lit';
import { DAY, packLanes, parseDate, fieldText, type WarTimelineItem } from './timeline-core.js';
import type { TimelineHost } from './timeline-host.js';
import type { WarTimeline } from './war-timeline.js';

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

/** Executes scaledList for WarTimeline. */
export function scaledList(host: TimelineHost, items: WarTimelineItem[], [from, to]: [number, number], flag: (i: WarTimelineItem) => string[],) {
  const horizontal = host.orientation === 'horizontal';
  const px = (t: number) => ((t - from) / DAY) * host.pxPerDay;
  const startSide = horizontal ? 'inset-inline-start' : 'inset-block-start';
  const lengthSide = horizontal ? 'inline-size' : 'block-size';
  const crossSide = horizontal ? 'inset-block-start' : 'inset-inline-start';
  const crossSize = horizontal ? 'block-size' : 'inline-size';
  const row = horizontal ? 36 : 150;
  const minimum = horizontal ? host.minEventSize : 28;
  // Clustering merges events that start closer than the threshold.
  const clusters: WarTimelineItem[][] = [];
  for (const item of items) {
    const last = clusters.at(-1);
    if (
      host.cluster > 0 &&
      last &&
      px(item.start) - px(last[0]!.start) < host.cluster
    )
      last.push(item);
    else clusters.push([item]);
  }
  const shown = clusters.map((c) => c[0]!);
  const size = (item: WarTimelineItem): [number, number] => {
    const preview = host.preview?.id === item.id ? host.preview : undefined;
    const shift = preview?.mode === 'move' ? preview.delta : 0;
    const grow = preview?.mode === 'resize' ? preview.delta : 0;
    const a = px(item.start + shift);
    const b = item.end === undefined ? a : px(item.end + shift + grow);
    return [a, Math.max(a + (item.source.milestone ? 28 : minimum), b)];
  };
  const lanes = packLanes(shown, size);
  const depth = (Math.max(0, ...lanes) + 1) * row;
  return html`<ol
    class="scaled"
    aria-label=${host.plural(items.length)}
    data-css="${crossSize}:${depth}px;${lengthSide}:${px(to) + minimum}px"
  >
    ${shown.map((item, i) => {
      const [a, b] = size(item);
      const more = clusters[i]!.length - 1;
      const { node } = host.card(item, flag(item));
      const base = item.source.baseline;
      const doubt = item.source.uncertain;
      return html`${
          doubt
            ? html`<li
                part="window"
                aria-hidden="true"
                data-css="${startSide}:${px(parseDate(doubt.from))}px;${lengthSide}:${px(parseDate(doubt.to)) - px(parseDate(doubt.from))}px;${crossSide}:${lanes[i]! * row}px;${crossSize}:${row - 6}px"
              ></li>`
            : nothing
        }
        <li
          part="item"
          data-css="${startSide}:${a}px;${lengthSide}:${b - a}px;${crossSide}:${lanes[i]! * row}px;${crossSize}:${row - 6}px"
        >
          ${node}
          ${
            base
              ? html`<span
                  part="baseline"
                  title="baseline"
                  data-css="inset-inline-start:${px(parseDate(base.start)) - a}px;inline-size:${Math.max(4, px(parseDate(base.end ?? base.start)) - px(parseDate(base.start)))}px"
                ></span>`
              : nothing
          }
          ${
            more
              ? html`<button
                  type="button"
                  part="badge cluster"
                  @click=${() => host.zoomTo(host.zoom * 2)}
                >
                  +${host.number(more)}
                </button>`
              : nothing
          }
        </li>`;
    })}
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

/** Executes canvas for WarTimeline. */
export function canvas(host: TimelineHost, items: WarTimelineItem[]) {
  const extent = host.extent(items);
  const [from] = extent;
  const flag = host.flags(items);
  const horizontal = host.orientation === 'horizontal';
  const px = (t: number) => ((t - from) / DAY) * host.pxPerDay;
  const side = horizontal ? 'inset-inline-start' : 'inset-block-start';
  const length = horizontal ? 'inline-size' : 'block-size';
  const groups: [string, WarTimelineItem[]][] = [];
  const key = host.groupBy || (host.groups ? 'group' : '');
  if (key) {
    const names = host.groups?.map((g) => g.id) ?? [
      ...new Set(items.map((i) => fieldText(i.source[key]))),
    ];
    for (const name of names)
      groups.push([
        host.groups?.find((g) => g.id === name)?.label ?? name,
        items.filter((i) => fieldText(i.source[key]) === name),
      ]);
  } else groups.push(['', items]);
  return html`<div part="canvas">
    ${host.scaled && host.axis && horizontal ? host.axisRow(extent) : nothing}
    ${
      host.scaled
        ? (host.bands ?? []).map(
            (band) =>
              html`<div
                part="band"
                data-css="${side}:${px(parseDate(band.from))}px;${length}:${px(parseDate(band.to)) - px(parseDate(band.from))}px;--_color:${band.color ?? ''}"
              >
                ${band.label}
              </div>`,
          )
        : (host.bands ?? []).map(
            (band) =>
              html`<div part="badge">
                ${band.label}: ${host.formatDate(parseDate(band.from))} –
                ${host.formatDate(parseDate(band.to))}
              </div>`,
          )
    }
    ${groups.map(
      ([name, rows]) =>
        html`<div part="lane">
          ${name ? html`<div part="lane-title">${name}</div>` : nothing}
          ${host.scaled ? host.scaledList(rows, extent, flag) : host.evenList(rows, flag)}
        </div>`,
    )}
    ${
      host.scaled && host.showNow
        ? html`<div
            part="now"
            title=${host.text.now}
            data-css="${side}:${px(host.time)}px${horizontal ? '' : ';inline-size:100%;block-size:2px'}"
          ></div>`
        : nothing
    }
    ${
      host.preview &&
      (host.preview.mode === 'create' || host.preview.mode === 'range')
        ? html`<div
            part="window"
            data-css="${side}:${px(Math.min(host.preview.from, host.preview.from + host.preview.delta))}px;${length}:${(Math.abs(host.preview.delta) / DAY) * host.pxPerDay}px"
          ></div>`
        : host.range && host.scaled
          ? html`<div
              part="window"
              data-css="${side}:${px(parseDate(host.range.start))}px;${length}:${px(parseDate(host.range.end)) - px(parseDate(host.range.start))}px"
            ></div>`
          : nothing
    }
    ${
      host.links?.length
        ? html`<svg part="links" aria-hidden="true">
            <defs>
              <marker
                id="${host.uid}-arrow"
                viewBox="0 0 8 8"
                refX="7"
                refY="4"
                markerWidth="5"
                markerHeight="5"
                orient="auto"
              >
                <path d="M0 0L8 4L0 8Z"></path>
              </marker>
            </defs>
            <g></g>
          </svg>`
        : nothing
    }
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
