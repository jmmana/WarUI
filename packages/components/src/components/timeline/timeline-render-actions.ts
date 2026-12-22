import { html, nothing } from 'lit';
import type { WarTimelineItem } from './timeline-core.js';
import type { TimelineHost } from './timeline-host.js';

/** Custom actions of an event: links for safe urls, buttons otherwise. */
function renderEventActions(host: TimelineHost, item: WarTimelineItem) {
  const list = item.source.actions;
  if (!list?.length) return nothing;
  return html`<div part="actions">
    ${list.map((action) =>
      action.href && /^(https?:|mailto:|#|\/)/.test(action.href)
        ? html`<a href=${action.href} rel="noopener">${action.label}</a>`
        : html`<button
            type="button"
            @click=${() => host.record('action', { id: item.id, action: action.id })}
          >
            ${action.label}
          </button>`,
    )}
  </div>`;
}

/** Renders the actions, edit form and comments of an event. */
export function renderActions(host: TimelineHost, item: WarTimelineItem) {
  return html`${renderEventActions(host, item)} ${host.renderFeature('authoring', item)}`;
}
