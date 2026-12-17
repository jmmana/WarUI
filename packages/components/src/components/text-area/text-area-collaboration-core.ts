export {
  DEFAULT_AUTOSAVE_MS,
  DEFAULT_MAX_VERSIONS,
  DEFAULT_MAX_RECENT_VALUES,
  DEFAULT_LARGE_IMPORT_WARN_BYTES,
} from './text-area-collab-types.js';
export type {
  WarTextAreaSaveState,
  WarTextAreaFileEncoding,
  WarTextAreaLineEnding,
  WarTextAreaDraftRecord,
  WarTextAreaAnnotationReply,
  WarTextAreaAnnotation,
  WarTextAreaAnnotationSegment,
  WarTextAreaVersion,
  WarTextAreaDiffChunk,
  WarTextAreaDiffResult,
  WarTextAreaCursorTone,
  WarTextAreaRemoteCursor,
  WarTextAreaRemoteChange,
  WarTextAreaCursorSegment,
  WarTextAreaResolvedMention,
} from './text-area-collab-types.js';
export {
  resolveAutosaveInterval as normalizeAutosaveInterval,
  parseDraftRecord,
  formatSavedTimestamp,
  computeTextEditDelta,
  reconcileAnnotations,
  createAnnotationSegments as buildAnnotationSegments,
} from './text-area-collab-drafts-annotations.js';
export {
  computeTextDiff,
  trimVersionsToLimit,
} from './text-area-collab-diff.js';
export {
  applyRemoteEditToText,
  createRemoteCursorSegments as buildRemoteCursorSegments,
} from './text-area-collab-remote.js';
export { resolveMentionsFromText } from './text-area-collab-mentions.js';
export {
  normalizeLineEndings,
  encodeTextBytes,
  parseTextBytes as decodeTextBytes,
  parseRecentValuesStorage,
  applyRecentValue as pushRecentValue,
} from './text-area-collab-files.js';
