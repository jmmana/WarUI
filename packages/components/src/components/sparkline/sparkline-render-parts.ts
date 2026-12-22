import { html, nothing } from 'lit';
import type { SparklineHost } from './sparkline-host.js';
import type * as Extras from './features/extras.js';

/** Builds the screen-reader description: text, summary, series names and any problem. @exception default-path */
export function computeDescription(host: SparklineHost, problem: string): string {
  const text = host.text;
  const series = host.model.map((s) => s.name).filter(Boolean);
  return [
    host.description,
    host.summary ? host.summaryText() : '',
    series.join(', '),
    problem
      ? problem === 'invalid'
        ? host.error || text.error
        : text.empty
      : '',
  ]
    .filter(Boolean)
    .join(' ');
}

/** Renders the legend: nothing until a legend or control property loads the feature. */
export function renderLegend(host: SparklineHost) {
  return host.feature<typeof Extras>('extras')?.renderLegend(host) ?? nothing;
}

/** Renders the empty or invalid message over the plot, or the placeholder while hidden. @exception default-path */
export function renderEmptyState(host: SparklineHost, problem: string) {
  const text = host.text;
  if (problem)
    return html`<span part="empty" data-cause=${problem}>
      <slot name="empty"
        >${
          host.emptyTemplate ??
          (problem === 'invalid'
            ? host.error || text.error
            : host.empty || text.empty)
        }</slot
      >
    </span>`;
  return !host.visible && host.placeholder
    ? html`<span part="empty">${host.placeholder}</span>`
    : nothing;
}

/** Renders the control buttons: nothing until a legend or control property loads the feature. */
export function renderControls(host: SparklineHost) {
  return host.feature<typeof Extras>('extras')?.renderControls(host) ?? nothing;
}

/** Renders the hover tooltip with the tooltip slot. @exception default-path */
export function renderTooltip(host: SparklineHost) {
  return host.tip
    ? html`<div part="tooltip" role="tooltip">
        <span class="tip">${host.tip.text}</span><slot name="tooltip"></slot>
      </div>`
    : nothing;
}
