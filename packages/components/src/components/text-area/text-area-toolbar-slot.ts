import { html, type TemplateResult } from 'lit';
import { handleSlotChange, handleSlotHasLightChild } from './text-area-accessibility.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Check whether the toolbar slot has content for this position. @exception default-path */
export function hasToolbarSlotContent(host: WarTextAreaHost, position: 'header' | 'footer'): boolean {
  return position === 'header'
    ? host.hasHeaderSlot || handleSlotHasLightChild(host, 'header')
    : host.hasFooterSlot || handleSlotHasLightChild(host, 'footer');
}

/** Render the header or footer slot of the toolbar. @exception default-path */
export function renderToolbarSlot(host: WarTextAreaHost, position: 'header' | 'footer'): TemplateResult<1> {
  return position === 'header'
      ? html`<slot
            name="header"
            @slotchange=${(e: Event) => handleSlotChange(host, 'header', e)}
          ></slot>`
      : html`<slot
            name="footer"
            @slotchange=${(e: Event) => handleSlotChange(host, 'footer', e)}
          ></slot>`;
}
