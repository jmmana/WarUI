import { html, nothing } from 'lit';
import { PALETTE } from './sparkline-constants.js';
import type { SparklineHost } from './sparkline-host.js';

/** Builds the screen-reader description: text, summary, series names and any problem. */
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

/** Renders the band and threshold legend when it is on and the plot is wide enough. */
export function renderLegend(host: SparklineHost) {
  const legend = [
    ...(host.bands ?? []).map((b, i) => ({
      label: b.label,
      color: b.color ?? PALETTE[(i + 2) % PALETTE.length]!,
    })),
    ...host.thresholdList().map((t) => ({
      label: t.label,
      color: t.color ?? 'var(--war-color-warning)',
    })),
  ].filter((item) => item.label);
  if (!(host.showBandLegend && legend.length && host.boxWidth >= 60)) return nothing;
  return html`<ul part="legend">
    ${legend.map(
      (item) =>
        html`<li>
          <span class="swatch" style="background:${item.color}"></span
          >${item.label}
        </li>`,
    )}
  </ul>`;
}

/** Renders the empty or invalid message over the plot, or the placeholder while hidden. */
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

/** Renders the table toggle and the sonification play and stop buttons. */
export function renderControls(host: SparklineHost) {
  const text = host.text;
  return html`${
    host.tableToggle
      ? html`<button
          type="button"
          aria-pressed=${host.tableView}
          @click=${() => host.showTable(!host.tableView)}
        >
          ${host.tableView ? text.chart : text.table}
        </button>`
      : nothing
  }
    ${
      host.sonify
        ? html`<button type="button" part="play" @click=${() => host.play()}>
              ▶ <span class="sr">Play</span></button
            ><button type="button" part="stop" @click=${() => host.stop()}>
              ■ <span class="sr">Stop</span>
            </button>`
        : nothing
    }`;
}

/** Renders the hover tooltip with the tooltip slot. */
export function renderTooltip(host: SparklineHost) {
  return host.tip
    ? html`<div part="tooltip" role="tooltip">
        <span class="tip">${host.tip.text}</span><slot name="tooltip"></slot>
      </div>`
    : nothing;
}
