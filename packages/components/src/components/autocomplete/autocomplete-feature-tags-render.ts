import { getAutocompleteHost } from './autocomplete-host.js';
import { applyDropTag } from './autocomplete-feature-tags-layout.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import type { WarAutocomplete } from './war-autocomplete.js';
import { applyCancelPastePreview, computeConfirmPastePreview, applyFinishTagEdit, applyStartTagEdit, isTagEditable } from './autocomplete-feature-tags-entry.js';

/** Renders tags for the autocomplete. */
export function renderTags(h: WarAutocomplete): unknown {
  if (!h.multiple) return nothing;
  const values = h.selection;
  if (h.tagOverflow === 'auto' && values.length !== h['autoCount']) {
    h['autoCount'] = values.length;
    h['autoVisible'] = undefined;
  }
  const limit =
    h.tagOverflow === 'auto'
      ? (h['autoVisible'] ?? values.length)
      : (h.maxVisibleTags ?? values.length);
  const shown = values.slice(0, limit);
  const hidden = values.length - shown.length;
  return html`${shown.map((value, index) => renderTag(h, value, index))}${hidden > 0 ? renderOverflowChip(h, hidden, values.slice(limit)) : nothing}`;
}

/** Renders one tag chip with drag, edit and remove behaviour. */
function renderTag(h: WarAutocomplete, value: unknown, index: number) {
    const locked = h.isTagLocked(value);
    const label = h['tagText'](value);
    const custom = h.tagTemplate?.({
      value,
      label,
      item: h['optionModel'].find(value)?.item ?? value,
      locked,
    });
  return html`<span
      part=${`tag${index === h['activeTag'] ? ' tag-active' : ''}${locked ? ' tag-locked' : ''}${h['createdValues'].has(value) ? ' tag-created' : ''}${h['invalidTags'].has(value) ? ' tag-invalid' : ''}${h['pendingTags'].has(value) ? ' tag-pending' : ''} ${h.tagClass?.(value) ?? ''}`.trim()}
      data-index=${index}
      draggable=${ifDefined(h.reorderable && !locked ? 'true' : undefined)}
      @dragstart=${(e: DragEvent) => {
        h['dragFrom'] = index;
        e.dataTransfer?.setData('text/plain', label);
      }}
      @dragover=${(e: DragEvent) => {
        if (h['dragFrom'] >= 0) e.preventDefault();
      }}
      @drop=${(e: DragEvent) => {
        e.preventDefault();
        applyDropTag(getAutocompleteHost(h), index);
      }}
      @dragend=${() => {
        h['dragFrom'] = -1;
      }}
      @dblclick=${() => {
        if (h.editableTokens !== 'off' && isTagEditable(h, value))
          applyStartTagEdit(h, index);
      }}
      >${renderTagBody(h, index, label, custom)}${renderTagRemove(h, value, label, locked)}</span
    >`;
}

/** Renders the tag text, or its edit input while editing. */
function renderTagBody(
  h: WarAutocomplete,
  index: number,
  label: string,
  custom: unknown,
) {
  return (
        h['tagEditing'] === index
          ? html`<input
                part="tag-edit"
                .value=${label}
                aria-invalid=${ifDefined(h['tagEditError'] ? 'true' : undefined)}
                @keydown=${(e: KeyboardEvent) => {
                  e.stopPropagation();
                  if (e.key === 'Enter')
                    applyFinishTagEdit(
                      h,
                      true,
                      (e.target as HTMLInputElement).value,
                    );
                  else if (e.key === 'Escape') applyFinishTagEdit(h, false, '');
                }}
              />${
                h['tagEditError']
                  ? html`<span part="tag-edit-error" role="alert"
                      >${h['tagEditError']}</span
                    >`
                  : nothing
              }`
          : (custom ?? label)
  );
}

/** Renders the tag remove button. */
function renderTagRemove(
  h: WarAutocomplete,
  value: unknown,
  label: string,
  locked: boolean,
) {
  return (
        !locked && !h.disabled && !h.readonly
          ? html`<button
              part="tag-remove"
              type="button"
              tabindex="-1"
              aria-label=${`${h.removeLabel} ${label}`}
              @mousedown=${(e: Event) => e.preventDefault()}
              @click=${() => h['multiModel'].deselect(value)}
            >
              ×
            </button>`
          : nothing
  );
}


/** Renders overflow chip for the autocomplete. */
export function renderOverflowChip(
  h: WarAutocomplete,
  hidden: number,
  rest: readonly unknown[],
): unknown {
  const text = h.overflowLabel?.(hidden) ?? `+${hidden}`;
  if (!h.overflowPopup)
    return html`<span part="tag tag-overflow">${text}</span>`;
  return html`<button
      part="tag tag-overflow"
      type="button"
      tabindex="-1"
      aria-haspopup="true"
      aria-expanded=${String(h.overflowPopupOpen)}
      @mousedown=${(e: Event) => e.preventDefault()}
      @click=${() => h.setOverflowPopup(!h.overflowPopupOpen)}
      @keydown=${(e: KeyboardEvent) => {
        if (e.key === 'Escape' && h.overflowPopupOpen) {
          e.stopPropagation();
          h.setOverflowPopup(false);
        }
      }}
    >
      ${text}</button
    >${
      h.overflowPopupOpen
        ? html`<div part="overflow-popup" role="group" aria-label="Hidden tags">
            ${rest.map(
              (value) =>
                html`<span part="overflow-item"
                  >${h['tagText'](value)}<button
                    part="tag-remove"
                    type="button"
                    tabindex="-1"
                    aria-label=${`${h.removeLabel} ${h['tagText'](value)}`}
                    @mousedown=${(e: Event) => e.preventDefault()}
                    @click=${() => h['multiModel'].deselect(value)}
                  >
                    ×
                  </button></span
                >`,
            )}
          </div>`
        : nothing
    }`;
}

/** Renders paste preview for the autocomplete. */
export function renderPastePreview(h: WarAutocomplete): unknown {
  const preview = h['pastePreview'];
  if (!preview) return nothing;
  return html`<div part="paste-preview" role="group" aria-label="Paste preview">
    ${preview.rows.map(
      (row) =>
        html`<label part="paste-row" data-status=${row.status}
          ><input
            type="checkbox"
            .checked=${row.selected}
            @change=${(e: Event) => {
              row.selected = (e.target as HTMLInputElement).checked;
            }}
          />${row.text}<span part="paste-status">${row.status}</span></label
        >`,
    )}
    <button
      part="paste-confirm"
      type="button"
      @click=${() => computeConfirmPastePreview(h)}
    >
      Add selected
    </button>
    <button
      part="paste-cancel"
      type="button"
      @click=${() => applyCancelPastePreview(h)}
    >
      Cancel
    </button>
  </div>`;
}
