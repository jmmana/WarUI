import type { WarAutocomplete } from './war-autocomplete.js';
import { registerAutoCompleteFeature } from './autocomplete-features.js';
import { renderOverflowChip, renderPastePreview, renderTags } from './autocomplete-feature-tags-render.js';
import { addTagOnEnterKey, backspaceTagKey, deleteActiveTagKey, editTagKey, moveTagFocusKey, undoTokenizeKey } from './autocomplete-feature-tags-keys.js';
import { addTag, cancelPastePreview, commitTokens, confirmPastePreview, finishEntry, finishTagEdit, startTagEdit, tagEditable, tokenize } from './autocomplete-feature-tags-entry.js';

export function multiKeydown(
  h: WarAutocomplete,
  event: KeyboardEvent,
): boolean {
  return (
    backspaceTagKey(h, event) ||
    undoTokenizeKey(h, event) ||
    editTagKey(h, event) ||
    moveTagFocusKey(h, event) ||
    deleteActiveTagKey(h, event) ||
    addTagOnEnterKey(h, event)
  );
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

export * from './autocomplete-feature-tags-render.js';
export * from './autocomplete-feature-tags-entry.js';
