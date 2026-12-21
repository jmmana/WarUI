import { html, nothing } from 'lit';
import type { TimelineHost } from './timeline-host.js';
import {
  getReferencedText,
  renderCompare,
  renderMain,
  renderMenu,
  renderStats,
  renderToolbar,
} from './timeline-render-parts.js';

/** Executes render for WarTimeline. */
export function render(host: TimelineHost) {
  const t = host.text;
  const items = host.visible();
  if (!items.some((i) => i.id === host.active))
    host.active =
      items.find((i) => i.id === host.value)?.id ?? items[0]?.id ?? '';
  const label = host.label || t.timeline;
  const labelledby = host.getAttribute('aria-labelledby');
  const main = renderMain(host, items);
  return html`<div
      part="base"
      role="group"
      aria-label=${getReferencedText(host, labelledby) || host.getAttribute('aria-label') || label}
      aria-description=${getReferencedText(host, host.getAttribute('aria-describedby')) || host.describe()}
      aria-busy=${host.loading ? 'true' : 'false'}
      @keydown=${host.onKey}
    >
      ${renderToolbar(host)}
      ${host.loading && items.length ? html`<div role="status">${t.loading}</div>` : nothing}
      ${renderStats(host, items)}
      <div class=${host.detailsPanel && host.value ? 'with-panel' : ''}>
        <div>${main}</div>
        ${host.detailsPanel && host.value ? host.details(host.value, 'panel') : nothing}
      </div>
      ${renderCompare(host)}
      ${host.hovered && host.detail === 'tooltip' ? host.details(host.hovered, 'popover') : nothing}
      ${host.opened && host.detail === 'popover' ? host.details(host.opened, 'panel') : nothing}
      ${renderMenu(host)}
      ${host.textAlternative ? html`<p part="summary">${host.describe()}</p>` : nothing}
    </div>
    <div class="sr" role="status" aria-live=${host.announceLevel}>
      ${host.announcement}
    </div>`;
}
