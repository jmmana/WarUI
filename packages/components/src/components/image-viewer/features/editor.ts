/**
 * ImageViewer non-destructive crop & straighten editor form.
 * Roadmap IDs: IMAG2-A06-F04.
 */
import { html, nothing } from 'lit';
import type { WarImageViewer } from '../war-image-viewer.js';
import type { ImageViewerInternals } from './internals.js';

const internal = (host: WarImageViewer) =>
  host as unknown as ImageViewerInternals;

/** The preview of the edited image, once one was saved. */
function renderEdited(
  self: ImageViewerInternals,
  item: { alt?: string },
) {
  return self.edited
    ? html`<img
        part="edited"
        src=${self.edited.url}
        alt="Edited ${item.alt ?? ''} ${self.edited.width} by ${self.edited.height}"
      />`
    : nothing;
}

export function render(host: WarImageViewer) {
  if (!host.editor || host.permissions?.edit === false) return nothing;
  const self = internal(host);
  const item = self.current;
  if (!item) return nothing;
  return html`<form
    part="editor"
    aria-label="Edit image"
    @submit=${(e: Event) => {
      e.preventDefault();
      void self.editImage();
    }}
  >
    <label
      >Ratio
      <select
        @change=${(e: Event) =>
          (host.cropRatio = (e.target as HTMLSelectElement).value)}
      >
        ${['1', '4/3', '16/9', '3/4'].map(
          (r) =>
            html`<option value=${r} ?selected=${r === host.cropRatio}>
              ${r}
            </option>`,
        )}
      </select></label
    >
    <label
      >Straighten
      <input
        type="range"
        min="-15"
        max="15"
        step="0.5"
        .value=${String(host.straighten)}
        @input=${(e: Event) =>
          (host.straighten = Number((e.target as HTMLInputElement).value))}
      />
    </label>
    <button type="submit">Save as new image</button>
    ${renderEdited(self, item)}
  </form>`;
}
