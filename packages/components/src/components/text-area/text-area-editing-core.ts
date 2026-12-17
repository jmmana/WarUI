export {
  DEFAULT_HISTORY_LIMIT,
  DEFAULT_DROP_MAX_BYTES,
  MAX_FIND_MATCHES,
  MAX_EMOJI_RECENTS,
} from './text-area-editing-types.js';
export type {
  WarTextAreaHistoryProgrammaticMode,
  WarTextAreaTabBehavior,
  WarTextAreaDictationState,
  WarTextAreaSpeakingState,
  WarTextAreaHistoryEntry,
  WarTextAreaMentionItem,
  WarTextAreaMentionTrigger,
  WarTextAreaMentionToken,
  ActiveMentionMatch,
  WarTextAreaEmojiEntry,
  WarTextAreaSnippet,
  WarTextAreaSnippetPlaceholder,
  WarTextAreaFindOptions,
  WarTextAreaFindMatch,
  WarTextAreaFindResult,
  WarTextAreaPasteRules,
  WarTextAreaShortcutDoc,
  TypographyReplacement,
} from './text-area-editing-types.js';
export {
  EMOJI_SKIN_TONES,
  WAR_TEXT_AREA_EMOJIS,
} from './text-area-editing-emoji-data.js';
export {
  resolveHistoryLimit as normalizeHistoryLimit,
  resolveHistoryProgrammatic as normalizeHistoryProgrammatic,
  resolveTabBehavior as normalizeTabBehavior,
  getNormalizedMentionTriggers, getNormalizedMentionTriggers as normalizeMentionTriggers,
  resolveMentionTrigger as detectMentionTrigger,
  getMentionItems as filterMentionItems,
  getReconciledMentionTokens, getReconciledMentionTokens as reconcileMentionTokens,
} from './text-area-editing-mentions.js';
export {
  applySkinTone,
  getFilteredEmojis, getFilteredEmojis as filterEmojis,
  applyShortcodeAtCaret, applyShortcodeAtCaret as replaceShortcodeAtCaret,
  resolveSnippetBody as expandSnippetBody,
  resolveSnippetShortcut as matchSnippetShortcut,
} from './text-area-editing-snippets.js';
export {
  getTextMatches as findTextMatches,
  applyAllTextMatches as replaceAllTextMatches,
} from './text-area-editing-find.js';
export {
  applyWrapShortcut,
  getContinueListOnEnter as continueListOnEnter,
  applySelectedLines as indentSelectedLines,
  getCleanPastedText as cleanPastedText,
} from './text-area-editing-text-shortcuts.js';
export {
  getTypographyQuotePair,
  applySmartTypography,
  parseAcceptTokens,
  isAcceptedDropFile,
  formatByteSize,
  getFormattingShortcutDocs,
} from './text-area-editing-typography.js';
