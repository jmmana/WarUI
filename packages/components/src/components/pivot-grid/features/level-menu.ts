/** PIVO-A04-F04: level expansion context menu. */
import { html, nothing, type TemplateResult } from 'lit';
import type { WarPivotGrid } from '../war-pivot-grid.js';

export function render(host: WarPivotGrid): TemplateResult | typeof nothing {
  const m = host.levelMenu;
  if (!m) return nothing;
  const act = (open: boolean) => {
    if (open) host.expandLevel(m.axis, m.level);
    else host.collapseLevel(m.axis, m.level);
    host.levelMenu = undefined;
  };
  return html`<div class="menu" role="menu" data-menu="level">
    <button
      type="button"
      role="menuitem"
      data-action="expand-level"
      @click=${() => act(true)}
    >
      Expand level
    </button>
    <button
      type="button"
      role="menuitem"
      data-action="collapse-level"
      @click=${() => act(false)}
    >
      Collapse level
    </button>
  </div>`;
}
