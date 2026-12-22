import { html, nothing } from 'lit';
import type { ListBoxHost } from './list-box-host.js';

/** Computes the tooltip content of the entry under the pointer, or an empty string. */
function computeTip(host: ListBoxHost) {
  const active = host.entry(host.tooltipFor);
  const tip =
    active && !host.dismissedTooltip
      ? host.previewTemplate
        ? host.previewTemplate(active.item, {
            selected: host.value.includes(active.value),
            active: true,
          })
        : (active.item.tooltip ?? '')
      : '';
  return tip;
}

/** Renders the tooltip of the entry under the pointer. */
export function renderTip(host: ListBoxHost) {
  const tip = computeTip(host);
  return tip
    ? html`<div class="tip" role="tooltip" part="tooltip">
        <slot name="tooltip">${tip}</slot>
      </div>`
    : nothing;
}
