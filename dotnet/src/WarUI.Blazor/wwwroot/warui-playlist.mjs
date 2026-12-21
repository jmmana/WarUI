import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/audio-player/features/playlist.js
var n = (e) => e;
function r(n, r, { track: i, index: a }) {
	return e`<li
data-active=${a === n.activeTrackIndex}
draggable=${n.reorderableQueue ? "true" : "false"}
tabindex=${n.reorderableQueue ? "0" : "-1"}
@keydown=${(e) => {
		n.reorderableQueue && e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown") && (e.preventDefault(), r.moveTrack(a, a + (e.key === "ArrowUp" ? -1 : 1)));
	}}
>
<button type="button" @click=${() => n.selectTrack(a)}>
${r.bdi(i.title ?? i.src)}
</button>
${n.showTrackFavorites ? e`<button
type="button"
class="fav"
aria-pressed=${String(!!i.favorite)}
aria-label="Favorite"
@click=${() => r.toggleFavorite(a)}
>
*
</button>` : t}
</li>`;
}
function i(i) {
	if (i.playlist.length <= 1) return t;
	let a = n(i);
	return e`<div class="queue" part="queue">
${i.searchablePlaylist ? e`<input
type="search"
aria-label="Search queue"
.value=${a.queueFilter}
@input=${(e) => a.setQueueFilter(e.target.value)}
/>` : t}
<ol>
${a.filteredQueue.map((e) => r(i, a, e))}
</ol>
</div>`;
}
export { i as render };
