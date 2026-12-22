/* What the first paint reserves for parts that have not arrived. */
import { html, nothing } from 'lit';
import type { GeoMapHost } from './geo-map-host.js';

/** The projection asked for; tiles need Mercator. */
export function getProjectionName(host: GeoMapHost) {
  return host.projection || (host.tileUrl ? 'mercator' : 'equal-area');
}

/** True when the map shows a legend. */
export function hasLegend(host: GeoMapHost): boolean {
  return (
    host.legend !== 'none' &&
    host.model.regions.length > 0 &&
    host.records.size > 0
  );
}

/** An unseen legend of the same size, so that nothing moves when it arrives. */
export function renderLegendSpace(host: GeoMapHost) {
  const { kind, entries } = host.colorScale;
  if (kind === 'continuous')
    return html`<div class="scale pending" aria-hidden="true">
      <span class="gradient"></span>
    </div>`;
  return html`<div
      class="legend center pending ${entries.length > 12 ? 'scroll' : ''}"
      aria-hidden="true"
    >
      <ul>
        ${entries.map(
          (entry) =>
            html`<li>
              <button type="button" tabindex="-1">
                <span class="swatch square"></span><span>${entry.label}</span>
              </button>
            </li>`,
        )}
      </ul>
    </div>
    <div class="scale">${nothing}</div>`;
}
