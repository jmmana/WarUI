import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/audio-player/features/transcript.js
var n = (e) => e;
function r(n, r) {
	return n.searchableTranscript ? e`<input
type="search"
aria-label="Search transcript"
.value=${r.searchQuery}
@input=${(e) => n.searchTranscript(e.target.value)}
/>` : t;
}
function i(n, r) {
	let i = r.visibleCues;
	return e`          <ol>
${i.map((i) => e`<li
data-active=${n.cues.indexOf(i) === r.cueIndex}
data-hit=${r.searchHits.includes(n.cues.indexOf(i))}
>
<button type="button" @click=${() => n.seek(i.start)}>
${n.showSpeakers && i.speaker ? e`<b>${i.speaker}</b> ` : t}${n.wordHighlight && i.words && n.cues.indexOf(i) === r.cueIndex ? i.words.map((t, n) => e`<span
class=${n === r.activeWord ? "word on" : "word"}
>${t.text}
</span>`) : r.bdi(i.text)}
</button>
</li>`)}
</ol>`;
}
function a(a) {
	let o = n(a), s = a.showCaptions && o.caption ? e`<div class="captions" part="captions" lang=${a.activeTrackLang || t}>${o.caption}</div>` : t;
	return e`${s}${a.showTranscript ? e`<div
class="transcript"
part="transcript"
lang=${a.activeTrackLang || t}
role="region"
aria-label=${o.lbl("transcript")}
>
${r(a, o)}
${a.showTranscriptExport ? e`<button
type="button"
class="export"
@click=${() => void a.copyTranscript()}
>
Copy
</button>` : t}
${a.showSpeakers && o.speakers.length ? e`<select
class="speakers"
aria-label="Speaker"
@change=${(e) => a.setSpeakerFilter(e.target.value)}
>
<option value="">All</option>
${o.speakers.map((t) => e`<option value=${t}>${t}</option>`)}
</select>` : t}
${i(a, o)}
</div>` : t}`;
}
export { a as render };
