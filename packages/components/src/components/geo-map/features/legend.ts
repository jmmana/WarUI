/* The legend: a gradient, or one toggle per class or category. */
import { html, nothing } from 'lit';
import { renderChartLegend } from '../../chart-kit/chart-legend.js';
import { formatGeoValue } from '../geo-map-data.js';
import type { GeoMapHost } from '../geo-map-host.js';
import { hasLegend, renderNoData } from '../geo-map-space.js';

/** A gradient with its ends, or one toggle per class or category. */
export function render(host: GeoMapHost) {
  if (!hasLegend(host)) return nothing;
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
        name: host.formatText('geoMapLegend'),
        select: (i) => toggle(entries[i]!.key),
        highlight: () => undefined,
      },
    )}
    <div class="scale">${renderNoData(host)}</div>`;
}
