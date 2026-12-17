/**
 * AudioPlayer interactive transcript, captions overlay, speaker filter, search and export.
 * Roadmap IDs: AUDI-A04-F01, AUDI-A04-F02, AUDI-A04-F03, AUDI-A04-F04, AUDI-A04-F05, AUDI-A04-F06.
 */
import { html, nothing } from 'lit';
import type { WarAudioPlayer } from '../war-audio-player.js';
import type { AudioPlayerInternals } from './internals.js';

const internal = (host: WarAudioPlayer) =>
  host as unknown as AudioPlayerInternals;

/** Renders the transcript search box. */
function renderSearch(host: WarAudioPlayer, self: AudioPlayerInternals) {
  return host.searchableTranscript
    ? html`<input
        type="search"
        aria-label="Search transcript"
        .value=${self.searchQuery}
        @input=${(e: Event) =>
          host.searchTranscript((e.target as HTMLInputElement).value)}
      />`
    : nothing;
}

/** Renders the transcript copy button. */
function renderExport(host: WarAudioPlayer) {
  return host.showTranscriptExport
    ? html`<button
        type="button"
        class="export"
        @click=${() => void host.copyTranscript()}
      >
        Copy
      </button>`
    : nothing;
}

/** Renders the speaker filter select. */
function renderSpeakers(host: WarAudioPlayer, self: AudioPlayerInternals) {
  return host.showSpeakers && self.speakers.length
    ? html`<select
        class="speakers"
        aria-label="Speaker"
        @change=${(e: Event) =>
          host.setSpeakerFilter((e.target as HTMLSelectElement).value)}
      >
        <option value="">All</option>
        ${self.speakers.map((s) => html`<option value=${s}>${s}</option>`)}
      </select>`
    : nothing;
}

/** Renders the text of one cue, with word highlighting when active. */
function renderCueText(
  host: WarAudioPlayer,
  self: AudioPlayerInternals,
  c: AudioPlayerInternals['visibleCues'][number],
) {
  return html`${
    host.showSpeakers && c.speaker ? html`<b>${c.speaker}</b> ` : nothing
  }${
    host.wordHighlight && c.words && host.cues.indexOf(c) === self.cueIndex
      ? c.words.map(
          (w, i) =>
            html`<span class=${i === self.activeWord ? 'word on' : 'word'}
              >${w.text}
            </span>`,
        )
      : self.bdi(c.text)
  }`;
}

/** Renders the list of visible cues. */
function renderCueList(host: WarAudioPlayer, self: AudioPlayerInternals) {
  return html`<ol>
    ${self.visibleCues.map(
      (c) =>
        html`<li
          data-active=${host.cues.indexOf(c) === self.cueIndex}
          data-hit=${self.searchHits.includes(host.cues.indexOf(c))}
        >
          <button type="button" @click=${() => host.seek(c.start)}>
            ${renderCueText(host, self, c)}
          </button>
        </li>`,
    )}
  </ol>`;
}

export function render(host: WarAudioPlayer) {
  const self = internal(host);
  const captions =
    host.showCaptions && self.caption
      ? // prettier-ignore
        html`<div class="captions" part="captions" lang=${host.activeTrackLang || nothing}>${self.caption}</div>`
      : nothing;
  return html`${captions}${
    host.showTranscript
      ? html`<div
          class="transcript"
          part="transcript"
          lang=${host.activeTrackLang || nothing}
          role="region"
          aria-label=${self.lbl('transcript')}
        >
          ${renderSearch(host, self)}${renderExport(host)}${renderSpeakers(host, self)}${renderCueList(host, self)}
        </div>`
      : nothing
  }`;
}
