/* What the first paint reserves for parts that have not arrived. */
import { html, nothing } from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import { formatGeoValue, getRegionValue } from './geo-map-data.js';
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

/** The swatch that explains regions without a value. */
export function renderNoData(host: GeoMapHost) {
  const hasMissing = host.model.regions.some(
    (r) => getRegionValue(host, r.id) === undefined,
  );
  return hasMissing
    ? html`<span class="no-data"
        ><span
          class="swatch"
          style=${cssomStyle({
            background: 'var(--war-geo-no-data, var(--_no-data))',
          })}
        ></span
        >${host.formatText('geoMapNoData')}</span
      >`
    : nothing;
}

/** An unseen legend of the same size, so that nothing moves when it arrives. */
export function renderLegendSpace(host: GeoMapHost) {
  const { kind, entries, domain } = host.colorScale;
  if (kind === 'continuous')
    return html`<div class="scale pending" aria-hidden="true">
      <bdi class="end">${formatGeoValue(host, domain[0])}</bdi>
      <span class="gradient"></span>
      <bdi class="end">${formatGeoValue(host, domain[1])}</bdi>
      ${renderNoData(host)}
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
    <div class="scale pending">${renderNoData(host)}</div>`;
}
