import { getAutocompleteHost } from './autocomplete-host.js';
import { applyResetQuery } from './autocomplete-multi-overflow.js';
import { applyAddTag, applyStartTagEdit, isTagEditable } from './autocomplete-feature-tags-entry.js';
import type { WarAutocomplete } from './war-autocomplete.js';

/** Removes, recalls or marks the last tag on Backspace in an empty input. */
export function isBackspaceTagKey(
  h: WarAutocomplete,
  event: KeyboardEvent,
): boolean {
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
  return false;
}

/** Restores the text before tokenizing on Ctrl or Cmd Z. */
export function applyUndoTokenizeKey(
  h: WarAutocomplete,
  event: KeyboardEvent,
): boolean {
  const empty = h['model'].inputValue === '';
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
  return false;
}

/** Starts editing the active tag on F2. */
export function isEditTagKey(
  h: WarAutocomplete,
  event: KeyboardEvent,
): boolean {
  const values = h.selection;
  if (
    h.editableTokens !== 'off' &&
    event.key === 'F2' &&
    h['activeTag'] >= 0 &&
    isTagEditable(h, values[h['activeTag']])
  ) {
    applyStartTagEdit(h, h['activeTag']);
    event.preventDefault();
    return true;
  }
  return false;
}

/** Moves the tag focus or reorders the tag with the arrow keys. */
export function applyMoveTagFocusKey(
  h: WarAutocomplete,
  event: KeyboardEvent,
): boolean {
  const input = h['input'];
  const empty = h['model'].inputValue === '';
  const m = h['multiModel'];
  const values = h.selection;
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
  return false;
}

/** Removes the active tag on Delete or Backspace. */
export function isDeleteActiveTagKey(
  h: WarAutocomplete,
  event: KeyboardEvent,
): boolean {
  const m = h['multiModel'];
  const values = h.selection;
  if (
    (event.key === 'Delete' || event.key === 'Backspace') &&
    h['activeTag'] >= 0
  ) {
    m.deselect(values[h['activeTag']], 'api');
    h['activeTag'] = -1;
    event.preventDefault();
    return true;
  }
  return false;
}

/** Adds the typed text as a tag on Enter. */
export function applyAddTagOnEnterKey(
  h: WarAutocomplete,
  event: KeyboardEvent,
): boolean {
  if (
    event.key === 'Enter' &&
    !(h['open'] && h['tracker'].active) &&
    h['model'].inputValue.trim()
  ) {
    event.preventDefault();
    if (applyAddTag(h, h['model'].inputValue)) applyResetQuery(getAutocompleteHost(h));
    return true;
  }
  return false;
}
