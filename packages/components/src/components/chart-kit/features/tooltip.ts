/* The tooltip of the chart base, loaded on the first pointer or focus. */
import { html, nothing } from 'lit';
import { cssomStyle } from '../../../base/cssom-style.js';
import type { WarChartMark } from '../chart-types.js';
import type { ChartElementHost } from '../chart-element-host.js';

/** The default content of the tooltip of a mark. */
export function renderTooltipContent(host: ChartElementHost, mark: WarChartMark): unknown {
  if (host.tooltipFormat) return host.tooltipFormat(mark);
  return html`<span
      class="swatch"
      style=${cssomStyle({ background: mark.color })}
    ></span>
    <strong>${mark.series ? `${mark.series} · ` : ''}${mark.label}</strong>
    <div>
      <bdi>${host.formatValue(mark.value)}</bdi>${
        mark.percent === undefined
          ? nothing
          : html` · <bdi>${host.formatPercent(mark.percent)}</bdi>`
      }${host.delta(mark)}
    </div>`;
}

/** The tooltip of the mark under the pointer or with the focus. */
export function renderTooltipBox(host: ChartElementHost) {
  const tip = host.tip;
  const mark = tip && host.marks.find((m) => m.key === tip.key);
  if (!tip || !mark || host.noTooltip) return nothing;
  return html`<div
    class="tooltip ${tip.pinned ? 'pinned' : ''}"
    part="tooltip"
    role="tooltip"
    style=${cssomStyle({ left: `${tip.x}px`, top: `${tip.y}px` })}
  >
    ${host.tooltipContent(mark)}
  </div>`;
}
