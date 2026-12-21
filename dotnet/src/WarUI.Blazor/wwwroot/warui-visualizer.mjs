import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/audio-player/features/visualizer.js
var n = (e) => e;
function r(n, r) {
	return n.showLevelMeter ? e`<span
class=${`meter ${r.clipping ? "clip" : ""}`}
part="meter"
>${Number.isFinite(r.levelPeakDb) ? `${r.levelPeakDb.toFixed(1)} dBFS` : "-inf"}
/ RMS
${Number.isFinite(r.levelRmsDb) ? r.levelRmsDb.toFixed(1) : "-inf"}</span
>` : t;
}
function i(t, n) {
	let r = t.visualizer, i = t.stereoChannels && !Array.isArray(t.peaks), a = i ? [t.peaks.left, t.peaks.right] : [n.visiblePeaks], o = t.barWidth + t.barGap;
	return e`<svg
class="wave"
part="waveform"
data-visualizer=${r}
data-stereo=${i ? "true" : "false"}
aria-hidden="true"
viewBox=${`0 0 ${Math.max(1, (a[0]?.length ?? 1) * o)} ${a.length * 40}`}
preserveAspectRatio="none"
>
${a.map((n, i) => n.map((a, s) => {
		let c = Math.max(1, a * 36), l = i * 40, u = r === "mirror-waveform" || t.barAlign === "center" ? l + 20 - c / 2 : t.barAlign === "top" ? l : l + 40 - c, d = t.duration > 0 && (s + .5) / n.length <= t.currentTime / t.duration;
		return e`<rect
class=${d ? "played" : "unplayed"}
x=${s * o}
y=${u}
width=${t.barWidth}
height=${c}
rx=${t.barRadius}
></rect>`;
	}))}
</svg>`;
}
function a(t, a) {
	let o = n(t);
	if (a === "meter") return r(t, o);
	let s = t.visualizer;
	if (s === "spectrum" || s === "oscilloscope") {
		let t = o.reduced ? [] : o.bars.slice(0, 64);
		return e`<svg
class="wave"
part="waveform"
data-visualizer=${s}
aria-hidden="true"
viewBox=${`0 0 ${Math.max(1, t.length)} 1`}
preserveAspectRatio="none"
>
${t.map((t, n) => e`<rect x=${n} y=${1 - t} width="0.8" height=${t}></rect>`)}
</svg>`;
	}
	return i(t, o);
}
export { a as render };
