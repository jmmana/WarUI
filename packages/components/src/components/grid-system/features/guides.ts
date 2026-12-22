/** `debug` and `overlay`: the badge and the column guides over the grid. */
import { html, nothing } from 'lit';
import { getGridSystemHost } from '../grid-system-host.js';
import type { WarGridSystem } from '../war-grid-system.js';

/** Renders the debug badge and the column overlay. */
export function render(element: WarGridSystem, columns: number): unknown {
  const host = getGridSystemHost(element);
  const badge = host.debug
    ? html`<span class="badge" part="badge"
        >${host.current} · ${Math.round(host.width)}px · ${columns} cols</span
      >`
    : nothing;
  const overlay = host.overlay
    ? html`<div
        class="overlay"
        part="overlay"
        aria-hidden="true"
        style="grid-template-columns:repeat(${columns},1fr);column-gap:${host.columnGap || host.gap || 'var(--war-grid-system-gap)'}"
      >
        ${Array.from({ length: columns }, () => html`<span></span>`)}
      </div>`
    : nothing;
  return html`${badge}${overlay}`;
}
