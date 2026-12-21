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

/** Form that renames the event being edited. */
function renderEditForm(host: TimelineHost, item: WarTimelineItem) {
  if (host.editing !== item.id) return nothing;
  return html`<form
    part="actions"
    @submit=${(event: Event) => {
      event.preventDefault();
      const input = (event.target as HTMLFormElement).querySelector('input')!;
      host.updateEvent(item.id, { [host.titleField]: input.value });
      host.editing = '';
    }}
  >
    <input
      aria-label=${host.text.title}
      .value=${item.title}
      @keydown=${(ev: KeyboardEvent) => ev.key === 'Escape' && (host.editing = '')}
    />
    <button type="submit">${host.text.edit}</button>
  </form>`;
}

/** Edit and delete buttons of the selected event. */
function renderOwnerActions(host: TimelineHost, item: WarTimelineItem) {
  if (
    !(host.editable || host.deletable) ||
    host.value !== item.id ||
    host.scaled
  )
    return nothing;
  return html`<div part="actions">
    ${host.editable ? html`<button type="button" @click=${() => (host.editing = item.id)}>${host.text.edit}</button>` : nothing}
    ${host.deletable ? html`<button type="button" @click=${() => host.removeEvent(item.id)}>${host.text.remove}</button>` : nothing}
  </div>`;
}

/** Stores the comment typed in a form and clears the field. */
function handleCommentSubmit(
  host: TimelineHost,
  item: WarTimelineItem,
  event: Event,
): void {
  event.preventDefault();
  const input = (event.target as HTMLFormElement).querySelector('input')!;
  if (!input.value.trim()) return;
  const comment = { author: host.author, text: input.value.trim() };
  host.updateEvent(item.id, {
    comments: [...(item.source.comments ?? []), comment],
  });
  host.record('comment', { id: item.id, comment });
  input.value = '';
}

/** Comment list and form of the selected event. */
function renderComments(host: TimelineHost, item: WarTimelineItem) {
  if (!host.commentable || host.value !== item.id) return nothing;
  return html`<div part="comments">
    ${(item.source.comments ?? []).map((c) => html`<div><strong>${c.author}</strong> ${c.text}</div>`)}
    <form
      part="actions"
      @submit=${(event: Event) => handleCommentSubmit(host, item, event)}
    >
      <input aria-label=${host.text.comment} />
      <button type="submit">${host.text.addComment}</button>
    </form>
  </div>`;
}

/** Renders the actions, edit form and comments of an event. */
export function renderActions(host: TimelineHost, item: WarTimelineItem) {
  return html`${renderEventActions(host, item)} ${renderEditForm(host, item)}
  ${renderOwnerActions(host, item)} ${renderComments(host, item)}`;
}
