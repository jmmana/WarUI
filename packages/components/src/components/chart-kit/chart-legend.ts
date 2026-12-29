/** The legend of the charts: toggle buttons with a swatch, in a row or a column. */
import { html, nothing } from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import type { LegendEntry } from '../bar-chart/bar-chart-legend.js';
import { handleLegendKey } from '../bar-chart/legend-keys.js';

export interface ChartLegendOptions {
  isToggle: boolean;
  isVertical: boolean;
  format?: (label: string, index: number) => string;
  select: (index: number) => void;
  highlight: (index: number | undefined) => void;
  /** Accessible name of the group; `Legend` when unset. */
  name?: string;
}

/** Renders one entry, as a toggle button unless toggling is off. */
function renderChartLegendEntry(
  entry: LegendEntry,
  options: ChartLegendOptions,
) {
  const content = html`<span
      class="swatch square"
      style=${cssomStyle({ background: entry.color })}
    ></span
    ><span class="legend-text"
      >${options.format?.(entry.label, entry.index) ?? entry.label}</span
    >${
      entry.value === undefined
        ? nothing
        : html`<span class="legend-value">${entry.value}</span>`
    }`;
  return html`<li
    class="${entry.hidden ? 'off' : ''} ${entry.active ? 'active' : ''}"
    @pointerenter=${() => options.highlight(entry.index)}
    @pointerleave=${() => options.highlight(undefined)}
  >
    ${
      options.isToggle
        ? html`<button
            type="button"
            aria-pressed=${entry.hidden ? 'false' : 'true'}
            @click=${() => options.select(entry.index)}
            @focus=${() => options.highlight(entry.index)}
            @blur=${() => options.highlight(undefined)}
          >
            ${content}
          </button>`
        : content
    }
  </li>`;
}

/** Renders the legend; more than twelve entries scroll. */
export function renderChartLegend(
  entries: readonly LegendEntry[],
  options: ChartLegendOptions,
) {
  return html`<div
    class="legend center ${options.isVertical ? 'vertical' : ''} ${entries.length > 12 ? 'scroll' : ''}"
    part="legend"
    role="group"
    aria-label=${options.name ?? 'Legend'}
    @keydown=${handleLegendKey}
  >
    <ul>
      ${entries.map((entry) => renderChartLegendEntry(entry, options))}
    </ul>
  </div>`;
}
