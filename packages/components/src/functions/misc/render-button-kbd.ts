import type { WarButtonShortcut } from '../../components/button/button-content.js';
import type { TemplateResult } from 'lit';
import { html, nothing } from 'lit';

/** Renders the button kbd. */
export function renderButtonKbd(
  shortcut: WarButtonShortcut | undefined,
): TemplateResult | typeof nothing {
  return shortcut
    ? html`<span part="shortcut" aria-hidden="true"
        >${shortcut.keys.map((key) => html`<kbd>${key}</kbd>`)}</span
      >`
    : nothing;
}
