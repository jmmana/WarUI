import { html, nothing, svg } from 'lit';
import type { StreamController } from './bar-chart-stream.js';

/** Period caption drawn inside the plot. */
export function renderPeriodOverlay(c: StreamController) {
  const label = c.host.race?.periodLabel;
  if (!label || c.period === undefined) return nothing;
  const { plot } = c.host.geometry;
  const place = label.position ?? 'bottom-right';
  return svg`<text class="period" aria-hidden="true"
    x=${place.endsWith('left') ? plot.x + 8 : plot.x + plot.width - 8}
    y=${place.startsWith('top') ? plot.y + 28 : plot.y + plot.height - 10}
    text-anchor=${place.endsWith('left') ? 'start' : 'end'}>${
      label.formatter?.(c.period) ?? `${c.period as string}`
    }</text>`;
}

/** Pause button, stale badge and frame scrubber. */
export function renderLiveControls(c: StreamController) {
  const scrubber = c.host.playback?.scrubber && c.frames.length;
  return html`${
    c.options.pauseButton
      ? html`<button
          type="button"
          class="pause-toggle"
          aria-pressed=${String(c.paused)}
          @click=${() => (c.paused ? c.resume() : c.pause())}
        >
          ${c.paused ? 'Resume' : 'Pause'}
        </button>`
      : nothing
  }
  ${
    c.stale
      ? html`<span class="stale-badge" role="status">Data is stale</span>`
      : nothing
  }
  ${
    scrubber
      ? html`<div class="playback">
          <button
            type="button"
            class="play-toggle"
            @click=${() => (c.playing ? c.stop() : c.play())}
          >
            ${c.playing ? 'Stop' : 'Play'}
          </button>
          <input
            type="range"
            aria-label="Frame"
            min="0"
            max=${c.frames.length - 1}
            .value=${String(c.frame)}
            @input=${(e: Event) =>
              c.seek(Number((e.target as HTMLInputElement).value))}
          />
        </div>`
      : nothing
  }`;
}
