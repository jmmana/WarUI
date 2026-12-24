import { html } from 'lit';

/** A second drawing over the canvas, for the fills asked to be above the lines. */
export function renderCover(width: number, height: number, content: unknown) {
  return html`<svg
    class="above-layer"
    style="position:absolute;top:0;left:0;pointer-events:none"
    width=${width}
    height=${height}
    viewBox="0 0 ${width} ${height}"
    aria-hidden="true"
  >
    ${content}
  </svg>`;
}
