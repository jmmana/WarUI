import { html, nothing } from 'lit';
import {
  DAY,
  packLanes,
  parseDate,
  type WarTimelineItem,
} from './timeline-core.js';
import type { TimelineHost } from './timeline-host.js';

type Flagger = (i: WarTimelineItem) => string[];

/** Groups events that start closer than the `cluster` threshold; each group is led by its first. */
function getItemClusters(
  host: TimelineHost,
  items: WarTimelineItem[],
  px: (t: number) => number,
): WarTimelineItem[][] {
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
  return clusters;
}

/** Start and end pixels of an event, following a move or resize preview. */
function getSpan(
  host: TimelineHost,
  item: WarTimelineItem,
  px: (t: number) => number,
  minimum: number,
): [number, number] {
  const preview = host.preview?.id === item.id ? host.preview : undefined;
  const shift = preview?.mode === 'move' ? preview.delta : 0;
  const grow = preview?.mode === 'resize' ? preview.delta : 0;
  const a = px(item.start + shift);
  const b = item.end === undefined ? a : px(item.end + shift + grow);
  return [a, Math.max(a + (item.source.milestone ? 28 : minimum), b)];
}

/** Renders the events positioned on a time scale. */
export function renderScaledList(
  host: TimelineHost,
  items: WarTimelineItem[],
  [from, to]: [number, number],
  flag: Flagger,
) {
  const horizontal = host.orientation === 'horizontal';
  const px = (t: number) => ((t - from) / DAY) * host.pxPerDay;
  const lengthSide = horizontal ? 'inline-size' : 'block-size';
  const crossSize = horizontal ? 'block-size' : 'inline-size';
  const row = horizontal ? 36 : 150;
  const minimum = horizontal ? host.minEventSize : 28;
  const clusters = getItemClusters(host, items, px);
  const shown = clusters.map((c) => c[0]!);
  const size = (item: WarTimelineItem) => getSpan(host, item, px, minimum);
  const lanes = packLanes(shown, size);
  const depth = (Math.max(0, ...lanes) + 1) * row;
  return html`<ol
    class="scaled"
    aria-label=${host.plural(items.length)}
    data-css="${crossSize}:${depth}px;${lengthSide}:${px(to) + minimum}px"
  >
    ${shown.map((item, i) => renderScaledItem(host, item, clusters[i]!.length - 1, size(item), lanes[i]! * row, row, flag, px))}
  </ol>`;
}

/** Thin bar that shows the planned span of an event, when it has a baseline. */
function renderBaseline(
  item: WarTimelineItem,
  a: number,
  px: (t: number) => number,
  title: string,
) {
  const base = item.source.baseline;
  if (!base) return nothing;
  return html`<span
    part="baseline"
    title=${title}
    data-css="inset-inline-start:${px(parseDate(base.start)) - a}px;inline-size:${Math.max(4, px(parseDate(base.end ?? base.start)) - px(parseDate(base.start)))}px"
  ></span>`;
}

/** One event of the scaled layout: uncertainty window, card, baseline and cluster badge. */
function renderScaledItem(
  host: TimelineHost,
  item: WarTimelineItem,
  more: number,
  [a, b]: [number, number],
  cross: number,
  row: number,
  flag: Flagger,
  px: (t: number) => number,
) {
  const horizontal = host.orientation === 'horizontal';
  const startSide = horizontal ? 'inset-inline-start' : 'inset-block-start';
  const lengthSide = horizontal ? 'inline-size' : 'block-size';
  const crossSide = horizontal ? 'inset-block-start' : 'inset-inline-start';
  const crossSize = horizontal ? 'block-size' : 'inline-size';
  const { node } = host.card(item, flag(item));
  const doubt = item.source.uncertain;
  return html`${
      doubt
        ? html`<li
            part="window"
            aria-hidden="true"
            data-css="${startSide}:${px(parseDate(doubt.from))}px;${lengthSide}:${px(parseDate(doubt.to)) - px(parseDate(doubt.from))}px;${crossSide}:${cross}px;${crossSize}:${row - 6}px"
          ></li>`
        : nothing
    }
    <li
      part="item"
      data-css="${startSide}:${a}px;${lengthSide}:${b - a}px;${crossSide}:${cross}px;${crossSize}:${row - 6}px"
    >
      ${node} ${renderBaseline(item, a, px, host.text.baseline)}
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
}
