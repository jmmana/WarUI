import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/audio-player/features/playlist.js
var n = (e) => e;
function r(r) {
	if (r.playlist.length <= 1) return t;
	let i = n(r);
	return e`<div class="queue" part="queue">
    ${r.searchablePlaylist ? e`<input
            type="search"
            aria-label="Search queue"
            .value=${i.queueFilter}
            @input=${(e) => i.setQueueFilter(e.target.value)}
          />` : t}
    <ol>
      ${i.filteredQueue.map(({ track: n, index: a }) => e`<li
            data-active=${a === r.activeTrackIndex}
            draggable=${r.reorderableQueue ? "true" : "false"}
            tabindex=${r.reorderableQueue ? "0" : "-1"}
            @keydown=${(e) => {
		r.reorderableQueue && e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown") && (e.preventDefault(), i.moveTrack(a, a + (e.key === "ArrowUp" ? -1 : 1)));
	}}
          >
            <button type="button" @click=${() => r.selectTrack(a)}>
              ${i.bdi(n.title ?? n.src)}
            </button>
            ${r.showTrackFavorites ? e`<button
                    type="button"
                    class="fav"
                    aria-pressed=${String(!!n.favorite)}
                    aria-label="Favorite"
                    @click=${() => i.toggleFavorite(a)}
                  >
                    *
                  </button>` : t}
          </li>`)}
    </ol>
  </div>`;
}
export { r as render };
