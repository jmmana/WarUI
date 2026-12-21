import { html } from 'lit';

/** Renders the tutorial video player. */
export function renderTutorial(src: string, label: string) {
  return html`<video
src=${src}
controls
preload="none"
aria-label=${label}
></video>`;
}
