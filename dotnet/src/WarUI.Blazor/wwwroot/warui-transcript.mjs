import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/audio-player/features/transcript.js
var n = (e) => e;
function r(r) {
	let i = n(r), a = i.visibleCues, o = r.showCaptions && i.caption ? e`<div class="captions" part="captions" lang=${r.activeTrackLang || t}>${i.caption}</div>` : t;
	return e`${o}${r.showTranscript ? e`<div
          class="transcript"
          part="transcript"
          lang=${r.activeTrackLang || t}
          role="region"
          aria-label=${i.lbl("transcript")}
        >
          ${r.searchableTranscript ? e`<input
                  type="search"
                  aria-label="Search transcript"
                  .value=${i.searchQuery}
                  @input=${(e) => r.searchTranscript(e.target.value)}
                />` : t}
          ${r.showTranscriptExport ? e`<button
                  type="button"
                  class="export"
                  @click=${() => void r.copyTranscript()}
                >
                  Copy
                </button>` : t}
          ${r.showSpeakers && i.speakers.length ? e`<select
                  class="speakers"
                  aria-label="Speaker"
                  @change=${(e) => r.setSpeakerFilter(e.target.value)}
                >
                  <option value="">All</option>
                  ${i.speakers.map((t) => e`<option value=${t}>${t}</option>`)}
                </select>` : t}
          <ol>
            ${a.map((n) => e`<li
                  data-active=${r.cues.indexOf(n) === i.cueIndex}
                  data-hit=${i.searchHits.includes(r.cues.indexOf(n))}
                >
                  <button type="button" @click=${() => r.seek(n.start)}>
                    ${r.showSpeakers && n.speaker ? e`<b>${n.speaker}</b> ` : t}${r.wordHighlight && n.words && r.cues.indexOf(n) === i.cueIndex ? n.words.map((t, n) => e`<span
                                class=${n === i.activeWord ? "word on" : "word"}
                                >${t.text}
                              </span>`) : i.bdi(n.text)}
                  </button>
                </li>`)}
          </ol>
        </div>` : t}`;
}
export { r as render };
