/* The legend: a gradient, or one toggle per class or category. */
import { html, nothing } from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import { renderChartLegend } from '../chart-kit/chart-legend.js';
import { formatGeoValue, getRegionValue } from './geo-map-data.js';
import type { GeoMapHost } from './geo-map-host.js';

/** The swatch that explains regions without a value. */
function renderNoData(host: GeoMapHost) {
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

/** A gradient with its ends, or one toggle per class or category. */
export function renderLegend(host: GeoMapHost) {
  if (host.legend === 'none' || !host.model.regions.length) return nothing;
  if (!host.records.size) return nothing;
  const { kind, entries, domain } = host.colorScale;
  if (kind === 'continuous')
    return html`<div class="scale" part="legend">
      <bdi class="end">${formatGeoValue(host, domain[0])}</bdi>
      <span class="gradient" aria-hidden="true"></span>
      <bdi class="end">${formatGeoValue(host, domain[1])}</bdi>
      ${renderNoData(host)}
    </div>`;
  const toggle = (key: string) => {
    host.hiddenClasses = host.hiddenClasses.includes(key)
      ? host.hiddenClasses.filter((k) => k !== key)
      : [...host.hiddenClasses, key];
  };
  return html`${renderChartLegend(
      entries.map((entry, index) => ({
        index,
        label: entry.label,
        color: entry.color,
        hidden: host.hiddenClasses.includes(entry.key),
      })),
      {
        isToggle: true,
        isVertical: false,
        select: (i) => toggle(entries[i]!.key),
        highlight: () => undefined,
      },
    )}
    <div class="scale">${renderNoData(host)}</div>`;
}
