import { html } from 'lit';

export function renderTutorial(src: string, label: string) {
  return html`<video
    src=${src}
    controls
    preload="none"
    aria-label=${label}
  ></video>`;
}
