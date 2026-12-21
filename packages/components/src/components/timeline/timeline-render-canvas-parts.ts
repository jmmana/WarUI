import { html, nothing } from 'lit';
import {
  DAY,
  fieldText,
  parseDate,
  type WarTimelineItem,
} from './timeline-core.js';
import type { TimelineHost } from './timeline-host.js';

/** Pixel position of a time, measured from the start of the extent. */
function getPixel(host: TimelineHost, from: number, time: number): number {
  return ((time - from) / DAY) * host.pxPerDay;
}

/** Axis names used by the scaled layout for the main and cross direction. */
function getSides(host: TimelineHost) {
  const horizontal = host.orientation === 'horizontal';
  return {
    horizontal,
    side: horizontal ? 'inset-inline-start' : 'inset-block-start',
    length: horizontal ? 'inline-size' : 'block-size',
  };
}

/** Events split into titled lanes by `groupBy` or `groups`; one untitled lane without them. */
export function getGroupedItems(
  host: TimelineHost,
  items: WarTimelineItem[],
): [string, WarTimelineItem[]][] {
  const key = host.groupBy || (host.groups ? 'group' : '');
  if (!key) return [['', items]];
  const names = host.groups?.map((g) => g.id) ?? [
    ...new Set(items.map((i) => fieldText(i.source[key]))),
  ];
  return names.map((name) => [
    host.groups?.find((g) => g.id === name)?.label ?? name,
    items.filter((i) => fieldText(i.source[key]) === name),
  ]);
}

/** Coloured bands in the scaled layout, plain badges in the list layout. */
export function renderBands(host: TimelineHost, from: number) {
  const { side, length } = getSides(host);
  const px = (t: number) => getPixel(host, from, t);
  return host.scaled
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
      );
}

/** Line that marks the current time in the scaled layout. */
export function renderNowMarker(host: TimelineHost, from: number) {
  if (!(host.scaled && host.showNow)) return nothing;
  const { horizontal, side } = getSides(host);
  return html`<div
    part="now"
    title=${host.text.now}
    data-css="${side}:${getPixel(host, from, host.time)}px${horizontal ? '' : ';inline-size:100%;block-size:2px'}"
  ></div>`;
}

/** Window drawn while creating a range, or the shown `range`. */
export function renderWindow(host: TimelineHost, from: number) {
  const { side, length } = getSides(host);
  const px = (t: number) => getPixel(host, from, t);
  const preview = host.preview;
  if (preview && (preview.mode === 'create' || preview.mode === 'range'))
    return html`<div
      part="window"
      data-css="${side}:${px(Math.min(preview.from, preview.from + preview.delta))}px;${length}:${(Math.abs(preview.delta) / DAY) * host.pxPerDay}px"
    ></div>`;
  if (!(host.range && host.scaled)) return nothing;
  return html`<div
    part="window"
    data-css="${side}:${px(parseDate(host.range.start))}px;${length}:${px(parseDate(host.range.end)) - px(parseDate(host.range.start))}px"
  ></div>`;
}

/** SVG layer that holds the arrows between linked events. */
export function renderLinksLayer(host: TimelineHost) {
  if (!host.links?.length) return nothing;
  return html`<svg part="links" aria-hidden="true">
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
  </svg>`;
}
