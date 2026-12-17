/**
 * AudioPlayer waveform, spectrum/oscilloscope visualizer and stereo level meter.
 * Roadmap IDs: AUDI-A02-F01, AUDI-A02-F02, AUDI-A02-F03, AUDI-A02-F04, AUDI-A02-F05, AUDI-A02-F06.
 */
import { html, nothing } from 'lit';
import type { WarAudioPlayer } from '../war-audio-player.js';
import type { AudioPlayerInternals } from './internals.js';

const internal = (host: WarAudioPlayer) =>
  host as unknown as AudioPlayerInternals;

/** Renders the stereo level meter. */
function renderMeter(host: WarAudioPlayer, self: AudioPlayerInternals) {
  if (!host.showLevelMeter) return nothing;
    return html`<span
      class=${`meter ${self.clipping ? 'clip' : ''}`}
      part="meter"
      >${Number.isFinite(self.levelPeakDb) ? `${self.levelPeakDb.toFixed(1)} dBFS` : '-inf'}
      / RMS
      ${Number.isFinite(self.levelRmsDb) ? self.levelRmsDb.toFixed(1) : '-inf'}</span
    >`;
}

/** Renders the live spectrum or oscilloscope bars. */
function renderLiveBars(self: AudioPlayerInternals, v: string) {
    const data = self.reduced ? [] : self.bars.slice(0, 64);
    return html`<svg
      class="wave"
      part="waveform"
      data-visualizer=${v}
      aria-hidden="true"
      viewBox=${`0 0 ${Math.max(1, data.length)} 1`}
      preserveAspectRatio="none"
    >
      ${data.map(
        (h, i) => html`<rect x=${i} y=${1 - h} width="0.8" height=${h}></rect>`,
      )}
    </svg>`;
}

/** Computes the y position of one waveform bar. */
function barY(host: WarAudioPlayer, mirror: boolean, base: number, h: number) {
  if (mirror || host.barAlign === 'center') return base + 20 - h / 2;
  return host.barAlign === 'top' ? base : base + 40 - h;
}

/** Renders one waveform bar. */
function renderBar(
  host: WarAudioPlayer,
  v: string,
  w: number,
  row: number[],
  r: number,
  p: number,
  i: number,
) {
  const h = Math.max(1, p * 36);
  const y = barY(host, v === 'mirror-waveform', r * 40, h);
  const played =
    host.duration > 0 &&
    (i + 0.5) / row.length <= host.currentTime / host.duration;
  return html`<rect
    class=${played ? 'played' : 'unplayed'}
    x=${i * w}
    y=${y}
    width=${host.barWidth}
    height=${h}
    rx=${host.barRadius}
  ></rect>`;
}

export function render(host: WarAudioPlayer, where: 'wave' | 'meter') {
  const self = internal(host);
  if (where === 'meter') return renderMeter(host, self);
  const v = host.visualizer;
  if (v === 'spectrum' || v === 'oscilloscope') return renderLiveBars(self, v);
  const stereo = host.stereoChannels && !Array.isArray(host.peaks);
  const rows = stereo
    ? [
        (host.peaks as { left: number[] }).left,
        (host.peaks as { right: number[] }).right,
      ]
    : [self.visiblePeaks];
  const w = host.barWidth + host.barGap;
  return html`<svg
    class="wave"
    part="waveform"
    data-visualizer=${v}
    data-stereo=${stereo ? 'true' : 'false'}
    aria-hidden="true"
    viewBox=${`0 0 ${Math.max(1, (rows[0]?.length ?? 1) * w)} ${rows.length * 40}`}
    preserveAspectRatio="none"
  >
    ${rows.map((row, r) =>
      row.map((p, i) => renderBar(host, v, w, row, r, p, i)),
    )}
  </svg>`;
}
