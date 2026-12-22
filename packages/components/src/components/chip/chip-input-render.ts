import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';
import { type ChipInputItem } from './chip-input-model.js';
import {
  openChipInputEdit,
  closeChipInputEdit,
  updateChipInputOrder,
  applyChipInputClear,
} from './chip-input-items.js';
import {
  closeChipInputSuggestions,
  applyChipInputSuggestion,
} from './chip-input-suggestions.js';
import { getChipInputText, getChipInputItemError } from './chip-input-text.js';
import type { WarChipInputHost } from './chip-input-host.js';

/** Render the input shown while a chip is edited. */
function renderChipInputEditRow(host: WarChipInputHost, item: ChipInputItem) {
  return html`<li part="item">
    <input
      part="edit"
      type="text"
      .value=${item.text}
      aria-label=${`${getChipInputText(host, 'editLabel')} ${item.text}`}
      @keydown=${host.handleEditKeydown}
      @blur=${(event: Event) =>
        closeChipInputEdit(host, true, event.target as HTMLInputElement)}
    />
  </li>`;
}

/** Start dragging a chip row when reordering is allowed. */
function handleChipInputDragStart(
  host: WarChipInputHost,
  item: ChipInputItem,
  draggable: boolean,
  event: DragEvent,
): void {
  if (!draggable) return;
  host.dragId = item.id;
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', item.text);
  }
  host.requestUpdate();
}

/** Drop the dragged chip row at a new index. */
function handleChipInputDrop(
  host: WarChipInputHost,
  index: number,
  event: DragEvent,
): void {
  if (host.dragId === undefined) return;
  event.preventDefault();
  const id = host.dragId;
  host.dragId = undefined;
  updateChipInputOrder(host, id, index);
}

/** Render chip input item. */
export function renderChipInputItem(
  host: WarChipInputHost,
  item: ChipInputItem,
  index: number,
) {
  if (host.editingId === item.id) return renderChipInputEditRow(host, item);
  const draggable = host.reorderable && !host.locked;
  return html`<li
    part="item"
    draggable=${draggable ? 'true' : 'false'}
    ?data-dragging=${host.dragId === item.id}
    @dragstart=${(event: DragEvent) => handleChipInputDragStart(host, item, draggable, event)}
    @dragover=${(event: DragEvent) => {
      if (host.dragId !== undefined) event.preventDefault();
    }}
    @drop=${(event: DragEvent) => handleChipInputDrop(host, index, event)}
    @dragend=${() => {
      host.dragId = undefined;
      host.requestUpdate();
    }}
  >
    <war-chip
      part="chip"
      variant="input"
      data-id=${item.id}
      label=${item.text}
      value=${item.text}
      remove-label=${getChipInputText(host, 'remove')}
      ?clickable=${host.editable || host.reorderable}
      ?disabled=${host.disabled}
      ?readonly=${host.readonly}
      .error=${getChipInputItemError(host, item, index)}
      @war-remove=${host.handleChipRemove}
      @war-click=${host.handleChipClick}
      @dblclick=${() => openChipInputEdit(host, item.id)}
      @keydown=${host.handleChipKeydown}
    ></war-chip>
  </li>`;
}

/** Render chip input popup. */
export function renderChipInputPopup(host: WarChipInputHost) {
  if (!host.listOpen) return nothing;
  return html`<div part="popup">
    ${
      host.options.length
        ? html`<ul
            role="listbox"
            id="${host.uid}-list"
            aria-label=${host.label || host.placeholder}
          >
            ${host.options.map(
              (option, index) =>
                html`<li
                  part="option"
                  role="option"
                  id="${host.uid}-opt-${index}"
                  aria-selected=${index === host.activeIndex ? 'true' : 'false'}
                  @mousedown=${(event: Event) => event.preventDefault()}
                  @click=${() => applyChipInputSuggestion(host, option)}
                >
                  ${option}
                </li>`,
            )}
          </ul>`
        : html`<div part="empty">
            ${host.busy ? getChipInputText(host, 'loading') : getChipInputText(host, 'noMatches')}
          </div>`
    }
  </div>`;
}

/** Render the visible label of the field. */
function renderChipInputLabel(host: WarChipInputHost) {
  return host.label
    ? html`<label part="label" id="${host.uid}-label" for="${host.uid}-input"
        >${host.label}</label
      >`
    : nothing;
}

/** Render the text input with its combobox state. */
function renderChipInputTextField(host: WarChipInputHost, describedBy: string) {
  const combo = host.suggestions !== undefined;
  const expanded = host.listOpen && host.options.length > 0;
  return html`
    <input
      part="input"
      id="${host.uid}-input"
      type="text"
      autocomplete="off"
      role=${ifDefined(combo ? 'combobox' : undefined)}
      aria-autocomplete=${ifDefined(combo ? 'list' : undefined)}
      aria-expanded=${ifDefined(combo ? String(expanded) : undefined)}
      aria-controls=${ifDefined(expanded ? `${host.uid}-list` : undefined)}
      aria-activedescendant=${ifDefined(
        expanded && host.activeIndex >= 0
          ? `${host.uid}-opt-${host.activeIndex}`
          : undefined,
      )}
      aria-busy=${ifDefined(host.busy ? 'true' : undefined)}
      aria-label=${ifDefined(host.label ? undefined : host.placeholder || undefined)}
      aria-describedby=${describedBy}
      placeholder=${host.placeholder}
      .value=${host.draft}
      ?disabled=${host.disabled}
      ?readonly=${host.readonly}
      @input=${host.handleInput}
      @keydown=${host.handleKeydown}
      @paste=${host.handlePaste}
      @compositionstart=${() => {
        host.composing = true;
      }}
      @compositionend=${(event: Event) => {
        host.composing = false;
        host.handleInput(event);
      }}
      @blur=${() => closeChipInputSuggestions(host)}
    />
  `;
}

/** Render the item counter and the clear-all button. */
function renderChipInputCounter(host: WarChipInputHost) {
  const limit = host.limit;
  const count = host.items.length;
  return html`
    ${
      limit
        ? html`<span
            part="counter"
            id="${host.uid}-counter"
            ?data-full=${count >= limit}
            >${count}/${limit}</span
          >`
        : nothing
    }
    ${
      host.clearable && count > 0 && !host.locked
        ? html`<button
            part="clear"
            type="button"
            @click=${() => {
              applyChipInputClear(host);
            }}
          >
            ${getChipInputText(host, 'clearAll')} (${count})
          </button>`
        : nothing
    }
  `;
}

/** Render the chip input field with its chips, popup and live regions. */
export function renderChipInput(host: WarChipInputHost) {
  const limit = host.limit;
  const describedBy = [
    limit ? `${host.uid}-counter` : '',
    `${host.uid}-message`,
  ]
    .filter(Boolean)
    .join(' ');
  return html`<div part="base">
    ${renderChipInputLabel(host)}
    <div
      part="field"
      role="group"
      aria-labelledby=${ifDefined(host.label ? `${host.uid}-label` : undefined)}
      @click=${(event: Event) => {
        if ((event.target as HTMLElement).getAttribute('part') === 'field')
          host.input?.focus();
      }}
    >
      <ul part="chips">
        ${repeat(
          host.items,
          (item) => item.id,
          (item, index) => renderChipInputItem(host, item, index),
        )}
      </ul>
      ${renderChipInputTextField(host, describedBy)}
      ${renderChipInputCounter(host)}
    </div>
    ${renderChipInputPopup(host)}
    <div part="message" id="${host.uid}-message" role="status">
      ${host.notice}
    </div>
    <div class="sr-only" role="status" aria-live="polite">
      ${host.announcement}
    </div>
  </div>`;
}
