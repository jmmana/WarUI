/**
 * Looks that are off by default.
 */
import { css, html, nothing } from 'lit';
import type { AudioPlayerHost } from '../audio-player-host.js';

export const styles = css`
  .title.marquee {
    animation: marquee 12s linear infinite;
  }
  @keyframes marquee {
    to {
      transform: translateX(-30%);
    }
  }
  .art[data-shape='circle'] {
    border-radius: 50%;
  }
  .art.spin {
    animation: spin 8s linear infinite;
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  :host([data-reduced]) .spin,
  :host([data-reduced]) .marquee {
    animation: none;
  }
  .ambient {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    object-fit: cover;
    filter: blur(24px);
    opacity: var(--war-audio-ambient-opacity);
    z-index: 0;
  }
  :host([thumb-shape='pill']) .thumb {
    border-radius: 999px;
    inline-size: 1.25rem;
  }
  :host([thumb-shape='bar']) .thumb {
    border-radius: 1px;
    inline-size: 0.25rem;
    block-size: 1.25rem;
  }
  :host([thumb-shape='none']) .thumb,
  :host([show-thumb-on-hover]) .thumb {
    opacity: 0;
  }
  :host([show-thumb-on-hover]) .track:hover .thumb {
    opacity: 1;
  }
  .v-compact .meta,
  .v-minimal .meta,
  .v-minimal .art {
    display: none;
  }
  .v-card {
    justify-items: center;
    text-align: center;
  }
  :host([variant='floating']) {
    position: fixed;
    inset-inline: 0.5rem;
    inset-block-end: 0.5rem;
    z-index: 10;
  }
  :host([voice-note]) .root {
    border-radius: 1rem 1rem 1rem 0.25rem;
  }
  :host([mirror-timeline]) .timeline {
    direction: inherit;
  }
  @media print {
    :host([print-mode='hide']) {
      display: none;
    }
  }
`;

/** Renders the blurred artwork behind the player. */
export function render(host: AudioPlayerHost) {
  return host.ambientBackdrop && host.artwork
    ? html`<img class="ambient" part="ambient" src=${host.artwork} alt="" aria-hidden="true" />`
    : nothing;
}
