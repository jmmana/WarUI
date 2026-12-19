/**
 * AudioPlayer waveform, spectrum/oscilloscope visualizer and stereo level meter.
 * Roadmap IDs: AUDI-A02-F01, AUDI-A02-F02, AUDI-A02-F03, AUDI-A02-F04, AUDI-A02-F05, AUDI-A02-F06.
 */
import { html, nothing } from 'lit';
import type { WarAudioPlayer } from '../war-audio-player.js';
import type { AudioPlayerInternals } from './internals.js';

const internal = (host: WarAudioPlayer) =>
  host as unknown as AudioPlayerInternals;

export function render(host: WarAudioPlayer, where: 'wave' | 'meter') {
  const self = internal(host);
  if (where === 'meter') {
    if (!host.showLevelMeter) return nothing;
    return html`<span
      class=${`meter ${self.isClipping ? 'clip' : ''}`}
      part="meter"
      >${Number.isFinite(self.levelPeakDb) ? `${self.levelPeakDb.toFixed(1)} dBFS` : '-inf'}
      / RMS
      ${Number.isFinite(self.levelRmsDb) ? self.levelRmsDb.toFixed(1) : '-inf'}</span
    >`;
  }
  const v = host.visualizer;
  if (v === 'spectrum' || v === 'oscilloscope') {
    const data = self.isReduced ? [] : self.bars.slice(0, 64);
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
  const stereo = host.stereoChannels && !Array.isArray(host.peaks);
  const rows = stereo
    ? [
        (host.peaks as { left: number[] }).left,
        (host.peaks as { right: number[] }).right,
      ]
    : [self.getVisiblePeaks];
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
      row.map((p, i) => {
        const h = Math.max(1, p * 36);
        const base = r * 40;
        const mirror = v === 'mirror-waveform';
        const y =
          mirror || host.barAlign === 'center'
            ? base + 20 - h / 2
            : host.barAlign === 'top'
              ? base
              : base + 40 - h;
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
      }),
    )}
  </svg>`;
}
