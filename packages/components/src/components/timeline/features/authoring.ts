import { html, nothing } from 'lit';
import type { WarTimelineItem } from '../timeline-core.js';
import type { TimelineHost } from '../timeline-host.js';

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
  const author = host.author === 'You' ? host.text.you : host.author;
  const comment = { author, text: input.value.trim() };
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

/** The edit form, owner buttons and comments of an event. */
export function render(host: TimelineHost, item: WarTimelineItem) {
  return html`${renderEditForm(host, item)}
  ${renderOwnerActions(host, item)} ${renderComments(host, item)}`;
}
