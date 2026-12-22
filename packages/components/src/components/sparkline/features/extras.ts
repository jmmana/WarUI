/** The band and threshold legend and the table and sonification buttons. */
import { css, html, nothing } from 'lit';
import { PALETTE } from '../sparkline-constants.js';
import type { SparklineHost } from '../sparkline-host.js';

export const styles = css`
  [part='legend'] {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    font-size: 0.7em;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .swatch {
    display: inline-block;
    inline-size: 0.7em;
    block-size: 0.7em;
    margin-inline-end: 0.25em;
  }
  button {
    font: inherit;
    font-size: 0.7em;
    color: inherit;
    background: transparent;
    border: 1px solid var(--war-color-border);
    border-radius: 0.25rem;
    align-self: start;
  }
`;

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
