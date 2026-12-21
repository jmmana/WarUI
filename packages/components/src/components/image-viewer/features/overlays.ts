/**
 * ImageViewer overlays and navigation views: minimap, thumbnail strip,
 * contact-sheet grid, annotation pins, and stage context menu.
 * Roadmap IDs: IMAG2-A02-F06, IMAG2-A03-F02, IMAG2-A03-F03, IMAG2-A04-F03, IMAG2-A05-F03.
 */
import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type {
  WarImageViewer,
  WarImageViewerItem,
} from '../war-image-viewer.js';
import type { ImageViewerInternals } from './internals.js';
import type { ImageViewerHost } from '../image-viewer-host.js';
import { renderButton } from './stage.js';

const internal = (host: WarImageViewer) =>
  host as unknown as ImageViewerInternals;

function renderThumb(
  host: WarImageViewer,
  item: WarImageViewerItem,
  i: number,
) {
  return html`<button
    type="button"
    aria-current=${i === host.index}
    aria-label=${item.alt ?? String(i + 1)}
    @click=${() => {
      host.grid = false;
      host.go(i);
    }}
  >
    <img src=${item.thumb ?? item.src} alt="" loading="lazy" />
  </button>`;
}

/** The pin buttons of the regions and notes of an image. */
function renderNotes(host: WarImageViewer, item: WarImageViewerItem) {
  const self = internal(host);
  const notes = [...(item.regions ?? []), ...(host.notes[item.src] ?? [])];
  if (!notes.length) return nothing;
  return notes.map(
    (note, i) =>
      html`<button
        type="button"
        class="note"
        part="note"
        title=${note.text}
        aria-label=${self.text('viewerPin', { index: i + 1, text: note.text })}
        style=${styleMap({
          insetInlineStart: `${note.x * 100}%`,
          insetBlockStart: `${note.y * 100}%`,
          inlineSize: `${(note.width ?? 0) * 100}%`,
          blockSize: `${(note.height ?? 0) * 100}%`,
        })}
        @pointerdown=${(e: Event) => e.stopPropagation()}
        @click=${() => self.speak(note.text, 'minimal')}
      ></button>`,
  );
}

/** The minimap shown while zoomed in. */
function renderMinimap(host: WarImageViewer, src: string) {
  const self = internal(host);
  const v = self.view;
  return host.minimap && host.zoom > 1 && src
    ? html`<div class="map" part="minimap" aria-label=${self.text('viewerMap')}>
        <img src=${src} alt="" />
        <span
          style=${styleMap({
            width: `${100 / host.zoom}%`,
            height: `${100 / host.zoom}%`,
            left: `${50 - 50 / host.zoom - (v.x / host.zoom / (self.hostWidth || 600)) * 100}%`,
            top: `${50 - 50 / host.zoom - (v.y / host.zoom / 288) * 100}%`,
          })}
        ></span>
      </div>`
    : nothing;
}

/** The context menu opened at the pointer. */
function renderContextMenu(host: WarImageViewer) {
  const self = internal(host);
  return self.menu
    ? html`<div
        class="menu"
        part="menu"
        style=${styleMap({
          left: `${self.menu.x}px`,
          top: `${self.menu.y}px`,
        })}
        @pointerdown=${(e: Event) => e.stopPropagation()}
        @click=${() => self.setMenu(null)}
      >
        ${['rotate', 'flip', 'download', 'share'].map((n) =>
          renderButton(host as unknown as ImageViewerHost, n),
        )}
      </div>`
    : nothing;
}

export function render(host: WarImageViewer, slot?: string) {
  const self = internal(host);
  const list = self.shown;
  const item = self.current;
  if (slot === 'grid') {
    if (!host.grid) return nothing;
    return html`<div class="sheet" part="grid">
      ${list.map((entry, i) => renderThumb(host, entry, i))}
    </div>`;
  }
  if (slot === 'thumbs') {
    if (!host.thumbnails) return nothing;
    return html`<div class="thumbs" part="thumbs">
      ${list.map((entry, i) => renderThumb(host, entry, i))}
    </div>`;
  }
  if (!item) return nothing;
  if (slot === 'notes') return renderNotes(host, item);
  if (slot === 'stage')
    return html`${renderMinimap(host, item.src)}${renderContextMenu(host)}`;
  return nothing;
}
