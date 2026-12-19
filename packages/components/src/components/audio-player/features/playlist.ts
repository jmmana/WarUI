/**
 * AudioPlayer playlist queue with search, keyboard reordering and favorites.
 * Roadmap IDs: AUDI-A05-F01, AUDI-A05-F02, AUDI-A05-F03, AUDI-A05-F04.
 */
import { html, nothing } from 'lit';
import type { WarAudioPlayer } from '../war-audio-player.js';
import type { AudioPlayerInternals } from './internals.js';

const internal = (host: WarAudioPlayer) =>
  host as unknown as AudioPlayerInternals;

export function render(host: WarAudioPlayer) {
  if (host.playlist.length <= 1) return nothing;
  const self = internal(host);
  return html`<div class="queue" part="queue">
    ${
      host.searchablePlaylist
        ? html`<input
            type="search"
            aria-label="Search queue"
            .value=${self.queueFilter}
            @input=${(e: Event) =>
              self.setQueueFilter((e.target as HTMLInputElement).value)}
          />`
        : nothing
    }
    <ol>
      ${self.getFilteredQueue.map(
        ({ track, index }) =>
          html`<li
            data-active=${index === host.activeTrackIndex}
            draggable=${host.reorderableQueue ? 'true' : 'false'}
            tabindex=${host.reorderableQueue ? '0' : '-1'}
            @keydown=${(e: KeyboardEvent) => {
              if (
                host.reorderableQueue &&
                e.altKey &&
                (e.key === 'ArrowUp' || e.key === 'ArrowDown')
              ) {
                e.preventDefault();
                self.updateTrack(index, index + (e.key === 'ArrowUp' ? -1 : 1));
              }
            }}
          >
            <button type="button" @click=${() => host.selectTrack(index)}>
              ${self.getBdi(track.title ?? track.src)}
            </button>
            ${
              host.showTrackFavorites
                ? html`<button
                    type="button"
                    class="fav"
                    aria-pressed=${String(!!track.favorite)}
                    aria-label="Favorite"
                    @click=${() => self.toggleFavorite(index)}
                  >
                    *
                  </button>`
                : nothing
            }
          </li>`,
      )}
    </ol>
  </div>`;
}
