import type { WarAutocomplete } from './war-autocomplete.js';
import { registerAutoCompleteFeature } from './autocomplete-features.js';
import { renderOverflowChip, renderPastePreview, renderTags } from './autocomplete-feature-tags-render.js';
import { applyAddTagOnEnterKey, isBackspaceTagKey, isDeleteActiveTagKey, isEditTagKey, applyMoveTagFocusKey, applyUndoTokenizeKey } from './autocomplete-feature-tags-keys.js';
import { applyAddTag, applyCancelPastePreview, computeCommitTokens, computeConfirmPastePreview, applyFinishEntry, applyFinishTagEdit, applyStartTagEdit, isTagEditable, parseTokens } from './autocomplete-feature-tags-entry.js';

import { applyObserveTagOverflow, computeSplitTokenSeparators, handleTokenPaste } from './autocomplete-feature-tags-input.js';
import { measureTags } from './autocomplete-feature-tags-layout.js';

/** Handles multi keydown for the autocomplete. */
export function handleMultiKeydown(
  h: WarAutocomplete,
  event: KeyboardEvent,
): boolean {
  return (
    isBackspaceTagKey(h, event) ||
    applyUndoTokenizeKey(h, event) ||
    isEditTagKey(h, event) ||
    applyMoveTagFocusKey(h, event) ||
    isDeleteActiveTagKey(h, event) ||
    applyAddTagOnEnterKey(h, event)
  );
}

registerAutoCompleteFeature('tags', {
  renderTags,
  measureTags,
  applyObserveTagOverflow,
  computeSplitTokenSeparators,
  handleTokenPaste,
  renderOverflowChip,
  renderPastePreview,
  handleMultiKeydown,
  applyAddTag,
  applyFinishEntry,
  parseTokens,
  computeCommitTokens,
  computeConfirmPastePreview,
  applyCancelPastePreview,
  isTagEditable,
  applyStartTagEdit,
  applyFinishTagEdit,
});

export * from './autocomplete-feature-tags-render.js';
export * from './autocomplete-feature-tags-entry.js';
export * from './autocomplete-feature-tags-input.js';
export { measureTags } from './autocomplete-feature-tags-layout.js';

// Names published in 2.0.0.
export { handleMultiKeydown as multiKeydown };
export { applyAddTag as addTag, applyFinishEntry as finishEntry, parseTokens as tokenize, computeCommitTokens as commitTokens, computeConfirmPastePreview as confirmPastePreview, applyCancelPastePreview as cancelPastePreview, isTagEditable as tagEditable, applyStartTagEdit as startTagEdit, applyFinishTagEdit as finishTagEdit } from './autocomplete-feature-tags-entry.js';
