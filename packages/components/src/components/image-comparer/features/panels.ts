/**
 * ImageComparer auxiliary panels: side-by-side EXIF metadata, diagnostics,
 * review approve/reject bar, and pair thumbnail strip.
 * Roadmap IDs: IMAGE-A03-F02, IMAGE-A03-F05, IMAGE-A06-F05, IMAGE-A11-F12.
 */
import { html, nothing } from 'lit';
import { pickMetadata, type WarImageMetadata } from '../image-tools.js';
import type { WarImageComparer } from '../war-image-comparer.js';
import type { ImageComparerInternals } from './internals.js';

const internal = (host: WarImageComparer) =>
  host as unknown as ImageComparerInternals;

/** The approve and reject bar of the current pair. */
function renderReview(host: WarImageComparer) {
  const self = internal(host);
  const pair = host.pairs[host.index];
  if (!host.review || !pair) return nothing;
  return html`<div class="bar" part="review">
    <button type="button" @click=${() => self.decide('approved')}>
      ${self.text('comparerApprove')}
    </button>
    <button type="button" @click=${() => self.decide('rejected')}>
      ${self.text('comparerReject')}
    </button>
    <span>${pair.name} ${pair.status ?? ''}</span>
  </div>`;
}

/** The strip of pair thumbnails. */
function renderThumbs(host: WarImageComparer) {
  const self = internal(host);
  if (!host.thumbnails) return nothing;
  return html`<div class="thumbs" part="thumbs">
    ${host.pairs.map(
      (entry, i) =>
        html`<button
          type="button"
          aria-current=${i === host.index}
          aria-label=${entry.name ?? String(i + 1)}
          @click=${() => self.go(i)}
        >
          <img src=${entry.after} alt="" loading="lazy" />
        </button>`,
    )}
  </div>`;
}

/** The side-by-side metadata lists of both images. */
function renderMetadata(host: WarImageComparer) {
  const self = internal(host);
  const meta = self.metadata;
  if (!host.showMetadata || !meta) return nothing;
  const row = (m: WarImageMetadata) =>
    pickMetadata(m, [], false).map(
      ([k, v]) =>
        html`<dt>${k}</dt>
          <dd>${v}</dd>`,
    );
  return html`<div part="metadata">
    ${(['before', 'after'] as const).map(
      (side) => html`<dl aria-label=${self.name(side)}>${row(meta[side])}</dl>`,
    )}
  </div>`;
}

/** The local-only diagnostics panel. */
function renderDiagnostics(host: WarImageComparer) {
  const self = internal(host);
  if (!host.diagnosticsPanel) return nothing;
  return html`<details part="diagnostics">
    <summary>Diagnostics (local only)</summary>
    <pre>${JSON.stringify(self.diagnostics(), null, 1)}</pre>
  </details>`;
}

export function render(host: WarImageComparer, slot?: string) {
  if (slot === 'review') return renderReview(host);
  if (slot === 'thumbs') return renderThumbs(host);
  return html`${renderMetadata(host)} ${renderDiagnostics(host)}`;
}
