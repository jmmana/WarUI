/**
 * AudioPlayer playlist queue with search, keyboard reordering and favorites.
 * Roadmap IDs: AUDI-A05-F01, AUDI-A05-F02, AUDI-A05-F03, AUDI-A05-F04.
 */
import { css, html, nothing } from 'lit';
import type { WarAudioPlayer } from '../war-audio-player.js';
import type { AudioPlayerInternals } from './internals.js';
import type { AudioPlayerHost } from '../audio-player-host.js';
import { setAudioPlayerLabelDefaults } from '../audio-player-feature-labels.js';

setAudioPlayerLabelDefaults(
  { shuffle: 'Shuffle', favorite: 'Favorite', searchQueue: 'Search queue' },
  {
    shuffle: 'Aleatorio',
    favorite: 'Favorito',
    searchQueue: 'Buscar en la cola',
    next: 'Pista siguiente',
    previous: 'Pista anterior',
  },
);

const internal = (host: WarAudioPlayer) =>
  host as unknown as AudioPlayerInternals;


export const styles = css`
  li[data-active='true'] {
    font-weight: 700;
    border-inline-start: 3px solid var(--war-audio-accent);
  }
  .queue {
    max-block-size: 12rem;
    overflow: auto;
  }
`;

/** Renders one queue entry with its select, reorder and favorite controls. */
function renderQueueItem(
  host: WarAudioPlayer,
  self: ReturnType<typeof internal>,
  { track, index }: ReturnType<typeof internal>['filteredQueue'][number],
) {
  return html`<li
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
                self.moveTrack(index, index + (e.key === 'ArrowUp' ? -1 : 1));
              }
            }}
>
<button type="button" @click=${() => host.selectTrack(index)}>
${self.bdi(track.title ?? track.src)}
</button>
${
              host.showTrackFavorites
                ? html`<button
type="button"
class="fav"
aria-pressed=${String(!!track.favorite)}
aria-label=${(host as unknown as AudioPlayerHost).lbl('favorite')}
@click=${() => self.toggleFavorite(index)}
>
*
</button>`
                : nothing
            }
</li>`;
}

/** Renders the previous button, or the next and shuffle buttons. */
function renderButtons(host: WarAudioPlayer, part: 'prev' | 'next') {
  const self = host as unknown as AudioPlayerHost;
  if (part === 'prev')
    return self.btn('prev-button', self.lbl('previous'), () => host.previousTrack(), '|<');
  return html`${self.btn('next-button', self.lbl('next'), () => host.nextTrack(), '>|')}
${self.btn('shuffle-button', self.lbl('shuffle'), () => host.toggleShuffle(), 'S', host.shuffle)}`;
}

/** Renders the playlist queue, or its buttons in the control row. */
export function render(host: WarAudioPlayer, part?: 'prev' | 'next') {
  if (host.playlist.length <= 1) return nothing;
  if (part) return renderButtons(host, part);
  const self = internal(host);
  return html`<div class="queue" part="queue">
${
      host.searchablePlaylist
        ? html`<input
type="search"
aria-label=${self.lbl('searchQueue')}
.value=${self.queueFilter}
@input=${(e: Event) =>
              self.setQueueFilter((e.target as HTMLInputElement).value)}
/>`
        : nothing
    }
<ol>
${self.filteredQueue.map((entry) => renderQueueItem(host, self, entry))}
</ol>
</div>`;
}
