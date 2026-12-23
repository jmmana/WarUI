export {
  ANNOUNCE_GROUP_MS,
  MAX_DESCRIBE_PREVIEW_CHARS,
  MAX_WINDOWED_LINE_ITEMS,
  MAX_LISTED_LINE_CHANGES,
  resolveAnnounceLevel as normalizeAnnounceLevel,
  resolveTextAlternativeMode as normalizeTextAlternativeMode,
  resolveMotionMode as normalizeMotionMode,
} from './text-area-a11y-types.js';
export type {
  WarTextAreaAnnounceLevel,
  WarTextAreaTextAlternativeMode,
  WarTextAreaMotionMode,
  WarTextAreaKeyBinding,
  WarTextAreaKeyboardAlternative,
  WarTextAreaLineItem,
  WarTextAreaChangeSnapshot,
} from './text-area-a11y-types.js';
export {
  resolveElementTextByIds,
  resolveComputedAccessibleName,
  createTextAreaDescription as buildTextAreaDescription,
} from './text-area-a11y-description.js';
export { createKeymap as buildKeymap } from './text-area-a11y-keymap.js';
export {
  createKeyboardAlternatives, createKeyboardAlternatives as buildKeyboardAlternatives,
  computeActiveLineIndex,
  computeLineStartOffset,
  createLineItems as buildLineItems,
  getWindowLineItems as windowLineItems,
} from './text-area-a11y-line-items.js';
export {
  createChangeSnapshot,
  getChangesOverTimeSummary, getChangesOverTimeSummary as summarizeChangesOverTime,
} from './text-area-a11y-changes.js';
