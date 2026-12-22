/* Playback controls of the `frames` of the chart base. */
import { html } from 'lit';
import type { ChartElementHost } from '../chart-element-host.js';

/** Renders the frame playback controls when animated frames are configured. */
export function renderPlayer(host: ChartElementHost, text: ChartElementHost['text']) {
  return html`<div class="player" part="player">
    <button type="button" @click=${() => (host.playing ? host.pause() : host.play())}>
      ${host.playing ? text.pause : text.play}
    </button>
    <input
      type="range"
      min="0"
      max=${host.frames!.length - 1}
      .value=${String(host.frame)}
      aria-label=${text.frame}
      aria-valuetext=${host.frames![host.frame]?.label ?? ''}
      @input=${(e: Event) => host.showFrame(Number((e.target as HTMLInputElement).value))}
    />
    <output>${host.frames![host.frame]?.label}</output>
  </div>`;
}
