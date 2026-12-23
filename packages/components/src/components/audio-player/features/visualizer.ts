/**
 * AudioPlayer waveform, spectrum/oscilloscope visualizer and stereo level meter.
 * Roadmap IDs: AUDI-A02-F01, AUDI-A02-F02, AUDI-A02-F03, AUDI-A02-F04, AUDI-A02-F05, AUDI-A02-F06.
 */
import { css, html, nothing } from 'lit';
import type { WarAudioPlayer } from '../war-audio-player.js';
import type { AudioPlayerInternals } from './internals.js';

const internal = (host: WarAudioPlayer) =>
  host as unknown as AudioPlayerInternals;

export const styles = css`
  .meter.clip {
    color: var(--war-color-danger, var(--war-audio-accent));
  }
`;

/** Renders the level meter with peak and RMS readings. */
function renderMeter(host: WarAudioPlayer, self: ReturnType<typeof internal>) {
  if (!host.showLevelMeter) return nothing;
  return html`<span
class=${`meter ${self.clipping ? 'clip' : ''}`}
part="meter"
>${Number.isFinite(self.levelPeakDb) ? `${self.levelPeakDb.toFixed(1)} dBFS` : '-inf'}
/ RMS
${Number.isFinite(self.levelRmsDb) ? self.levelRmsDb.toFixed(1) : '-inf'}</span
>`;
}

/** Renders the stereo or mono bar waveform. */
function renderWaveform(host: WarAudioPlayer, self: ReturnType<typeof internal>) {
  const v = host.visualizer;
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

/** Renders the level meter or the waveform. */
export function render(host: WarAudioPlayer, where: 'wave' | 'meter') {
  const self = internal(host);
  if (where === 'meter') return renderMeter(host, self);
  const v = host.visualizer;
  if (v === 'spectrum' || v === 'oscilloscope') {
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
  return renderWaveform(host, self);
}
