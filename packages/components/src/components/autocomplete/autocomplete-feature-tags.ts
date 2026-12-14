import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import {
  autoCompleteEntryKey,
  autoCompleteTokenize,
} from './autocomplete-entry.js';
import type { WarAutocomplete } from './war-autocomplete.js';
import { registerAutoCompleteFeature } from './autocomplete-features.js';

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
  return html`${shown.map((value, index) => {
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
        h['dropTag'](index);
      }}
      @dragend=${() => {
        h['dragFrom'] = -1;
      }}
      @dblclick=${() => {
        if (h.editableTokens !== 'off' && tagEditable(h, value))
          startTagEdit(h, index);
      }}
      >${
        h['tagEditing'] === index
          ? html`<input
                part="tag-edit"
                .value=${label}
                aria-invalid=${ifDefined(h['tagEditError'] ? 'true' : undefined)}
                @keydown=${(e: KeyboardEvent) => {
                  e.stopPropagation();
                  if (e.key === 'Enter')
                    finishTagEdit(
                      h,
                      true,
                      (e.target as HTMLInputElement).value,
                    );
                  else if (e.key === 'Escape') finishTagEdit(h, false, '');
                }}
              />${
                h['tagEditError']
                  ? html`<span part="tag-edit-error" role="alert"
                      >${h['tagEditError']}</span
                    >`
                  : nothing
              }`
          : (custom ?? label)
      }${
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
      }</span
    >`;
  })}${hidden > 0 ? renderOverflowChip(h, hidden, values.slice(limit)) : nothing}`;
}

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
      @click=${() => confirmPastePreview(h)}
    >
      Add selected
    </button>
    <button
      part="paste-cancel"
      type="button"
      @click=${() => cancelPastePreview(h)}
    >
      Cancel
    </button>
  </div>`;
}

export function multiKeydown(
  h: WarAutocomplete,
  event: KeyboardEvent,
): boolean {
  const input = h['input'];
  const empty = h['model'].inputValue === '';
  const m = h['multiModel'];
  const values = h.selection;
  if (
    event.key === 'Backspace' &&
    empty &&
    h.backspaceMode !== 'off' &&
    values.length > 0
  ) {
    const last = values.length - 1;
    if (h.backspaceMode === 'two-step' && h['pendingRemoval'] !== last) {
      h['pendingRemoval'] = last;
      h['activeTag'] = last;
      h.requestUpdate();
      return true;
    }
    const target = h['activeTag'] >= 0 ? h['activeTag'] : last;
    if (h.backspaceMode === 'recall') {
      const text = h['tagText'](values[target]);
      m.deselect(values[target], 'backspace');
      h['typed'] = true;
      h['model'].setInputValue(text, { emitEvent: true });
      h['emit']('token-recall', { text });
      event.preventDefault();
      return true;
    }
    m.deselect(values[target], 'backspace');
    h['pendingRemoval'] = -1;
    h['activeTag'] = -1;
    return true;
  }
  if (
    h.undoTokenize &&
    h['tokenizeSnapshot'] &&
    empty &&
    (event.ctrlKey || event.metaKey) &&
    event.key.toLowerCase() === 'z'
  ) {
    const snap = h['tokenizeSnapshot'];
    h['tokenizeSnapshot'] = undefined;
    h.setValues(snap.values);
    h['typed'] = true;
    h['model'].setInputValue(snap.text, { emitEvent: false });
    h['emit']('tokenize-undo', { text: snap.text });
    event.preventDefault();
    return true;
  }
  if (
    h.editableTokens !== 'off' &&
    event.key === 'F2' &&
    h['activeTag'] >= 0 &&
    tagEditable(h, values[h['activeTag']])
  ) {
    startTagEdit(h, h['activeTag']);
    event.preventDefault();
    return true;
  }
  if (
    (event.key === 'ArrowLeft' || event.key === 'ArrowRight') &&
    values.length > 0 &&
    (h['activeTag'] >= 0 || (input?.selectionStart === 0 && empty))
  ) {
    if (event.altKey && h.reorderable && h['activeTag'] >= 0) {
      const to = h['activeTag'] + (event.key === 'ArrowLeft' ? -1 : 1);
      if (m.reorder(h['activeTag'], to)) h['activeTag'] = to;
      event.preventDefault();
      h.requestUpdate();
      return true;
    }
    const step = (event.key === 'ArrowLeft') !== h['isRtl'] ? -1 : 1;
    const from = h['activeTag'] < 0 ? values.length : h['activeTag'];
    const next = from + step;
    h['activeTag'] = next >= values.length || next < 0 ? -1 : next;
    h['emit']('tag-focus', { index: h['activeTag'] });
    event.preventDefault();
    h.requestUpdate();
    return true;
  }
  if (
    (event.key === 'Delete' || event.key === 'Backspace') &&
    h['activeTag'] >= 0
  ) {
    m.deselect(values[h['activeTag']], 'api');
    h['activeTag'] = -1;
    event.preventDefault();
    return true;
  }
  if (
    event.key === 'Enter' &&
    !(h['open'] && h['tracker'].active) &&
    h['model'].inputValue.trim()
  ) {
    event.preventDefault();
    if (addTag(h, h['model'].inputValue)) h['resetQuery']();
    return true;
  }
  return false;
}

export function addTag(h: WarAutocomplete, raw: string): boolean {
  const text = h['entryText'](raw);
  if (!text) return false;
  const key = (t: string) => autoCompleteEntryKey(t, h.duplicateCompare);
  const known = h['optionModel'].options.find(
    (o) => key(o.label) === key(text),
  );
  if (known && h.matchExistingOnCreate) {
    const value = h['optionModel'].committedOf(known);
    if (h['multiModel'].has(value) && h.duplicatePolicy !== 'allow') {
      h['emit']('duplicate', { text, policy: h.duplicatePolicy });
      return h['reject'](text, 'duplicate');
    }
    return h['multiModel'].select(value);
  }
  if (!h['freeText']) return false;
  if (h.maxEntryLength && text.length > h.maxEntryLength)
    return h['reject'](text, 'max-length');
  if (h.maxCreated !== undefined && h['createdValues'].size >= h.maxCreated) {
    h['emit']('limit', { kind: 'created', limit: h.maxCreated });
    return h['reject'](text, 'max-created');
  }
  if (
    h.duplicatePolicy !== 'allow' &&
    h.selection.some((v) => key(h['tagText'](v)) === key(text))
  ) {
    h['emit']('duplicate', { text, policy: h.duplicatePolicy });
    h['activeTag'] = h.selection.findIndex(
      (v) => key(h['tagText'](v)) === key(text),
    );
    return h['reject'](text, 'duplicate');
  }
  const verdict = h.validateEntry?.(text);
  if (verdict instanceof Promise) {
    void verdict.then((v) => finishEntry(h, text, v));
    return true;
  }
  return finishEntry(h, text, verdict ?? true);
}

export function finishEntry(
  h: WarAutocomplete,
  text: string,
  verdict: boolean | string,
): boolean {
  if (verdict !== true) {
    const message = typeof verdict === 'string' ? verdict : undefined;
    if (h.invalidBehavior === 'keep') {
      h['invalidTags'].set(text, message ?? 'invalid');
      h['tagLabels'].set(text, text);
      h['multiModel'].select(text, 'create');
      return true;
    }
    return h['reject'](text, 'invalid', message);
  }
  h['tagLabels'].set(text, text);
  h['createdValues'].add(text);
  const added = h['multiModel'].select(text, 'create');
  if (added && h.onCreate) {
    const result = h.onCreate(text);
    if (result instanceof Promise) {
      h['pendingTags'].add(text);
      h.requestUpdate();
      result.then(
        () => {
          h['pendingTags'].delete(text);
          h.requestUpdate();
        },
        () => {
          h['pendingTags'].delete(text);
          h['createdValues'].delete(text);
          h['multiModel'].deselect(text, 'api');
          h['emit']('create-error', { text });
        },
      );
    }
  }
  if (added) {
    h['emit']('create', { text });
    h['announce'](`${text} created`);
  }
  return added;
}

export function tokenize(h: WarAutocomplete, text: string): number {
  const parts = autoCompleteTokenize(
    text,
    h.tokenSeparatorPattern ?? h.tokenSeparators,
    {
      quote: h.quoteChar,
      ...(h.maxPasteEntries ? { maxEntries: h.maxPasteEntries } : {}),
    },
  );
  if (
    h.pastePreviewThreshold !== undefined &&
    parts.length > h.pastePreviewThreshold
  ) {
    const have = new Set(h.selection.map((v) => h['tagText'](v).toLowerCase()));
    const seen = new Set<string>();
    const rows = parts.map((text) => {
      const k = text.trim().toLowerCase();
      const status: 'new' | 'existing' | 'duplicate' | 'invalid' = !k
        ? 'invalid'
        : have.has(k)
          ? 'existing'
          : seen.has(k)
            ? 'duplicate'
            : 'new';
      seen.add(k);
      return { text, status, selected: status === 'new' };
    });
    h['pastePreview'] = { rows };
    h['emit']('paste-preview', { rows: rows.map((r) => ({ ...r })) });
    h.requestUpdate();
    return 0;
  }
  return commitTokens(h, text, parts);
}

export function commitTokens(
  h: WarAutocomplete,
  text: string,
  parts: readonly string[],
): number {
  const before = h.selection;
  let n = 0;
  for (const part of parts) if (addTag(h, part)) n++;
  if (n > 0) h['tokenizeSnapshot'] = { values: before, text };
  h['announce'](`${n} of ${parts.length} entries added`);
  return n;
}

export function confirmPastePreview(h: WarAutocomplete): number {
  const rows = h['pastePreview']?.rows.filter((r) => r.selected) ?? [];
  h['pastePreview'] = undefined;
  const n = commitTokens(
    h,
    rows.map((r) => r.text).join('\n'),
    rows.map((r) => r.text),
  );
  h.requestUpdate();
  return n;
}

export function cancelPastePreview(h: WarAutocomplete): void {
  h['pastePreview'] = undefined;
  h.requestUpdate();
}

export function tagEditable(h: WarAutocomplete, value: unknown): boolean {
  return (
    (h.editableTokens === 'all' ||
      (h.editableTokens === 'created' && h['createdValues'].has(value))) &&
    !h.isTagLocked(value)
  );
}

export function startTagEdit(h: WarAutocomplete, index: number): void {
  h['tagEditing'] = index;
  h['tagEditError'] = '';
  h.requestUpdate();
  void h.updateComplete.then(() =>
    h.shadowRoot?.querySelector<HTMLInputElement>('[part=tag-edit]')?.focus(),
  );
}

export function finishTagEdit(
  h: WarAutocomplete,
  save: boolean,
  text: string,
): void {
  const index = h['tagEditing'];
  const old = h.selection[index];
  if (!save || text.trim() === h['tagText'](old)) {
    h['tagEditing'] = -1;
    h.requestUpdate();
    return;
  }
  h['multiModel'].deselect(old, 'api');
  if (addTag(h, text)) {
    h['emit']('token-edit', { from: h['tagText'](old), to: text });
    h['tagEditing'] = -1;
  } else {
    h['multiModel'].select(old, 'api');
    h['tagEditError'] = h['invalidTags'].get(text) ?? 'Invalid entry';
  }
  h.requestUpdate();
}

registerAutoCompleteFeature('tags', {
  renderTags,
  renderOverflowChip,
  renderPastePreview,
  multiKeydown,
  addTag,
  finishEntry,
  tokenize,
  commitTokens,
  confirmPastePreview,
  cancelPastePreview,
  tagEditable,
  startTagEdit,
  finishTagEdit,
});
