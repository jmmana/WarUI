/**
 * AudioPlayer interactive transcript, captions overlay, speaker filter, search and export.
 * Roadmap IDs: AUDI-A04-F01, AUDI-A04-F02, AUDI-A04-F03, AUDI-A04-F04, AUDI-A04-F05, AUDI-A04-F06.
 */
import { css, html, nothing } from 'lit';
import type { WarAudioPlayer } from '../war-audio-player.js';
import type { AudioPlayerInternals } from './internals.js';
import { setAudioPlayerLabelDefaults } from '../audio-player-feature-labels.js';

setAudioPlayerLabelDefaults(
  {
    searchTranscript: 'Search transcript',
    copy: 'Copy',
    speaker: 'Speaker',
    all: 'All',
  },
  {
    transcript: 'Transcripción',
    searchTranscript: 'Buscar en la transcripción',
    copy: 'Copiar',
    speaker: 'Hablante',
    all: 'Todos',
  },
);

const internal = (host: WarAudioPlayer) =>
  host as unknown as AudioPlayerInternals;


export const styles = css`
  li[data-active='true'] {
    font-weight: 700;
    border-inline-start: 3px solid var(--war-audio-accent);
  }
  .captions {
    text-align: center;
  }
  .transcript {
    max-block-size: 12rem;
    overflow: auto;
  }
  li[data-hit='true'] {
    text-decoration: underline;
  }
  .word.on {
    background: var(--war-audio-accent);
    color: var(--war-audio-bg);
  }
`;

/** Renders the transcript search box. */
function renderSearch(host: WarAudioPlayer, self: ReturnType<typeof internal>) {
  return host.searchableTranscript
              ? html`<input
type="search"
aria-label=${self.lbl('searchTranscript')}
.value=${self.searchQuery}
@input=${(e: Event) =>
                    host.searchTranscript((e.target as HTMLInputElement).value)}
/>`
              : nothing;
}

/** Renders the list of visible cues with speaker and word highlighting. */
function renderCues(host: WarAudioPlayer, self: ReturnType<typeof internal>) {
  const cues = self.visibleCues;
  return html`          <ol>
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
                                  i === self.activeWord ? 'word on' : 'word'
                                }
>${w.text}
</span>`,
                          )
                        : self.bdi(c.text)
                    }
</button>
</li>`,
            )}
</ol>`;
}

/** Renders the captions and the transcript. */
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
${renderSearch(host, self)}
${
            host.showTranscriptExport
              ? html`<button
type="button"
class="export"
@click=${() => void host.copyTranscript()}
>
${self.lbl('copy')}
</button>`
              : nothing
          }
${
            host.showSpeakers && self.speakers.length
              ? html`<select
class="speakers"
aria-label=${self.lbl('speaker')}
@change=${(e: Event) =>
                    host.setSpeakerFilter(
                      (e.target as HTMLSelectElement).value,
                    )}
>
<option value="">${self.lbl('all')}</option>
${self.speakers.map(
                    (s) => html`<option value=${s}>${s}</option>`,
                  )}
</select>`
              : nothing
          }
${renderCues(host, self)}
</div>`
      : nothing
  }`;
}
