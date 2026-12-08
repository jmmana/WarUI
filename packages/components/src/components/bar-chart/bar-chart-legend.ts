/** Interactive legend of `war-bar-chart`. */
import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { WarBarChartLegend } from './bar-chart-types.js';

export interface LegendEntry {
  index: number;
  label: string;
  color: string;
  group?: string;
  hidden: boolean;
}

export function renderLegend(
  entries: readonly LegendEntry[],
  options: WarBarChartLegend,
  actions: {
    select: (index: number) => void;
    highlight: (index: number | undefined) => void;
  },
) {
  const toggle = options.toggle !== false;
  const groups = [...new Set(entries.map((e) => e.group))];
  const content = (entry: LegendEntry) => {
    const text = options.formatter?.(entry.label, entry.index) ?? entry.label;
    return html`<span
        class="swatch ${options.marker ?? 'square'}"
        style=${styleMap({ background: entry.color })}
      ></span
      ><span
        class="legend-text"
        title=${options.maxLabelWidth ? text : nothing}
        style=${styleMap({
          'max-width': options.maxLabelWidth
            ? `${options.maxLabelWidth}px`
            : '',
        })}
        >${text}</span
      >`;
  };
  const item = (entry: LegendEntry) =>
    html`<li
      class=${entry.hidden ? 'off' : ''}
      @pointerenter=${() => actions.highlight(entry.index)}
      @pointerleave=${() => actions.highlight(undefined)}
    >
      ${
        toggle
          ? html`<button
              type="button"
              aria-pressed=${entry.hidden ? 'false' : 'true'}
              @click=${() => actions.select(entry.index)}
              @focus=${() => actions.highlight(entry.index)}
              @blur=${() => actions.highlight(undefined)}
            >
              ${content(entry)}
            </button>`
          : content(entry)
      }
    </li>`;
  return html`<div
    class="legend ${options.align ?? 'center'}"
    part="legend"
    role="group"
    aria-label=${options.title ?? 'Legend'}
  >
    ${
      options.title
        ? html`<strong class="legend-title">${options.title}</strong>`
        : nothing
    }
    ${groups.map(
      (group) =>
        html`${group ? html`<em class="legend-group">${group}</em>` : nothing}
          <ul>
            ${entries.filter((e) => e.group === group).map(item)}
          </ul>`,
    )}
  </div>`;
}
