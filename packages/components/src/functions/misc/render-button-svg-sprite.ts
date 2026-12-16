import type { TemplateResult } from 'lit';
import { html } from 'lit';

/** Renders the button svg sprite. */
export function renderButtonSvgSprite(href: string): TemplateResult {
  return html`<svg part="icon" aria-hidden="true" focusable="false">
    <use href=${href}></use>
  </svg>`;
}
