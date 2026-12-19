import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { Row } from './toast-center-types.js';
import type { ToastCenterHost } from './toast-center-host.js';
import type { WarToastCenter } from './war-toast-center.js';

/** Executes renderRow for WarToastCenter. */
export function renderRow(host: ToastCenterHost, row: Row) {
  if (row.kind === 'group')
    return html`<li part="group" role="presentation">${row.label}</li>`;
  const entry = row.entry!;
  return html`<li
    part="entry"
    tabindex="0"
    role="listitem"
    data-id=${entry.id}
    data-type=${entry.type}
    ?data-unread=${!entry.read}
    @keydown=${(event: KeyboardEvent) => host.onKey(event, entry)}
  >
    ${
      host.renderEntry
        ? host.renderEntry(entry)
        : html`<span class="text"
            >${entry.message}${
              entry.description
                ? html`<small> ${entry.description}</small>`
                : nothing
            }</span
          >`
    }
    <button
      type="button"
      data-action=${entry.read ? 'unread' : 'read'}
      @click=${() => host.toggleRead(entry)}
    >
      ${host.text(entry.read ? 'toastCenterMarkUnread' : 'toastCenterMarkRead')}
    </button>
    <button
      type="button"
      data-action="remove"
      @click=${() => host.bound?.removeEntry(entry.id)}
    >
      ${host.text('toastCenterRemove')}
    </button>
  </li>`;
}

/** Renders the toast center header with filter select and action buttons. */
function renderCenterHeader(host: ToastCenterHost, types: string[], unread: number, rowCount: number) {
  return html`<header>
    <strong>${host.text('toastCenterTitle')}</strong>
    <label>
      <span class="visually-hidden">${host.text('toastCenterFilter')}</span>
      <select @change=${(event: Event) => host.onFilter(event)}>
        <option value="all" ?selected=${host.filter === 'all'}>${host.text('toastCenterFilterAll')}</option>
        ${types.map((type) => html`<option value=${type} ?selected=${host.filter === type}>${type}</option>`)}
      </select>
    </label>
    <button type="button" data-action="mark-all" ?disabled=${unread === 0} @click=${() => host.bound?.markAllRead()}>${host.text('toastCenterMarkAllRead')}</button>
    <button type="button" data-action="clear" ?disabled=${rowCount === 0} @click=${() => host.clear()}>${host.confirming ? host.text('toastCenterClearConfirm') : (host.clearLabel ?? host.text('toastCenterClear'))}</button>
  </header>`;
}

/** Executes render for WarToastCenter. */
export function render(host: ToastCenterHost) {
  const rows = host.rows();
  const virtual = host.virtual(rows.length);
  const [from, to] = virtual ? host.window(rows.length) : [0, rows.length];
  const types = [...new Set(host.entries.map((e) => e.type))];
  const unread = host.entries.filter((e) => !e.read).length;
  const panel = html`<div
    part="panel"
    role="region"
    aria-label=${host.text('toastCenterTitle')}
  >
    ${renderCenterHeader(host, types, unread, rows.length)}
    ${
      rows.length === 0
        ? html`<p part="empty">
            ${host.emptyText ?? host.text('toastCenterEmpty')}
          </p>`
        : html`<ul
            @scroll=${(event: Event) => {
              if (virtual)
                host.scrollTop = (event.target as HTMLElement).scrollTop;
            }}
          >
            ${virtual ? html`<li class="spacer-top" aria-hidden="true"></li>` : nothing}
            ${repeat(
              rows.slice(from, to),
              (row) => row.key,
              (row) => host.renderRow(row),
            )}
            ${virtual ? html`<li class="spacer-bottom" aria-hidden="true"></li>` : nothing}
          </ul>`
    }
  </div>`;
  if (host.placement === 'inline') return panel;
  return html`<button
      part="trigger"
      type="button"
      aria-expanded=${host.open ? 'true' : 'false'}
      aria-label=${`${host.text('toastCenterOpen')}${unread ? `, ${host.text('toastCenterUnread', { count: unread })}` : ''}`}
      @click=${() => host.toggle()}
    >
      <slot name="trigger">${host.text('toastCenterTitle')}</slot>
      ${unread ? html`<war-toast-badge toaster-id=${host.toasterId}></war-toast-badge>` : nothing}
    </button>
    ${panel}`;
}
