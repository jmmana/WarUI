import type { TemplateResult } from 'lit';
import { html } from 'lit';

/** Renders the svg path. */
export function renderSvgPath(path: string, directional = false): TemplateResult {
  return html`<svg
    part="intent-icon"
    ?data-directional=${directional}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path d=${path}></path>
  </svg>`;
}
