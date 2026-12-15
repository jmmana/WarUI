import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/audio-player/features/visualizer.js
var n = (e) => e;
function r(r, i) {
	let a = n(r);
	if (i === "meter") return r.showLevelMeter ? e`<span
      class=${`meter ${a.clipping ? "clip" : ""}`}
      part="meter"
      >${Number.isFinite(a.levelPeakDb) ? `${a.levelPeakDb.toFixed(1)} dBFS` : "-inf"}
      / RMS
      ${Number.isFinite(a.levelRmsDb) ? a.levelRmsDb.toFixed(1) : "-inf"}</span
    >` : t;
	let o = r.visualizer;
	if (o === "spectrum" || o === "oscilloscope") {
		let t = a.reduced ? [] : a.bars.slice(0, 64);
		return e`<svg
      class="wave"
      part="waveform"
      data-visualizer=${o}
      aria-hidden="true"
      viewBox=${`0 0 ${Math.max(1, t.length)} 1`}
      preserveAspectRatio="none"
    >
      ${t.map((t, n) => e`<rect x=${n} y=${1 - t} width="0.8" height=${t}></rect>`)}
    </svg>`;
	}
	let s = r.stereoChannels && !Array.isArray(r.peaks), c = s ? [r.peaks.left, r.peaks.right] : [a.visiblePeaks], l = r.barWidth + r.barGap;
	return e`<svg
    class="wave"
    part="waveform"
    data-visualizer=${o}
    data-stereo=${s ? "true" : "false"}
    aria-hidden="true"
    viewBox=${`0 0 ${Math.max(1, (c[0]?.length ?? 1) * l)} ${c.length * 40}`}
    preserveAspectRatio="none"
  >
    ${c.map((t, n) => t.map((i, a) => {
		let s = Math.max(1, i * 36), c = n * 40, u = o === "mirror-waveform" || r.barAlign === "center" ? c + 20 - s / 2 : r.barAlign === "top" ? c : c + 40 - s, d = r.duration > 0 && (a + .5) / t.length <= r.currentTime / r.duration;
		return e`<rect
          class=${d ? "played" : "unplayed"}
          x=${a * l}
          y=${u}
          width=${r.barWidth}
          height=${s}
          rx=${r.barRadius}
        ></rect>`;
	}))}
  </svg>`;
}
export { r as render };
