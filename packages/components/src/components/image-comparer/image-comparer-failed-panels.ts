/** Plain review buttons and pair picker for when the panels chunk failed to load. */
import { html, nothing } from 'lit';
import type { ImageComparerHost } from './image-comparer-host.js';

/** The approve and reject buttons of the current pair. */
function renderPlainReview(host: ImageComparerHost) {
  const pair = host.pairs[host.index];
  if (!host.review || !pair) return nothing;
  return html`<div class="bar" part="review">
    <button type="button" @click=${() => host.decide('approved')}>
      ${host.text('comparerApprove')}
    </button>
    <button type="button" @click=${() => host.decide('rejected')}>
      ${host.text('comparerReject')}
    </button>
    <span>${pair.name} ${pair.status ?? ''}</span>
  </div>`;
}

/** A native select of the pairs, in place of the thumbnail strip. */
function renderPlainThumbs(host: ImageComparerHost) {
  if (!host.thumbnails) return nothing;
  return html`<select
    part="thumbs"
    aria-label=${host.text('comparerLabel')}
    @change=${(event: Event) =>
      host.go(Number((event.target as HTMLSelectElement).value))}
  >
    ${host.pairs.map(
      (pair, i) =>
        html`<option value=${i} ?selected=${i === host.index}>
          ${pair.name ?? i + 1}
        </option>`,
    )}
  </select>`;
}

/** The parts of the panels feature that the user needs to act. */
export function renderPlainPanels(host: ImageComparerHost) {
  return [renderPlainReview(host), renderPlainThumbs(host)];
}
