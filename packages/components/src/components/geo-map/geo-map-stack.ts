/* The list of the points that sit so close that no zoom tells them apart. */
import { html, nothing } from 'lit';
import { formatGeoValue } from './geo-map-data.js';
import type { GeoMapHost } from './geo-map-host.js';
import { getPoints } from './geo-map-places.js';
import type { WarGeoMapPoint } from './geo-map-types.js';

/** How many of them the list shows; the data table has them all. */
const SHOWN = 200;

/** What a point is called. */
export function formatPointName(
  host: GeoMapHost,
  point: WarGeoMapPoint,
): string {
  return point.label ?? point.id ?? host.formatText('geoMapKindPlace');
}

/** Closes the list and puts the focus back on its marker. */
async function closeStack(host: GeoMapHost): Promise<void> {
  host.stack = null;
  await host.updateComplete;
  host.renderRoot
    .querySelector<SVGElement>(`[data-marker="${host.markerFocus}"]`)
    ?.focus();
}

/** Opens the list and moves the focus to its first point. */
export async function openStack(
  host: GeoMapHost,
  members: number[],
): Promise<void> {
  host.tip = null;
  host.stack = members;
  await host.updateComplete;
  host.renderRoot.querySelector<HTMLElement>('.stack li button')?.focus();
}

/** One point of the list; pressing it chooses it. */
function renderStackPoint(host: GeoMapHost, point: WarGeoMapPoint) {
  const choose = () =>
    host.emit('point-click', { points: [point] }, { cancelable: true });
  return html`<li>
    <button type="button" @click=${choose}>
      <bdi>${formatPointName(host, point)}</bdi>
      ${
        point.value === undefined
          ? nothing
          : html`<bdi>${formatGeoValue(host, point.value)}</bdi>`
      }
    </button>
  </li>`;
}

/** The points of the open list, each one a button that chooses it. */
export function renderStack(host: GeoMapHost) {
  const { stack } = host;
  if (!stack) return nothing;
  const all = getPoints(host.points);
  const title = host.formatText('geoMapCluster', { count: stack.length });
  return html`<div
    class="stack"
    part="stack"
    role="dialog"
    aria-label=${title}
    @keydown=${(event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      void closeStack(host);
    }}
  >
    <div class="stack-head">
      <strong>${title}</strong>
      <button
        type="button"
        aria-label=${host.formatText('geoMapClose')}
        @click=${() => void closeStack(host)}
      >
        <span aria-hidden="true">×</span>
      </button>
    </div>
    <ul>
      ${stack
        .slice(0, SHOWN)
        .map((i) => (all[i] ? renderStackPoint(host, all[i]) : nothing))}
    </ul>
  </div>`;
}
