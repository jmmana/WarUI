/**
 * AudioPlayer interactive transcript, captions overlay, speaker filter, search and export.
 * Roadmap IDs: AUDI-A04-F01, AUDI-A04-F02, AUDI-A04-F03, AUDI-A04-F04, AUDI-A04-F05, AUDI-A04-F06.
 */
import { html, nothing } from 'lit';
import type { WarAudioPlayer } from '../war-audio-player.js';
import type { AudioPlayerInternals } from './internals.js';

const internal = (host: WarAudioPlayer) =>
  host as unknown as AudioPlayerInternals;

export function render(host: WarAudioPlayer) {
  const self = internal(host);
  const cues = self.getVisibleCues;
  const captions =
    host.showCaptions && self.getCaption
      ? // prettier-ignore
        html`<div class="captions" part="captions" lang=${host.activeTrackLang || nothing}>${self.getCaption}</div>`
      : nothing;
  return html`${captions}${
    host.showTranscript
      ? html`<div
          class="transcript"
          part="transcript"
          lang=${host.activeTrackLang || nothing}
          role="region"
          aria-label=${self.getLbl('transcript')}
        >
          ${
            host.searchableTranscript
              ? html`<input
                  type="search"
                  aria-label="Search transcript"
                  .value=${self.searchQuery}
                  @input=${(e: Event) =>
                    host.searchTranscript((e.target as HTMLInputElement).value)}
                />`
              : nothing
          }
          ${
            host.showTranscriptExport
              ? html`<button
                  type="button"
                  class="export"
                  @click=${() => void host.copyTranscript()}
                >
                  Copy
                </button>`
              : nothing
          }
          ${
            host.showSpeakers && self.getSpeakers.length
              ? html`<select
                  class="speakers"
                  aria-label="Speaker"
                  @change=${(e: Event) =>
                    host.setSpeakerFilter(
                      (e.target as HTMLSelectElement).value,
                    )}
                >
                  <option value="">All</option>
                  ${self.getSpeakers.map(
                    (s) => html`<option value=${s}>${s}</option>`,
                  )}
                </select>`
              : nothing
          }
          <ol>
            ${cues.map(
              (c) =>
                html`<li
                  data-active=${host.cues.indexOf(c) === self.cueIndex}
                  data-hit=${self.searchHits.includes(host.cues.indexOf(c))}
                >
                  <button type="button" @click=${() => host.seek(c.start)}>
                    ${
                      host.showSpeakers && c.speaker
                        ? html`<b>${c.speaker}</b> `
                        : nothing
                    }${
                      host.wordHighlight &&
                      c.words &&
                      host.cues.indexOf(c) === self.cueIndex
                        ? c.words.map(
                            (w, i) =>
                              html`<span
                                class=${
                                  i === self.getActiveWord ? 'word on' : 'word'
                                }
                                >${w.text}
                              </span>`,
                          )
                        : self.getBdi(c.text)
                    }
                  </button>
                </li>`,
            )}
          </ol>
        </div>`
      : nothing
  }`;
}
