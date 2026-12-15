import { css, html, nothing, render, unsafeCSS, type PropertyValues } from 'lit';
import { palettes } from '@warlockcode/warui-themes';
import {
  detectDirection,
  resolveDirection,
  resolveLocale,
} from '@warlockcode/warui-core/i18n/locale';
import {
  Messages,
  validateMessage,
  type Message,
  type MessageValues,
} from '@warlockcode/warui-core';
import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';
import { devWarn, isDevMode, WarUITestMode } from '../../base/dev-warn.js';
import { closestAttribute, watchLocale } from '../../base/locale-watch.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import {
  buildHighlightSegments,
  checkLineLimits,
  clampDimension,
  clampSelectionIndex,
  countLines,
  countText,
  countWords,
  DEFAULT_DEBOUNCE_MS,
  DEFAULT_ROWS,
  DEFAULT_WARN_THRESHOLD,
  enforceLineLimitsOnText,
  estimateReadingTime,
  evaluateValidatorList,
  findBlocklistMatches,
  KEYBOARD_RESIZE_STEP_PX,
  normalizeBlocklist,
  normalizeCols,
  normalizeCountMode,
  normalizeLineLimitMode,
  normalizeNonNegativeLimit,
  normalizePositiveLimit,
  normalizeResize,
  normalizeValidateOn,
  normalizeWarnThreshold,
  normalizeWrap,
  parseCssPixels,
  resolveFontFamily,
  resolveFontSize,
  resolveLabelPlacement,
  resolveLineHeight,
  resolveMaxRows,
  resolveVisibleRows,
  safeString,
  sanitizeBlocklistMatches,
  sliceTextByUnits,
  testPatternAttribute,
  type WarTextAreaEventSource,
  type WarTextAreaHighlightKind,
  type WarTextAreaHighlightRange,
} from './text-area-helpers.js';
import {
  applySkinTone,
  applySmartTypography,
  applyWrapShortcut,
  cleanPastedText,
  continueListOnEnter,
  DEFAULT_DROP_MAX_BYTES,
  DEFAULT_HISTORY_LIMIT,
  detectMentionTrigger,
  EMOJI_SKIN_TONES,
  expandSnippetBody,
  filterEmojis,
  filterMentionItems,
  findTextMatches,
  formatByteSize,
  getFormattingShortcutDocs,
  indentSelectedLines,
  isAcceptedDropFile,
  matchSnippetShortcut,
  MAX_EMOJI_RECENTS,
  normalizeHistoryLimit,
  normalizeHistoryProgrammatic,
  normalizeMentionTriggers,
  normalizeTabBehavior,
  reconcileMentionTokens,
  replaceAllTextMatches,
  replaceShortcodeAtCaret,
  type ActiveMentionMatch,
  type TypographyReplacement,
  type WarTextAreaDictationState,
  type WarTextAreaEmojiEntry,
  type WarTextAreaFindMatch,
  type WarTextAreaFindOptions,
  type WarTextAreaFindResult,
  type WarTextAreaHistoryEntry,
  type WarTextAreaMentionItem,
  type WarTextAreaMentionToken,
  type WarTextAreaShortcutDoc,
  type WarTextAreaSnippet,
  type WarTextAreaSnippetPlaceholder,
  type WarTextAreaSpeakingState,
} from './text-area-editing-helpers.js';
import {
  buildSyntaxHighlightSegments,
  collectSyntaxHighlightSpans,
  computeGutterLines,
  matchesSendKey,
  normalizeDensity,
  normalizeScrollbar,
  normalizeSize,
  normalizeToolbarPosition,
  normalizeVariant,
  resolveSendOnEnter,
  resolveToolbarItems,
  type WarTextAreaAttachment,
  type WarTextAreaGutterLine,
  type WarTextAreaHighlightInput,
  type WarTextAreaSyntaxSegment,
  type WarTextAreaToolbarItem,
} from './text-area-presentation-helpers.js';
import {
  applyRemoteEditToText,
  buildAnnotationSegments,
  buildRemoteCursorSegments,
  computeTextDiff,
  decodeTextBytes,
  DEFAULT_LARGE_IMPORT_WARN_BYTES,
  DEFAULT_MAX_RECENT_VALUES,
  DEFAULT_MAX_VERSIONS,
  encodeTextBytes,
  formatSavedTimestamp,
  normalizeAutosaveInterval,
  normalizeLineEndings,
  parseDraftRecord,
  parseRecentValuesStorage,
  pushRecentValue,
  reconcileAnnotations,
  resolveMentionsFromText,
  trimVersionsToLimit,
  type WarTextAreaAnnotation,
  type WarTextAreaAnnotationReply,
  type WarTextAreaDiffResult,
  type WarTextAreaDraftRecord,
  type WarTextAreaFileEncoding,
  type WarTextAreaLineEnding,
  type WarTextAreaRemoteChange,
  type WarTextAreaResolvedMention,
  type WarTextAreaSaveState,
  type WarTextAreaVersion,
} from './text-area-collaboration-helpers.js';
import {
  analyzeSmsText,
  deriveNoteParts,
  evaluateTicketPrompts,
  extractEmailBodyWithoutSignature,
  formatEmailSignatureBlock,
  formatQuotedEmailReply,
  isBuiltinPattern,
  normalizeLanguageItems,
  normalizeSubmitAs,
  parseBioSegments,
  renderSafeMarkdownPreview,
  sanitizePreviewContent,
  type WarTextAreaDebugState,
  type WarTextAreaLanguageItem,
  type WarTextAreaNoteParts,
  type WarTextAreaPreviewMode,
  type WarTextAreaPromptItem,
  type WarTextAreaPromptStatus,
  type WarTextAreaReviewValue,
  type WarTextAreaSmsAnalysis,
} from './text-area-patterns-helpers.js';
import {
  ANNOUNCE_GROUP_MS,
  buildKeyboardAlternatives,
  buildKeymap,
  buildLineItems,
  buildTextAreaDescription,
  computeActiveLineIndex,
  computeLineStartOffset,
  createChangeSnapshot,
  normalizeAnnounceLevel,
  normalizeMotionMode,
  normalizeTextAlternativeMode,
  resolveComputedAccessibleName,
  resolveElementTextByIds,
  summarizeChangesOverTime,
  windowLineItems,
  type WarTextAreaAnnounceLevel,
  type WarTextAreaChangeSnapshot,
  type WarTextAreaKeyboardAlternative,
  type WarTextAreaKeyBinding,
  type WarTextAreaLineItem,
} from './text-area-a11y-helpers.js';
import {
  buildThemeTokenCss,
  createTextAreaTheme,
  createTextAreaThemeProvider,
  exportTextAreaTokens,
  getTextAreaFontScaleTokens,
  getTextAreaPaletteColors,
  getTextAreaPaletteTokens,
  normalizeColorScale,
  normalizeTheme,
  normalizeTokenMap,
  resolveScopedDensity,
  resolveScopedTheme,
  textAreaParts,
  textAreaStates,
  textAreaTokens,
  type WarTextAreaBrandInput,
  type WarTextAreaBrandTheme,
  type WarTextAreaColorPalette,
  type WarTextAreaExportTokensOptions,
  type WarTextAreaResolvedTheme,
  type WarTextAreaStateName,
} from './text-area-theming-helpers.js';
import {
  abbreviateTextAreaLabel,
  formatTextAreaDate,
  formatTextAreaMessage,
  formatTextAreaNumber,
  formatTextAreaQuantity,
  getLocaleWeekStart,
  hasTallScript,
  normalizeBidi,
  normalizeUnitSystem,
  normalizeWritingMode,
  parseLocalizedNumber,
  sortTextAreaLabels,
  toPseudoLocaleText,
  truncateBidiMiddle,
  validBcp47Locale,
  type WarTextAreaBidi,
  type WarTextAreaLocaleChangeDetail,
} from './text-area-i18n-helpers.js';
import { resolvePortalContainer } from './text-area-framework-helpers.js';
import {
  DEFAULT_LARGE_DATA_THRESHOLD,
  DEFAULT_RENDER_BUDGET_MS,
  MAX_EVENT_LOG_ENTRIES,
  WAR_TEXT_AREA_ENGINE_NOTES,
  WAR_TEXT_AREA_REFERENCE_STATES,
  applyIncrementalPatch,
  computeIncrementalDiff,
  createPerfTracker,
  formatBoundaryError,
  getSharedNumberFormatter,
  getSharedObserverStats,
  getSharedPluralRules,
  loadTextAreaFeatureModule,
  normalizeRenderBudget,
  normalizeResizeMode,
  normalizeSamplingMode,
  observeSharedIntersection,
  observeSharedResize,
  parseMinSizeConstraint,
  recordRenderSample,
  resolveContainerTier,
  sanitizeNumericConstraint,
  sanitizeTextAreaValueInput,
  snapshotPerfMetrics,
  summarizeLargeText,
  windowLineSlice,
  type WarTextAreaContainerSize,
  type WarTextAreaContainerTier,
  type WarTextAreaDiagnosticSeed,
  type WarTextAreaDiagnosticsReport,
  type WarTextAreaErrorBoundaryState,
  type WarTextAreaEventLogEntry,
  type WarTextAreaIncrementalUpdate,
  type WarTextAreaLargeDataSummary,
  type WarTextAreaLazyFeature,
  type WarTextAreaLazyFeatureStatus,
  type WarTextAreaPerfMetrics,
  type WarTextAreaReferenceStateSpec,
} from './text-area-reliability-helpers.js';
import { en as textAreaEnglish } from '@warlockcode/warui-core/i18n/messages/text-area';
import { registerMessages } from '../../base/messages.js';

registerMessages('text-area', 'en', textAreaEnglish);

export interface WarTextAreaInputDetail {
  value: string;
  previousValue: string;
  programmatic: boolean;
  source: WarTextAreaEventSource;
}

export interface WarTextAreaChangeDetail {
  value: string;
  previousValue: string;
  programmatic: boolean;
  source: WarTextAreaEventSource;
}

export interface WarTextAreaFocusDetail {
  value: string;
}

export interface WarTextAreaSelectDetail {
  selectionStart: number;
  selectionEnd: number;
  selectedText: string;
}

export interface WarTextAreaResetDetail {
  value: string;
  previousValue: string;
}

export interface WarTextAreaResizeDetail {
  width: number;
  height: number;
}

export interface WarTextAreaValidateDetail {
  valid: boolean;
  errors: readonly string[];
  warnings: readonly string[];
  dirty: boolean;
  touched: boolean;
  pristine: boolean;
  validating: boolean;
}

export interface WarTextAreaHistoryDetail {
  action: 'undo' | 'redo';
  value: string;
  canUndo: boolean;
  canRedo: boolean;
}

export interface WarTextAreaMentionQueryDetail {
  trigger: string;
  query: string;
}

export interface WarTextAreaMentionSelectDetail {
  trigger: string;
  item: WarTextAreaMentionItem;
  insertedText: string;
  start: number;
  end: number;
  data?: Record<string, unknown>;
}

export interface WarTextAreaEmojiSelectDetail {
  emoji: string;
  name: string;
  shortcode: string;
}

export interface WarTextAreaSnippetInsertDetail {
  snippet: WarTextAreaSnippet;
  placeholderCount: number;
}

export interface WarTextAreaFindDetail {
  query: string;
  count: number;
  currentIndex: number;
}

export interface WarTextAreaReplaceDetail {
  query: string;
  replacement: string;
  count: number;
}

export interface WarTextAreaPasteDetail {
  rawLength: number;
  cleanedLength: number;
  changed: boolean;
  truncated: boolean;
}

export interface WarTextAreaDropDetail {
  kind: 'text' | 'file';
  text: string;
  fileName?: string;
  size?: number;
}

export interface WarTextAreaDictationDetail {
  state: WarTextAreaDictationState;
  transcript?: string;
  error?: string;
}

export interface WarTextAreaSpeakDetail {
  state: WarTextAreaSpeakingState;
}

export interface WarTextAreaClearDetail {
  previousValue: string;
}

export interface WarTextAreaCopyDetail {
  value: string;
  success: boolean;
  error?: string;
}

export interface WarTextAreaFullscreenDetail {
  open: boolean;
}

export interface WarTextAreaToolbarActionDetail {
  id: string;
  item: WarTextAreaToolbarItem;
  position: 'header' | 'footer';
}

export interface WarTextAreaSendDetail {
  value: string;
  attachments: readonly WarTextAreaAttachment[];
  trigger: 'enter' | 'shortcut' | 'button' | 'method';
}

export interface WarTextAreaAttachmentsChangeDetail {
  attachments: readonly WarTextAreaAttachment[];
}

export interface WarTextAreaDraftSaveDetail {
  key: string;
  value: string;
  savedAt: number;
  success: boolean;
  error?: string;
}

export interface WarTextAreaDraftRestoreDetail {
  key: string;
  value: string;
  savedAt: number;
  conflict: boolean;
}

export interface WarTextAreaDraftClearDetail {
  key: string;
}

export interface WarTextAreaSaveRetryDetail {
  value: string;
}

export interface WarTextAreaAttachmentErrorDetail {
  reason: 'max-files' | 'too-large' | 'unsupported-type' | 'upload-failed';
  fileName?: string;
  size?: number;
  limit?: number;
  message: string;
}

export interface WarTextAreaImagePasteDetail {
  attachment: WarTextAreaAttachment;
  mode: 'attachment' | 'inline';
  inlineMarker?: string;
}

export interface WarTextAreaAnnotationsChangeDetail {
  annotations: readonly WarTextAreaAnnotation[];
}

export interface WarTextAreaAnnotationSelectDetail {
  annotation: WarTextAreaAnnotation;
}

export interface WarTextAreaAnnotationReplyDetail {
  annotationId: string;
  reply: WarTextAreaAnnotationReply;
  annotations: readonly WarTextAreaAnnotation[];
}

export interface WarTextAreaVersionSaveDetail {
  version: WarTextAreaVersion;
  versions: readonly WarTextAreaVersion[];
}

export interface WarTextAreaVersionRestoreDetail {
  version: WarTextAreaVersion;
  previousValue: string;
}

export interface WarTextAreaRemoteChangeDetail {
  change: WarTextAreaRemoteChange;
  value: string;
  previousValue: string;
  selectionStart: number;
  selectionEnd: number;
}

export interface WarTextAreaMentionsChangeDetail {
  mentions: readonly WarTextAreaResolvedMention[];
  ids: readonly string[];
}

export interface WarTextAreaTransformDetail {
  action?: string;
  originalText: string;
  transformedText?: string;
  applied: boolean;
  error?: string;
}

export interface WarTextAreaImportDetail {
  fileName: string;
  size: number;
  encoding: string;
  lineEnding: string;
  warning?: string;
}

export interface WarTextAreaExportDetail {
  fileName: string;
  encoding: string;
  lineEnding: string;
  size: number;
}

export interface WarTextAreaRecentSelectDetail {
  value: string;
}

export interface WarTextAreaRecentClearDetail {
  key: string;
}

export interface WarTextAreaPreviewChangeDetail {
  mode: WarTextAreaPreviewMode;
}

export interface WarTextAreaSmsChangeDetail {
  analysis: WarTextAreaSmsAnalysis;
}

export interface WarTextAreaSendBlockedDetail {
  reason: 'empty-body';
  message: string;
}

export type WarTextAreaReviewChangeDetail = WarTextAreaReviewValue;

export type WarTextAreaNoteChangeDetail = WarTextAreaNoteParts;

export interface WarTextAreaLanguageChangeDetail {
  language: string;
  previousLanguage: string;
}

export interface WarTextAreaTranslationsChangeDetail {
  activeLanguage: string;
  translations: Record<string, string>;
  completedCount: number;
  totalCount: number;
}

export interface WarTextAreaInlineSaveDetail {
  value: string;
  previousValue: string;
}

export interface WarTextAreaInlineCancelDetail {
  value: string;
}

export interface WarTextAreaKeydownDetail {
  key: string;
  code: string;
  action: string | null;
  ctrlKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  metaKey: boolean;
  repeat: boolean;
  isComposing: boolean;
  prevented: boolean;
}

export interface WarTextAreaAnnounceDetail {
  message: string;
  level: WarTextAreaAnnounceLevel;
}

export interface WarTextAreaChangeSummaryDetail {
  summary: string;
  changed: boolean;
}

export type { WarTextAreaLocaleChangeDetail };

export interface WarTextAreaPerfDetail {
  metrics: WarTextAreaPerfMetrics;
  overBudget: boolean;
}

export interface WarTextAreaIncrementalUpdateDetail {
  value: string;
  previousValue: string;
  changedStart: number;
  changedEnd: number;
  reusedElements: boolean;
  animated: boolean;
  paused: boolean;
}

export interface WarTextAreaFeatureLoadDetail {
  feature: WarTextAreaLazyFeature;
  status: 'loading' | 'loaded' | 'error';
  error?: string;
}

export interface WarTextAreaErrorDetail {
  source: string;
  message: string;
  recoverable: boolean;
  retryCount: number;
  lastGoodValue: string;
}

export interface WarTextAreaRetryDetail {
  source: string;
  retryCount: number;
  recovered: boolean;
}

export interface WarTextAreaContainerResizeDetail {
  width: number;
  height: number;
  tier: WarTextAreaContainerTier;
  hidden: boolean;
}

export interface WarTextAreaInvalidDetail {
  valid: false;
  errors: readonly string[];
  warnings: readonly string[];
  valueMissing: boolean;
  tooShort: boolean;
  tooLong: boolean;
  patternMismatch: boolean;
  customError: boolean;
  source: 'check' | 'report' | 'submit' | 'input' | 'blur';
}

export interface WarTextAreaStrings {
  textAreaField?: string;
  textAreaResizeHandle?: string;
  textAreaResizeInstructions?: string;
  textAreaReset?: string;
  textAreaFocused?: string;
  textAreaDisabled?: string;
  textAreaReadOnly?: string;
  textAreaCount?: string;
  textAreaCountLimit?: string;
  textAreaCountMinimum?: string;
  textAreaCountRuleGrapheme?: string;
  textAreaCountRuleCodepoint?: string;
  textAreaCountRuleUtf16?: string;
  textAreaCountRuleByte?: string;
  textAreaLimitNear?: string;
  textAreaLimitReached?: string;
  textAreaSoftLimitExceeded?: string;
  textAreaWordsCount?: string;
  textAreaLinesCount?: string;
  textAreaReadingTimeZero?: string;
  textAreaReadingTimeUnderMinute?: string;
  textAreaReadingTimeMinutes?: string;
  textAreaRequired?: string;
  textAreaMinLength?: string;
  textAreaMaxLines?: string;
  textAreaMaxLinesExceeded?: string;
  textAreaMaxLineLength?: string;
  textAreaMaxLineLengthExceeded?: string;
  textAreaPatternMismatch?: string;
  textAreaBlocklistFlagged?: string;
  textAreaBlocklistRemoved?: string;
  textAreaValidating?: string;
  textAreaValidationFailed?: string;
  textAreaUndo?: string;
  textAreaRedo?: string;
  textAreaUndone?: string;
  textAreaRedone?: string;
  textAreaSuggestionsLabel?: string;
  textAreaSuggestionsAvailable?: string;
  textAreaMentionInserted?: string;
  textAreaEmojiButton?: string;
  textAreaEmojiPickerLabel?: string;
  textAreaEmojiSearchPlaceholder?: string;
  textAreaEmojiRecents?: string;
  textAreaEmojiSkinTone?: string;
  textAreaEmojiSkinToneDefault?: string;
  textAreaEmojiEmpty?: string;
  textAreaEmojiInserted?: string;
  textAreaSnippetsButton?: string;
  textAreaSnippetsMenuLabel?: string;
  textAreaSnippetPlaceholderHint?: string;
  textAreaSnippetInserted?: string;
  textAreaFindButton?: string;
  textAreaFindPlaceholder?: string;
  textAreaReplacePlaceholder?: string;
  textAreaFindPrevious?: string;
  textAreaFindNext?: string;
  textAreaFindCaseSensitive?: string;
  textAreaFindWholeWord?: string;
  textAreaReplaceOne?: string;
  textAreaReplaceAll?: string;
  textAreaFindClose?: string;
  textAreaFindCount?: string;
  textAreaFindNoMatches?: string;
  textAreaReplacedCount?: string;
  textAreaTabIndentHint?: string;
  textAreaTabEscapedHint?: string;
  textAreaPasteCleaned?: string;
  textAreaPasteTruncated?: string;
  textAreaDropHint?: string;
  textAreaDropFileButton?: string;
  textAreaDropUnsupportedType?: string;
  textAreaDropTooLarge?: string;
  textAreaDropInserted?: string;
  textAreaDropReadFailed?: string;
  textAreaDictationStart?: string;
  textAreaDictationStop?: string;
  textAreaDictationListening?: string;
  textAreaDictationPermissionDenied?: string;
  textAreaDictationNoSpeech?: string;
  textAreaDictationNoMic?: string;
  textAreaDictationError?: string;
  textAreaSpeakStart?: string;
  textAreaSpeakStop?: string;
  textAreaSpeakSpeaking?: string;
  textAreaSpeakError?: string;
  textAreaClearButton?: string;
  textAreaCleared?: string;
  textAreaCopyButton?: string;
  textAreaCopied?: string;
  textAreaCopyFailed?: string;
  textAreaFullscreenEnter?: string;
  textAreaFullscreenExit?: string;
  textAreaFullscreenDialog?: string;
  textAreaToolbarLabel?: string;
  textAreaToolbarHeaderLabel?: string;
  textAreaToolbarFooterLabel?: string;
  textAreaSendButton?: string;
  textAreaAttachButton?: string;
  textAreaRemoveAttachment?: string;
  textAreaChatHintEnter?: string;
  textAreaChatHintModEnter?: string;
  textAreaChatSent?: string;
  textAreaAttachmentsLabel?: string;
  textAreaDraftSaved?: string;
  textAreaDraftRestored?: string;
  textAreaDraftRestoredBanner?: string;
  textAreaDraftConflictBanner?: string;
  textAreaDraftRestoreButton?: string;
  textAreaDraftClearButton?: string;
  textAreaDraftCleared?: string;
  textAreaDraftSaveFailed?: string;
  textAreaSaveUnsaved?: string;
  textAreaSaveSaving?: string;
  textAreaSaveSavedJustNow?: string;
  textAreaSaveSavedSecondsAgo?: string;
  textAreaSaveSavedMinutesAgo?: string;
  textAreaSaveSavedAt?: string;
  textAreaSaveError?: string;
  textAreaSaveRetry?: string;
  textAreaAttachmentsLimitReached?: string;
  textAreaAttachmentTooLarge?: string;
  textAreaAttachmentUnsupportedType?: string;
  textAreaAttachmentUploadFailed?: string;
  textAreaAttachmentAltButton?: string;
  textAreaAttachmentAltLabel?: string;
  textAreaAttachmentAltPlaceholder?: string;
  textAreaAttachmentAltSaved?: string;
  textAreaImageDefaultAlt?: string;
  textAreaImagePasted?: string;
  textAreaAnnotationsLabel?: string;
  textAreaAnnotationAddButton?: string;
  textAreaAnnotationPlaceholder?: string;
  textAreaAnnotationSubmit?: string;
  textAreaAnnotationCancel?: string;
  textAreaAnnotationReplyPlaceholder?: string;
  textAreaAnnotationReplySubmit?: string;
  textAreaAnnotationResolve?: string;
  textAreaAnnotationReopen?: string;
  textAreaAnnotationResolved?: string;
  textAreaAnnotationClose?: string;
  textAreaAnnotationMarkerLabel?: string;
  textAreaAnnotationAdded?: string;
  textAreaVersionsButton?: string;
  textAreaVersionsLabel?: string;
  textAreaVersionsSave?: string;
  textAreaVersionsRestore?: string;
  textAreaVersionsCompare?: string;
  textAreaVersionsEmpty?: string;
  textAreaVersionsClose?: string;
  textAreaVersionRestored?: string;
  textAreaDiffSummary?: string;
  textAreaDiffAddedLabel?: string;
  textAreaDiffRemovedLabel?: string;
  textAreaCollaboratorsLabel?: string;
  textAreaRemoteEditedBy?: string;
  textAreaRemoteUpdated?: string;
  textAreaTransformButton?: string;
  textAreaTransformLoading?: string;
  textAreaTransformPreviewTitle?: string;
  textAreaTransformApply?: string;
  textAreaTransformDiscard?: string;
  textAreaTransformUndo?: string;
  textAreaTransformApplied?: string;
  textAreaTransformError?: string;
  textAreaImportButton?: string;
  textAreaExportButton?: string;
  textAreaEncodingLabel?: string;
  textAreaLineEndingLabel?: string;
  textAreaImportLargeWarning?: string;
  textAreaImportSuccess?: string;
  textAreaImportError?: string;
  textAreaExportSuccess?: string;
  textAreaExportError?: string;
  textAreaRecentValuesButton?: string;
  textAreaRecentValuesMenuLabel?: string;
  textAreaRecentValuesEmpty?: string;
  textAreaRecentValuesClear?: string;
  textAreaRecentValuesCleared?: string;
  textAreaRecentValueSelected?: string;
  textAreaTabWrite?: string;
  textAreaTabPreview?: string;
  textAreaPreviewEmpty?: string;
  textAreaPreviewRegion?: string;
  textAreaPromptsLabel?: string;
  textAreaPromptSteps?: string;
  textAreaPromptExpected?: string;
  textAreaPromptActual?: string;
  textAreaPromptEnvironment?: string;
  textAreaPromptCompleted?: string;
  textAreaPromptPending?: string;
  textAreaSmsSegments?: string;
  textAreaSmsRemaining?: string;
  textAreaSmsEncodingWarning?: string;
  textAreaEmailInsertSignature?: string;
  textAreaEmailSignatureInserted?: string;
  textAreaEmailQuotedToggle?: string;
  textAreaEmailEmptyGuard?: string;
  textAreaReviewRatingLabel?: string;
  textAreaReviewStarLabel?: string;
  textAreaReviewTagsLabel?: string;
  textAreaReviewTagQuality?: string;
  textAreaReviewTagValue?: string;
  textAreaReviewTagEasyToUse?: string;
  textAreaReviewTagSupport?: string;
  textAreaReviewMinHint?: string;
  textAreaReviewMinMet?: string;
  textAreaNoteUntitled?: string;
  textAreaNotePreviewLabel?: string;
  textAreaLanguagesLabel?: string;
  textAreaLanguagesCompleteness?: string;
  textAreaCodeLanguageDefault?: string;
  textAreaBioPreviewLabel?: string;
  textAreaBioPreviewEmpty?: string;
  textAreaInlineEmpty?: string;
  textAreaInlineEditAria?: string;
  textAreaInlineSave?: string;
  textAreaInlineCancel?: string;
  textAreaInlineEditingAnnounce?: string;
  textAreaInlineSavedAnnounce?: string;
  textAreaInlineCanceledAnnounce?: string;
  textAreaDebugLabel?: string;
  textAreaLinesLabel?: string;
  textAreaTextAlternativeLabel?: string;
  textAreaNoChanges?: string;
  textAreaResizeDimensions?: string;
  textAreaResizeCancelled?: string;
  textAreaErrorPrefix?: string;
  textAreaWarningPrefix?: string;
  textAreaSuccessPrefix?: string;
  textAreaLimitWithin?: string;
  textAreaLimitNearShort?: string;
  textAreaLimitOverShort?: string;
  textAreaThemeLabel?: string;
  textAreaEmpty?: string;
  textAreaItemsCount?: string;
  textAreaDateLabel?: string;
  textAreaLocaleChanged?: string;
  textAreaExternalUpdateDeferred?: string;
  textAreaExternalUpdateApplied?: string;
  textAreaPortalLabel?: string;
  textAreaDataSummarized?: string;
  textAreaDataEmptySummary?: string;
  textAreaUpdatesPaused?: string;
  textAreaLazyLoading?: string;
  textAreaLazyFallback?: string;
  textAreaLazyRetry?: string;
  textAreaBoundaryErrorTitle?: string;
  textAreaBoundaryRetry?: string;
  textAreaBoundaryRecovered?: string;
  textAreaLoadingState?: string;
  textAreaEmptyGuidance?: string;
  textAreaPartialState?: string;
  textAreaInvalidDataGuidance?: string;
  textAreaDiagnosticsLabel?: string;
  textAreaDiagnosticsClear?: string;
  textAreaDiagnosticsReplay?: string;
}

interface ValidationSnapshot {
  charCount: number;
  wordCount: number;
  lineCount: number;
  ruleErrors: string[];
  visibleErrors: string[];
  warnings: string[];
  highlights: { start: number; end: number; kind: WarTextAreaHighlightKind }[];
  valueMissing: boolean;
  tooShort: boolean;
  tooLong: boolean;
  patternMismatch: boolean;
  customError: boolean;
  valid: boolean;
  nearLimit: boolean;
  atHardLimit: boolean;
  overSoftLimit: boolean;
  remainingToLimit: number | undefined;
  activeLimit: number | undefined;
}

const catalog = new Messages();
let nextId = 0;

const booleanDefaultTrue = {
  fromAttribute(value: string | null): boolean {
    if (value === null) return true;
    const norm = value.trim().toLowerCase();
    return norm !== 'false' && norm !== '0' && norm !== 'no';
  },
  toAttribute(value: boolean): string | null {
    return value ? null : 'false';
  },
};

const localizedNumberConverter = {
  fromAttribute(value: string | null): number | undefined {
    return parseLocalizedNumber(value);
  },
  toAttribute(value: number | undefined): string | null {
    return value === undefined ? null : String(value);
  },
};

const localizedRowsConverter = {
  fromAttribute(value: string | null): number {
    return parseLocalizedNumber(value) ?? DEFAULT_ROWS;
  },
  toAttribute(value: number): string {
    return String(value);
  },
};

/**
 * Multi-line text input with configurable rows, auto-grow, resize handle,
 * controlled mode, programmatic control, floating label, limits, counters,
 * validation, async checks, warnings, and accessibility.
 * @tag war-text-area
 * @attr {string} value - Current text value.
 * @attr {string} default-value - Initial value restored by `reset()`.
 * @attr {string} name - Form field name.
 * @attr {string} label - Visible label linked to the inner textarea.
 * @attr {boolean} floating-label - Floats the label when focused or non-empty.
 * @attr {'above' | 'inside' | 'floating'} label-placement - Label position: `above`, `inside`, or `floating`.
 * @attr {string} placeholder - Hint text shown when empty.
 * @attr {number} rows - Visible row count (defaults to `3`).
 * @attr {number} min-rows - Minimum visible rows.
 * @attr {number} max-rows - Maximum rows when `auto-grow` is enabled.
 * @attr {boolean} auto-grow - Automatically grows with content up to `max-rows`.
 * @attr {'vertical' | 'horizontal' | 'both' | 'none'} resize - Resize handle direction.
 * @attr {string} min-height - Minimum box height (CSS length, e.g. `80px`).
 * @attr {string} max-height - Maximum box height (CSS length, e.g. `320px`).
 * @attr {string} min-width - Minimum box width (CSS length, e.g. `160px`).
 * @attr {string} max-width - Maximum box width (CSS length, e.g. `480px`).
 * @attr {number} cols - Fixed character column width; omit for fluid container width.
 * @attr {'soft' | 'hard' | 'off'} wrap - Line wrapping mode (`soft`, `hard`, or `off`).
 * @attr {boolean} disabled - Disables interaction and form submission.
 * @attr {boolean} readonly - Prevents editing while remaining focusable and selectable.
 * @attr {string} disabled-reason - Explanatory text shown when disabled.
 * @attr {string} readonly-reason - Explanatory text shown when read-only.
 * @attr {string} font-family - Font preset (`sans`, `serif`, `mono`) or CSS font stack.
 * @attr {string} font-size - Font size preset (`sm`, `md`, `lg`) or CSS size.
 * @attr {string} line-height - Line height preset (`tight`, `normal`, `relaxed`) or CSS line-height.
 * @attr {boolean} controlled - Host owns `value`; user edits emit cancelable input requests.
 * @attr {boolean} autofocus - Focuses the textarea when connected.
 * @attr {boolean} select-on-focus - Selects all text when the textarea receives focus.
 * @attr {number} selection-start - Start index of the current text selection.
 * @attr {number} selection-end - End index of the current text selection.
 * @attr {number} max-length - Maximum length enforced on input and counted in the counter.
 * @attr {boolean} show-count - Displays live character counter.
 * @attr {'grapheme' | 'codepoint' | 'utf16' | 'byte'} count-mode - Character counting unit.
 * @attr {number} warn-threshold - Fraction (`0`..`1`) or percentage of limit that triggers near-limit warning.
 * @attr {boolean} show-words - Displays live word count and reading time.
 * @attr {boolean} show-lines - Displays live logical line count.
 * @attr {boolean} required - Requires non-whitespace text for form validity.
 * @attr {number} min-length - Minimum character count required.
 * @attr {number} soft-limit - Soft character limit that warns and highlights overflow without blocking.
 * @attr {number} hard-limit - Hard character limit that blocks extra input.
 * @attr {number} max-lines - Maximum logical lines allowed.
 * @attr {number} max-line-length - Maximum characters per logical line.
 * @attr {'block' | 'flag'} line-limit-mode - Whether excess lines/line length are blocked or flagged.
 * @attr {string} pattern - Regular expression pattern matched against the whole text.
 * @attr {string} pattern-message - Custom error message when `pattern` fails.
 * @attr {string} blocklist - Comma-separated or array list of forbidden words or characters.
 * @attr {boolean} sanitize-blocklist - Removes blocklisted terms automatically instead of only flagging.
 * @attr {string} blocklist-message - Custom error message when blocklisted terms are found.
 * @attr {string} error - External error message shown below the field.
 * @attr {string} hint - Helper text shown below the field.
 * @attr {string} success - Success message shown below the field when valid.
 * @attr {string} warn - Non-blocking warning message shown below the field.
 * @attr {'input' | 'blur' | 'submit' | 'always'} validate-on - Timing rule for displaying validation errors.
 * @attr {number} debounce - Debounce delay in milliseconds for `asyncValidator`.
 * @attr {boolean} touched - True after the user blurs the textarea; cleared on `reset()`.
 * @attr {string} aria-label - Accessible name when no visible label is provided.
 * @attr {string} aria-labelledby - ID reference(s) for accessible name.
 * @attr {string} locale - BCP 47 locale tag for built-in strings.
 * @attr {number} history-limit - Maximum undo steps retained (default `100`).
 * @attr {boolean} history-controls - Renders undo and redo toolbar buttons.
 * @attr {'record' | 'preserve' | 'reset'} history-programmatic - How programmatic `setValue()` interacts with undo history.
 * @attr {string} triggers - Trigger characters or configs for mentions and tags.
 * @attr {boolean} emoji-picker - Enables the emoji/symbol picker and `:shortcode:` replacement.
 * @attr {number} emoji-skin-tone - Fitzpatrick skin tone index (`0`..`5`).
 * @attr {boolean} find-enabled - Enables the find and replace toolbar toggle and `Ctrl/Cmd+F` shortcut.
 * @attr {boolean} shortcuts - Enables quick markdown/plain-text formatting shortcuts (`Ctrl/Cmd+B`, `I`, `E`, `K`, `]`, `[`).
 * @attr {boolean} continue-lists - Continues markdown lists and blockquotes on `Enter`.
 * @attr {'focus' | 'indent'} tab-behavior - Whether `Tab` moves focus (`focus`, default) or inserts a tab (`indent`).
 * @attr {boolean} spellcheck - Browser spellcheck toggle (`true` or `false`).
 * @attr {boolean} autocorrect - Browser autocorrect setting (`on`/`true` or `off`/`false`).
 * @attr {'off' | 'none' | 'sentences' | 'words' | 'characters'} autocapitalize - Browser autocapitalize setting.
 * @attr {string} autocomplete - Browser autocomplete hint.
 * @attr {boolean} code-mode - Applies code-friendly defaults (`spellcheck=false`, `autocorrect="off"`, `autocapitalize="off"`, `autocomplete="off"`).
 * @attr {boolean} drop-text - Accepts dragged plain text dropped into the field.
 * @attr {string} accept-files - Comma-separated extensions or MIME types accepted on drop or file pick.
 * @attr {number} max-drop-file-size - Maximum dropped file size in bytes (default `1048576`).
 * @attr {boolean} typography - Converts straight quotes, `--`, and `...` into typographic characters.
 * @attr {string} typography-locale - Optional locale override for smart quote characters.
 * @attr {boolean} dictation - Enables voice dictation control when supported by the browser.
 * @attr {boolean} read-aloud - Enables read-aloud control when supported by the browser.
 * @attr {'sm' | 'md' | 'lg'} size - Field size preset (`sm`, `md`, `lg`).
 * @attr {'comfortable' | 'compact'} density - Vertical and control spacing density.
 * @attr {'outlined' | 'filled' | 'underline' | 'borderless'} variant - Visual surface and border style.
 * @attr {string} toolbar - Data-driven toolbar items or configuration (`header`, `footer`, `both`, or JSON).
 * @attr {'header' | 'footer' | 'both'} toolbar-position - Toolbar placement above, below, or on both edges.
 * @attr {boolean} clearable - Shows a clear button when text is non-empty and editable.
 * @attr {boolean} copy-button - Shows a copy button with clipboard feedback when text is non-empty.
 * @attr {'auto' | 'styled' | 'native' | 'hidden'} scrollbar - Scrollbar styling and overflow cue behavior.
 * @attr {boolean} fullscreen - Enables the expand-to-fullscreen editor button.
 * @attr {boolean} fullscreen-open - Opens or closes the fullscreen modal editor.
 * @attr {boolean} line-numbers - Shows synchronized decorative line numbers in a gutter.
 * @attr {string} highlight - Syntax highlighting preset (`query`, `mentions`, `markdown`) or JSON rules.
 * @attr {string} send-on-enter - Enter behavior (`enter`, `mod-enter`, `ctrl-enter`, `meta-enter`, `shift-enter`, `none`).
 * @attr {boolean} clear-on-send - Clears draft and attachments after an uncanceled `war-text-area-send`.
 * @attr {boolean | number} autosave - Auto-saves drafts at an interval (default 1000ms when `true`).
 * @attr {string} draft-key - Storage key for persisting and restoring drafts.
 * @attr {'idle' | 'unsaved' | 'saving' | 'saved' | 'error'} save-state - External save status shown in the indicator.
 * @attr {number | string} saved-at - Timestamp for the last successful save.
 * @attr {boolean} attachable - Enables file attachments and previews outside chat mode.
 * @attr {number} max-files - Maximum number of attached files allowed.
 * @attr {number} max-file-size - Maximum size per attachment in bytes.
 * @attr {boolean | 'attachment' | 'inline'} paste-images - Accepts pasted clipboard images as attachments or inline markers.
 * @attr {number} max-images - Maximum number of pasted/attached images.
 * @attr {boolean} annotatable - Enables adding comments/annotations on selected text.
 * @attr {boolean} version-history - Enables the revision history and local diff viewer.
 * @attr {number} max-versions - Maximum number of saved versions retained locally.
 * @attr {boolean} import-export - Shows local file import and export controls with encoding options.
 * @attr {'utf-8' | 'utf-16le' | 'iso-8859-1'} default-encoding - Default character encoding for import/export.
 * @attr {'lf' | 'crlf'} default-line-ending - Default line ending mode for import/export.
 * @attr {number} import-large-file-warn-bytes - File size threshold in bytes for displaying a large-file warning on import.
 * @attr {boolean} recent-values - Opt-in per-field history of recent values stored locally.
 * @attr {number} max-recent-values - Maximum number of recent field values retained.
 * @attr {boolean} sensitive - Disables local persistence for drafts and recent values.
 * @attr {'text' | 'trimmed' | 'json' | 'lines' | 'file'} submit-as - Form submission payload format.
 * @attr {boolean} preview - Enables Write/Preview tabs for markdown comments.
 * @attr {string} prompts - JSON array of prompt/checklist items for ticket/review patterns.
 * @attr {string} signature - Optional email signature inserted in email pattern mode.
 * @attr {string} quoted-text - Optional quoted thread text preserved in email pattern mode.
 * @attr {boolean} send-guard - Guards against sending empty messages in email pattern mode.
 * @attr {number} rating - Active star rating in review pattern mode.
 * @attr {number} max-rating - Maximum rating stars in review pattern mode.
 * @attr {string} review-tags - Comma-separated or JSON array of selectable review tags.
 * @attr {string} selected-tags - Comma-separated or JSON array of selected review tags.
 * @attr {boolean} derive-title - Enables deriving title and summary from note text.
 * @attr {string} languages - Comma-separated or JSON array of languages for multi-language editing.
 * @attr {string} active-language - Currently active language code in multi-language editing.
 * @attr {string} translations - JSON object mapping language codes to translated text.
 * @attr {string} code-language - Language label badge displayed in code pattern mode.
 * @attr {boolean} editing - Active edit state when using `pattern="inline"`.
 * @attr {string} empty-text - Placeholder text shown in inline display mode when empty.
 * @attr {boolean} testing - Enables optional live debug state panel for testing and diagnostics.
 * @attr {string} aria-describedby - ID reference(s) for external accessible description.
 * @attr {boolean} hide-label - Visually hides the linked label while keeping it accessible to screen readers.
 * @attr {'off' | 'brief' | 'verbose'} announce-level - Screen-reader announcement verbosity (`off`, `brief`, or `verbose`).
 * @attr {'hidden' | 'assistive' | 'visible'} text-alternative - Visibility of the readable text alternative (`hidden`, `assistive`, or `visible`).
 * @attr {boolean} line-semantics - Exposes semantic line items with `aria-posinset` and `aria-setsize`.
 * @attr {boolean} pointer-disabled - Disables pointer-only drag/hover interactions to test keyboard/button parity.
 * @attr {string} tooltip - Tooltip details shown on focus, hover, and `F1`/`Alt+H` key press.
 * @attr {number} tooltip-delay - Delay in milliseconds before showing hover tooltip.
 * @attr {boolean} show-on-focus - Whether tooltip appears on keyboard focus (defaults to `true`).
 * @attr {boolean} show-on-hover - Whether tooltip appears on pointer hover (defaults to `true`).
 * @attr {boolean} forced-colors - Previews high-contrast forced-colours styling.
 * @attr {'auto' | 'reduce' | 'full'} motion - Motion preference (`auto`, `reduce`, or `full`).
 * @attr {boolean} touch-targets - Enlarges interactive targets to at least 44px for touch and magnification.
 * @attr {'light' | 'dark' | 'auto' | 'high-contrast'} theme - Explicit visual theme (`light`, `dark`, `auto`, or `high-contrast`).
 * @attr {string} tokens - JSON object or CSS custom-property dictionary overriding `--war-text-area-*` tokens.
 * @attr {string} brand - Brand hex color or JSON brand theme configuration (`{ color, radius, font, scheme }`).
 * @attr {string} palette - Built-in (`blues`, `orange-blue`, `okabe-ito`, `brand`) or custom palette.
 * @attr {'auto' | 'accessible' | 'sequential' | 'diverging' | 'categorical'} color-scale - Palette scale mode for limit and text indicators.
 * @attr {number} font-scale - Multiplier (`0.5` to `3`) scaling typography tokens in `rem`.
 * @attr {string} nonce - CSP nonce used when falling back to `<style>` elements and strict CSP mode.
 * @attr {boolean} strict-csp - Avoids inline `style` attributes on internal markup for strict Content Security Policies.
 * @attr {string} date - Optional ISO date string or timestamp formatted using `locale`, `dateFormat`, `calendar`, and `time-zone`.
 * @attr {string} calendar - Calendar system for formatted dates (e.g. `gregory`, `islamic-umalqura`, `japanese`, `hebrew`).
 * @attr {string} time-zone - IANA time zone for formatted dates (e.g. `UTC`, `Asia/Riyadh`).
 * @attr {'isolate' | 'plaintext' | 'none'} bidi - Bidirectional isolation mode (`isolate`, `plaintext`, or `none`).
 * @attr {boolean} isolate - Isolates mixed-direction labels and values (defaults to `true`).
 * @attr {string} numbering-system - Numbering system for displayed digits (e.g. `arab`, `deva`, `latn`).
 * @attr {string} currency - ISO 4217 currency code for localized currency display.
 * @attr {string} unit - Measurement unit identifier for localized unit display (e.g. `kilometer`, `kilogram`, `celsius`).
 * @attr {'metric' | 'imperial'} unit-system - Preferred measurement unit system (`metric` or `imperial`).
 * @attr {number} abbreviate - Maximum grapheme length for abbreviated labels while preserving full titles.
 * @attr {boolean} pseudo-locale - Enables expanded pseudo-locale rendering for overflow and untranslated-text QA.
 * @attr {'horizontal-tb' | 'vertical-rl' | 'vertical-lr'} writing-mode - Writing mode for labels and tall/vertical scripts.
 * @attr {boolean} defer-external-updates - Defers outside `value` changes while the textarea is focused/composing.
 * @attr {string} container - CSS selector or `HTMLElement` container where popups portal.
 * @attr {string} tag-prefix - Tag prefix for micro-frontend scoped registration.
 * @attr {number} render-budget - Target frame budget in milliseconds (default `16`).
 * @attr {number} max-points - Maximum characters/lines rendered in auxiliary layers before sampling or windowing.
 * @attr {'none' | 'head-tail' | 'stride' | 'summary'} sampling - Large-data sampling strategy (`none`, `head-tail`, `stride`, or `summary`).
 * @attr {boolean} windowing - Windows auxiliary layers around the active caret/viewport for large inputs.
 * @attr {boolean} animate - Enables subtle animations on incremental updates unless reduced motion is active.
 * @attr {boolean} paused - Pauses incremental update processing and animations.
 * @attr {boolean} lazy-parts - Defers heavy auxiliary parts until the host is visible or interacted with.
 * @attr {boolean} shared-observers - Shares `ResizeObserver` and `IntersectionObserver` across instances (default `true`).
 * @attr {boolean} lazy - Loads rarely used feature modules on demand via dynamic `import()`.
 * @attr {string} empty-message - Designed empty-state guidance message shown when empty.
 * @attr {boolean} loading - Displays an accessible loading state and announces status.
 * @attr {boolean} partial - Displays an accessible partial-data notice while more content loads.
 * @attr {string} partial-message - Custom message shown in `partial` state.
 * @attr {boolean} invalid - Marks data as invalid and displays recovery guidance.
 * @attr {string} invalid-message - Custom guidance shown when `invalid` is active or bad input is detected.
 * @attr {'auto' | 'observer' | 'compact' | 'none'} resize-mode - Container responsiveness mode.
 * @attr {string} min-size - Minimum container dimensions (e.g. `'280px'` or `'280px 120px'`) before compact layout engages.
 * @attr {boolean} test-hooks - Enables `data-testid` propagation and local `eventLog` recording (can be disabled in production).
 * @attr {string} fixed-locale - Fixed BCP-47 locale override for deterministic cross-environment formatting.
 * @attr {boolean} diagnostics-panel - Shows the local, keyboard-operable diagnostics panel (off by default).
 * @prop {() => number} clock - Optional deterministic clock callback returning epoch milliseconds.
 * @prop {(feature: string) => Promise<unknown>} featureLoader - Optional custom dynamic loader hook for lazy features.
 * @prop {Intl.NumberFormatOptions} numberFormat - Options passed to `Intl.NumberFormat` for localized counts.
 * @prop {Intl.DateTimeFormatOptions} dateFormat - Options passed to `Intl.DateTimeFormat` for dates and timestamps.
 * @prop {Record<string, unknown>} messages - Per-instance message catalog overrides (plain, plural, or select templates).
 * @prop {unknown} messageFormat - Plural or select message template formatting the primary count readout.
 * @prop {Intl.PluralRulesOptions} pluralRules - Options passed to `Intl.PluralRules` for plural category selection.
 * @prop {Intl.CollatorOptions} collator - Options passed to `Intl.Collator` for `sortLabels()`.
 * @slot label - Optional custom label markup replacing the `label` string.
 * @slot tooltip - Optional custom tooltip markup replacing the `tooltip` string.
 * @slot empty - Optional custom empty-state markup displayed when the field is empty.
 * @slot prefix - Leading icon, text, or control placed before the textarea.
 * @slot suffix - Trailing icon, text, or action button placed after the textarea.
 * @slot header - Optional custom content rendered in the header toolbar area.
 * @slot footer - Optional custom content rendered in the footer toolbar area.
 * @slot actions - Optional corner action buttons (e.g., send or attach).
 * @fires {CustomEvent<{value:string;previousValue:string;programmatic:boolean;source:string}>} war-change - Fired when the field value changes for framework two-way binding. Detail: `{ value, previousValue, programmatic, source }`.
 * @fires war-text-area-clear - Fired when `clear()` clears the text. Detail: `{ previousValue }`.
 * @fires war-text-area-copy - Fired after a copy attempt. Detail: `{ value, success, error }`.
 * @fires war-text-area-fullscreen - Fired when fullscreen editor opens or closes. Detail: `{ open }`.
 * @fires war-text-area-toolbar-action - Fired when a data toolbar item is activated. Detail: `{ id, item, position }`.
 * @fires war-text-area-send - Cancelable event fired when sending in chat mode or via `send()`. Detail: `{ value, attachments, trigger }`.
 * @fires war-text-area-attachments-change - Fired when chat attachments change. Detail: `{ attachments }`.
 * @fires war-text-area-input - Fired on every text edit. Detail: `{ value, previousValue, programmatic, source }`.
 * @fires war-text-area-change - Fired on commit, programmatic `setValue()`, or `reset()`. Detail: `{ value, previousValue, programmatic, source }`.
 * @fires war-text-area-focus - Fired when the textarea receives focus. Detail: `{ value }`.
 * @fires war-text-area-blur - Fired when the textarea loses focus. Detail: `{ value }`.
 * @fires war-text-area-select - Fired when the caret or selection changes. Detail: `{ selectionStart, selectionEnd, selectedText }`.
 * @fires war-text-area-reset - Fired when `reset()` is called. Detail: `{ value, previousValue }`.
 * @fires war-text-area-resize - Fired when resized via the handle. Detail: `{ width, height }`.
 * @fires war-text-area-validate - Fired when validation status changes. Detail: `{ valid, errors, warnings, dirty, touched, pristine, validating }`.
 * @fires war-text-area-history - Fired when undo or redo executes. Detail: `{ action, value, canUndo, canRedo }`.
 * @fires war-text-area-mention-query - Fired when a mention trigger query updates. Detail: `{ trigger, query }`.
 * @fires war-text-area-mention-select - Fired when a mention suggestion is inserted. Detail: `{ trigger, item, insertedText, start, end, data }`.
 * @fires war-text-area-emoji-select - Fired when an emoji or symbol is inserted. Detail: `{ emoji, name, shortcode }`.
 * @fires war-text-area-snippet-insert - Fired when a snippet template is inserted. Detail: `{ snippet, placeholderCount }`.
 * @fires war-text-area-find - Fired when find matches update. Detail: `{ query, count, currentIndex }`.
 * @fires war-text-area-replace - Fired when find-and-replace modifies text. Detail: `{ query, replacement, count }`.
 * @fires war-text-area-paste - Fired when `pasteRules` processes pasted text. Detail: `{ rawLength, cleanedLength, changed, truncated }`.
 * @fires war-text-area-drop - Fired when text or a file is dropped or picked. Detail: `{ kind, text, fileName, size }`.
 * @fires war-text-area-dictation - Fired when dictation state or transcript updates. Detail: `{ state, transcript, error }`.
 * @fires war-text-area-speak - Fired when read-aloud state changes. Detail: `{ state }`.
 * @fires war-text-area-invalid - Cancelable event fired when validation fails in `checkValidity()` or `reportValidity()`. Detail: `{ valid, errors, warnings, valueMissing, tooShort, tooLong, patternMismatch, customError, source }`.
 * @fires war-text-area-draft-save - Fired after saving a draft. Detail: `{ key, value, savedAt, success, error }`.
 * @fires war-text-area-draft-restore - Fired when a draft is restored. Detail: `{ key, value, savedAt, conflict }`.
 * @fires war-text-area-draft-clear - Fired when a stored draft is cleared. Detail: `{ key }`.
 * @fires war-text-area-save-retry - Fired when the user clicks retry on a save error. Detail: `{ value }`.
 * @fires war-text-area-attachment-error - Fired when an attachment violates limits or fails upload. Detail: `{ reason, fileName, size, limit, message }`.
 * @fires war-text-area-image-paste - Fired when a clipboard image is pasted. Detail: `{ attachment, mode, inlineMarker }`.
 * @fires war-text-area-annotations-change - Fired when annotations list changes. Detail: `{ annotations }`.
 * @fires war-text-area-annotation-select - Fired when an annotation thread is opened. Detail: `{ annotation }`.
 * @fires war-text-area-annotation-reply - Fired when a reply is added to an annotation. Detail: `{ annotationId, reply, annotations }`.
 * @fires war-text-area-version-save - Fired when a revision snapshot is saved. Detail: `{ version, versions }`.
 * @fires war-text-area-version-restore - Fired when a revision is restored. Detail: `{ version, previousValue }`.
 * @fires war-text-area-remote-change - Fired when a remote collaboration edit is applied. Detail: `{ change, value, previousValue, selectionStart, selectionEnd }`.
 * @fires war-text-area-mentions-change - Fired when resolved mentions list changes. Detail: `{ mentions, ids }`.
 * @fires war-text-area-transform - Fired when a transform/translate hook completes or applies. Detail: `{ action, originalText, transformedText, applied, error }`.
 * @fires war-text-area-import - Fired when a local text file is imported. Detail: `{ fileName, size, encoding, lineEnding, warning }`.
 * @fires war-text-area-export - Fired when text is exported to a local file. Detail: `{ fileName, encoding, lineEnding, size }`.
 * @fires war-text-area-recent-select - Fired when a recent field value is selected. Detail: `{ value }`.
 * @fires war-text-area-recent-clear - Fired when per-field recent values are cleared. Detail: `{ key }`.
 * @fires war-text-area-preview-change - Fired when switching between Write and Preview tabs. Detail: `{ mode }`.
 * @fires war-text-area-sms-change - Fired when SMS segment count or encoding updates. Detail: `{ analysis }`.
 * @fires war-text-area-send-blocked - Fired when email send guard blocks an empty message. Detail: `{ reason, message }`.
 * @fires war-text-area-review-change - Fired when combined review rating, tags, or text changes. Detail: `{ rating, tags, text, complete }`.
 * @fires war-text-area-note-change - Fired when derived note title or summary updates. Detail: `{ title, summary, body }`.
 * @fires war-text-area-language-change - Fired when active translation language tab changes. Detail: `{ language, previousLanguage }`.
 * @fires war-text-area-translations-change - Fired when multi-language translations map updates. Detail: `{ activeLanguage, translations, completedCount, totalCount }`.
 * @fires war-text-area-inline-save - Fired when inline edit saves. Detail: `{ value, previousValue }`.
 * @fires war-text-area-inline-cancel - Fired when inline edit cancels. Detail: `{ value }`.
 * @fires war-text-area-keydown - Fired on keydown with matched keymap action metadata.
 * @fires war-text-area-announce - Fired when grouped announcements flush to the live region.
 * @fires war-text-area-change-summary - Fired when `describeChanges()` produces a change summary.
 * @fires war-text-area-localechange - Fired when the active resolved locale or direction changes at run time. Detail: `{ locale, previous, direction }`.
 * @fires war-text-area-perf - Fired when a render exceeds `renderBudget`. Detail: `{ metrics, overBudget }`.
 * @fires war-text-area-incremental-update - Fired when an incremental update is applied or queued. Detail: `{ value, previousValue, changedStart, changedEnd, reusedElements, animated, paused }`.
 * @fires war-text-area-feature-load - Fired when a lazy feature starts loading, completes, or falls back. Detail: `{ feature, status, error }`.
 * @fires war-text-area-error - Fired when an error boundary captures a failure in a host callback, formatter, or adapter. Detail: `{ source, message, recoverable, retryCount, lastGoodValue }`.
 * @fires war-text-area-retry - Fired when `retry()` attempts recovery from a boundary error. Detail: `{ source, retryCount, recovered }`.
 * @fires war-text-area-container-resize - Fired when container size or responsive tier changes. Detail: `{ width, height, tier, hidden }`.
 * @csspart base - Outer field wrapper.
 * @csspart label - Linked `<label>` element.
 * @csspart container - Box wrapping the textarea and resize handle.
 * @csspart toolbar - Optional editing tools bar (undo/redo, emoji, snippets, find, file, speech).
 * @csspart undo-button - Undo action button.
 * @csspart redo-button - Redo action button.
 * @csspart emoji-button - Toggle button for emoji and symbol picker.
 * @csspart emoji-picker - Popover panel for emojis, recents, and skin tones.
 * @csspart emoji-search - Search input inside the emoji picker.
 * @csspart emoji-recents - Recent emojis strip inside the emoji picker.
 * @csspart emoji-option - Individual emoji or symbol button.
 * @csspart snippets-button - Toggle button for templates and snippets menu.
 * @csspart snippets-menu - Popover menu listing templates and snippets.
 * @csspart snippet-option - Individual snippet menu item.
 * @csspart find-button - Toggle button for find and replace bar.
 * @csspart find-bar - Find and replace bar.
 * @csspart find-input - Search query input in the find bar.
 * @csspart replace-input - Replacement input in the find bar.
 * @csspart find-count - Match counter readout in the find bar.
 * @csspart find-prev - Previous match button.
 * @csspart find-next - Next match button.
 * @csspart replace-one - Replace current match button.
 * @csspart replace-all - Replace all matches button.
 * @csspart file-button - Accessible file-picker alternative for dropped files.
 * @csspart dictation-button - Dictation toggle button when supported.
 * @csspart speak-button - Read-aloud toggle button when supported.
 * @csspart mention-list - Combobox listbox popup for mention/tag suggestions.
 * @csspart mention-option - Individual mention/tag option.
 * @csspart textarea-wrapper - Relative wrapper around the highlight backdrop and native textarea.
 * @csspart backdrop - Highlight overlay behind the textarea for overflow, pattern, blocklist, and find markers.
 * @csspart textarea - Native `<textarea>` element.
 * @csspart resize-handle - Interactive pointer and keyboard resize handle.
 * @csspart footer - Container below the box holding messages and counters.
 * @csspart messages - Container for error, warning, success, busy, and hint messages.
 * @csspart error - Error message text.
 * @csspart warning - Non-blocking warning message text.
 * @csspart success - Success message text.
 * @csspart hint - Helper text.
 * @csspart tab-hint - Visible keyboard hint when `tab-behavior="indent"` or snippet placeholders are active.
 * @csspart busy - Busy indicator during async validation.
 * @csspart counter - Character, word, line, and reading-time counters.
 * @csspart reason - Disabled or read-only reason text.
 * @csspart field-row - Flex row wrapping prefix slot, gutter, textarea, suffix slot, and corner actions.
 * @csspart gutter - Decorative synchronized line-number and marker gutter.
 * @csspart gutter-line - Individual logical line row inside the gutter.
 * @csspart actions - Corner action buttons container (clear, copy, fullscreen, send, attach).
 * @csspart clear-button - Clear text button.
 * @csspart copy-button - Copy text button.
 * @csspart fullscreen-button - Expand to fullscreen editor button.
 * @csspart fullscreen-close - Close button inside the fullscreen dialog.
 * @csspart send-button - Chat send button.
 * @csspart attach-button - Chat attachment picker button.
 * @csspart attachments - List of pending chat attachments.
 * @csspart attachment-chip - Individual attachment chip.
 * @csspart scroll-fade-top - Top scroll overflow visual cue.
 * @csspart scroll-fade-bottom - Bottom scroll overflow visual cue.
 * @csspart footer-toolbar - Toolbar rendered below the editor.
 * @csspart toolbar-item - Data-driven toolbar button item.
 * @csspart chat-hint - Documented keyboard hint in chat pattern mode.
 * @csspart draft-bar - Draft restore or conflict notification bar.
 * @csspart draft-clear - Button to discard a restored or conflicting draft.
 * @csspart draft-restore - Button to apply a conflicting local draft.
 * @csspart save-indicator - Status badge showing saving, saved with timestamp, or error state.
 * @csspart save-retry - Retry button shown when save-state is error.
 * @csspart attachment-preview - Image thumbnail preview inside an attachment chip.
 * @csspart attachment-alt-button - Toggle button to edit alternative text for an image attachment.
 * @csspart attachment-alt-input - Input for editing alternative text on an image attachment.
 * @csspart annotation-add-button - Toolbar button to attach a comment to selected text.
 * @csspart annotation-composer - Inline composer for adding a new annotation.
 * @csspart annotation-markers - List of annotation markers below the field.
 * @csspart annotation-marker - Clickable marker button for an annotation.
 * @csspart annotation-thread - Open annotation thread with replies and resolve control.
 * @csspart annotation-reply - Individual reply inside an annotation thread.
 * @csspart annotation-reply-input - Input for replying to an annotation thread.
 * @csspart versions-button - Toolbar button to toggle the revision history panel.
 * @csspart versions-panel - Revision history and diff panel.
 * @csspart versions-list - List of saved document versions.
 * @csspart diff-view - Semantic diff view highlighting insertions and deletions.
 * @csspart diff-summary - Accessible summary of character additions and removals.
 * @csspart collaborators - Presence strip listing active remote collaborators.
 * @csspart remote-cursors - Backdrop layer rendering remote collaborator cursor flags.
 * @csspart remote-cursor - Remote collaborator cursor marker.
 * @csspart transform-button - Toolbar button to invoke host transform/translate hook.
 * @csspart transform-preview - Preview panel for host transform/translate output.
 * @csspart transform-apply - Button to apply the transform preview.
 * @csspart transform-discard - Button to discard the transform preview.
 * @csspart import-button - Toolbar button to import a local file.
 * @csspart export-button - Toolbar button to export text as a file.
 * @csspart encoding-select - Selector for import/export character encoding.
 * @csspart line-ending-select - Selector for import/export line endings.
 * @csspart recent-values-button - Toolbar button to open per-field recent values menu.
 * @csspart recent-values-menu - Menu listing recent field values.
 * @csspart recent-values-clear - Button to clear stored recent values.
 * @csspart pattern-tabs - Write/Preview tablist bar for comment preview mode.
 * @csspart comment-preview - Safe rendered comment preview panel.
 * @csspart ticket-prompts - Prompts and checklist region for ticket pattern mode.
 * @csspart sms-status - SMS encoding, segment count, and remaining character status bar.
 * @csspart sms-warning - Warning badge shown when SMS switches to UCS-2 encoding.
 * @csspart email-bar - Email composer controls bar (signature and quoted reply).
 * @csspart email-quoted - Collapsible quoted reply thread preview in email mode.
 * @csspart review-controls - Combined rating and tag selection controls in review mode.
 * @csspart note-preview - Derived auto-title and summary strip in note mode.
 * @csspart language-tabs - Multi-language switcher tabs with completeness marker.
 * @csspart code-language - Language label badge shown in code pattern mode.
 * @csspart bio-preview - Live profile bio preview with detected links.
 * @csspart inline-display - Clickable/focusable plain-text view in inline edit mode.
 * @csspart debug-panel - Optional live state debug inspector shown when `testing` is enabled.
 * @csspart tooltip - Accessible tooltip shown on focus, hover, or key toggle.
 * @csspart text-alternative - Readable text alternative summary block.
 * @csspart line-items - Semantic line-item list exposing `aria-posinset` and `aria-setsize`.
 * @csspart line - Individual line element (gutter line or semantic line item).
 * @csspart prefix - Prefix adornment wrapper.
 * @csspart suffix - Suffix adornment wrapper.
 * @csspart resize-grip - Visual resize grip indicator inside the resize handle.
 * @csspart empty-state - Custom empty-state slot wrapper when empty.
 * @csspart limit-meter - Palette-driven limit status meter with non-color cue.
 * @csspart date - Formatted date/calendar metadata display when `date` is provided.
 * @csspart data-summary - Summary banner reporting hidden characters/lines when large-data reduction is active.
 * @csspart loading-state - Accessible loading indicator shown when `loading` is active.
 * @csspart partial-state - Notice shown when `partial` data is active.
 * @csspart invalid-state - Invalid-data guidance block with next-step instructions.
 * @csspart error-boundary - Recoverable error boundary banner with retry control.
 * @csspart retry-button - Button triggering `retry()` inside the error boundary or lazy fallback.
 * @csspart lazy-placeholder - Polite loading placeholder for lazy-loaded features.
 * @csspart lazy-fallback - Fallback notice when a lazy-loaded feature fails offline or over network.
 * @csspart diagnostics-panel - Local-only keyboard-operable diagnostics panel.
 */
export class WarTextArea extends WarElement {
  static formAssociated = true;
  static development = false;

  static override properties = {
    value: { type: String },
    defaultValue: { type: String, attribute: 'default-value' },
    name: { type: String, reflect: true },
    label: { type: String },
    floatingLabel: { type: Boolean, attribute: 'floating-label', reflect: true },
    labelPlacement: { type: String, attribute: 'label-placement', reflect: true },
    placeholder: { type: String },
    rows: { converter: localizedRowsConverter },
    minRows: { converter: localizedNumberConverter, attribute: 'min-rows' },
    maxRows: { converter: localizedNumberConverter, attribute: 'max-rows' },
    autoGrow: { type: Boolean, attribute: 'auto-grow', reflect: true },
    resize: { type: String, reflect: true },
    minHeight: { type: String, attribute: 'min-height' },
    maxHeight: { type: String, attribute: 'max-height' },
    minWidth: { type: String, attribute: 'min-width' },
    maxWidth: { type: String, attribute: 'max-width' },
    cols: { converter: localizedNumberConverter },
    wrap: { type: String, reflect: true },
    disabled: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    disabledReason: { type: String, attribute: 'disabled-reason' },
    readOnlyReason: { type: String, attribute: 'readonly-reason' },
    fontFamily: { type: String, attribute: 'font-family' },
    fontSize: { type: String, attribute: 'font-size' },
    lineHeight: { type: String, attribute: 'line-height' },
    controlled: { type: Boolean, reflect: true },
    autofocus: { type: Boolean, reflect: true },
    selectOnFocus: { type: Boolean, attribute: 'select-on-focus' },
    selectionStart: { type: Number, attribute: 'selection-start' },
    selectionEnd: { type: Number, attribute: 'selection-end' },
    maxLength: { converter: localizedNumberConverter, attribute: 'max-length' },
    showCount: { type: Boolean, attribute: 'show-count', reflect: true },
    countMode: { type: String, attribute: 'count-mode', reflect: true },
    warnThreshold: { converter: localizedNumberConverter, attribute: 'warn-threshold' },
    showWords: { type: Boolean, attribute: 'show-words', reflect: true },
    showLines: { type: Boolean, attribute: 'show-lines', reflect: true },
    required: { type: Boolean, reflect: true },
    minLength: { converter: localizedNumberConverter, attribute: 'min-length' },
    softLimit: { converter: localizedNumberConverter, attribute: 'soft-limit' },
    hardLimit: { converter: localizedNumberConverter, attribute: 'hard-limit' },
    maxLines: { converter: localizedNumberConverter, attribute: 'max-lines' },
    maxLineLength: { converter: localizedNumberConverter, attribute: 'max-line-length' },
    lineLimitMode: { type: String, attribute: 'line-limit-mode', reflect: true },
    pattern: { type: String },
    patternMessage: { type: String, attribute: 'pattern-message' },
    validators: { attribute: false },
    blocklist: {
      converter: {
        fromAttribute(value: string | null): readonly string[] {
          if (!value) return [];
          const trimmed = value.trim();
          if (trimmed.startsWith('[')) {
            try {
              const parsed: unknown = JSON.parse(trimmed);
              if (Array.isArray(parsed)) return parsed.map(String);
            } catch {
              // Fall back to comma-separated parsing.
            }
          }
          return trimmed
            .split(',')
            .map((part) => part.trim())
            .filter(Boolean);
        },
      },
    },
    sanitizeBlocklist: {
      type: Boolean,
      attribute: 'sanitize-blocklist',
      reflect: true,
    },
    blocklistMessage: { type: String, attribute: 'blocklist-message' },
    error: { type: String },
    hint: { type: String },
    success: { type: String },
    warn: { type: String },
    warnRules: { attribute: false },
    validateOn: { type: String, attribute: 'validate-on', reflect: true },
    asyncValidator: { attribute: false },
    debounce: { type: Number },
    touched: { type: Boolean, reflect: true },
    ariaLabel: { type: String, attribute: 'aria-label' },
    ariaLabelledby: { type: String, attribute: 'aria-labelledby' },
    locale: { type: String },
    i18n: { attribute: false },
    historyLimit: { type: Number, attribute: 'history-limit' },
    historyControls: {
      type: Boolean,
      attribute: 'history-controls',
      reflect: true,
    },
    historyProgrammatic: {
      type: String,
      attribute: 'history-programmatic',
      reflect: true,
    },
    triggers: {
      converter: {
        fromAttribute(value: string | null): readonly string[] {
          if (!value) return [];
          const trimmed = value.trim();
          if (trimmed.startsWith('[')) {
            try {
              const parsed: unknown = JSON.parse(trimmed);
              if (Array.isArray(parsed)) return parsed.map(String);
            } catch {
              // Fall back to comma-separated parsing.
            }
          }
          return trimmed
            .split(',')
            .map((part) => part.trim())
            .filter(Boolean);
        },
      },
    },
    mentions: { attribute: false },
    emojiPicker: { type: Boolean, attribute: 'emoji-picker', reflect: true },
    emojiSkinTone: { type: Number, attribute: 'emoji-skin-tone' },
    snippets: { attribute: false },
    findEnabled: { type: Boolean, attribute: 'find-enabled', reflect: true },
    shortcuts: { type: Boolean, reflect: true },
    continueLists: {
      type: Boolean,
      attribute: 'continue-lists',
      reflect: true,
    },
    tabBehavior: { type: String, attribute: 'tab-behavior', reflect: true },
    spellcheck: {
      converter: {
        fromAttribute(value: string | null): boolean {
          if (value === null) return true;
          return value.toLowerCase() !== 'false';
        },
        toAttribute(value: boolean): string {
          return value ? 'true' : 'false';
        },
      },
    },
    autocorrect: {
      converter: {
        fromAttribute(value: string | null): boolean {
          if (value === null) return true;
          const norm = value.trim().toLowerCase();
          return norm !== 'off' && norm !== 'false';
        },
        toAttribute(value: boolean): string {
          return value ? 'on' : 'off';
        },
      },
    },
    autocapitalize: { type: String, reflect: true },
    autocomplete: { type: String },
    codeMode: { type: Boolean, attribute: 'code-mode', reflect: true },
    pasteRules: { attribute: false },
    dropText: { type: Boolean, attribute: 'drop-text', reflect: true },
    acceptFiles: { type: String, attribute: 'accept-files' },
    maxDropFileSize: { type: Number, attribute: 'max-drop-file-size' },
    typography: { type: Boolean, reflect: true },
    typographyLocale: { type: String, attribute: 'typography-locale' },
    dictation: { type: Boolean, reflect: true },
    readAloud: { type: Boolean, attribute: 'read-aloud', reflect: true },
    size: { type: String, reflect: true },
    density: { type: String, reflect: true },
    variant: { type: String, reflect: true },
    toolbar: {
      converter: {
        fromAttribute(value: string | null) {
          if (value === null) return undefined;
          const trimmed = value.trim();
          if (trimmed === '' || trimmed === 'true') return true;
          if (trimmed === 'false') return false;
          if (
            trimmed === 'header' ||
            trimmed === 'footer' ||
            trimmed === 'both'
          ) {
            return trimmed;
          }
          if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
            try {
              return JSON.parse(trimmed) as unknown;
            } catch {
              return undefined;
            }
          }
          return true;
        },
      },
    },
    toolbarPosition: {
      type: String,
      attribute: 'toolbar-position',
      reflect: true,
    },
    clearable: { type: Boolean, reflect: true },
    copyButton: { type: Boolean, attribute: 'copy-button', reflect: true },
    scrollbar: { type: String, reflect: true },
    fullscreen: { type: Boolean, reflect: true },
    fullscreenOpen: {
      type: Boolean,
      attribute: 'fullscreen-open',
      reflect: true,
    },
    lineNumbers: { type: Boolean, attribute: 'line-numbers', reflect: true },
    gutterMarkers: { attribute: false },
    highlight: {
      converter: {
        fromAttribute(value: string | null) {
          if (value === null) return undefined;
          const trimmed = value.trim();
          if (trimmed === '' || trimmed === 'true') return true;
          if (trimmed === 'false') return false;
          if (trimmed.startsWith('[')) {
            try {
              return JSON.parse(trimmed) as unknown;
            } catch {
              return trimmed;
            }
          }
          return trimmed;
        },
      },
    },
    sendOnEnter: {
      attribute: 'send-on-enter',
      converter: {
        fromAttribute(value: string | null) {
          if (value === null) return 'none';
          const trimmed = value.trim().toLowerCase();
          if (trimmed === '' || trimmed === 'true' || trimmed === 'enter') {
            return 'enter';
          }
          if (trimmed === 'false' || trimmed === 'none' || trimmed === 'off') {
            return 'none';
          }
          return trimmed;
        },
      },
    },
    attachments: { attribute: false },
    clearOnSend: { type: Boolean, attribute: 'clear-on-send' },
    autosave: {
      converter: {
        fromAttribute(value: string | null): boolean | number {
          if (value === null) return false;
          const trimmed = value.trim().toLowerCase();
          if (trimmed === '' || trimmed === 'true') return true;
          if (trimmed === 'false' || trimmed === 'off') return false;
          const parsed = Number(trimmed);
          return Number.isFinite(parsed) && parsed > 0 ? parsed : true;
        },
      },
    },
    draftKey: { type: String, attribute: 'draft-key' },
    draftStorage: { attribute: false },
    saveState: { type: String, attribute: 'save-state', reflect: true },
    savedAt: { attribute: 'saved-at' },
    attachable: { type: Boolean, reflect: true },
    maxFiles: { type: Number, attribute: 'max-files' },
    maxFileSize: { type: Number, attribute: 'max-file-size' },
    pasteImages: {
      attribute: 'paste-images',
      converter: {
        fromAttribute(value: string | null): boolean | 'attachment' | 'inline' {
          if (value === null) return false;
          const trimmed = value.trim().toLowerCase();
          if (trimmed === '' || trimmed === 'true') return true;
          if (trimmed === 'false' || trimmed === 'off') return false;
          if (trimmed === 'inline' || trimmed === 'attachment') return trimmed;
          return true;
        },
      },
    },
    maxImages: { type: Number, attribute: 'max-images' },
    imagePasteHandler: { attribute: false },
    uploadHandler: { attribute: false },
    annotations: { attribute: false },
    annotatable: { type: Boolean, reflect: true },
    versions: { attribute: false },
    versionHistory: { type: Boolean, attribute: 'version-history', reflect: true },
    maxVersions: { type: Number, attribute: 'max-versions' },
    cursors: { attribute: false },
    remoteChange: { attribute: false },
    transform: { attribute: false },
    transformActions: { attribute: false },
    importExport: { type: Boolean, attribute: 'import-export', reflect: true },
    defaultEncoding: { type: String, attribute: 'default-encoding' },
    defaultLineEnding: { type: String, attribute: 'default-line-ending' },
    importLargeFileWarnBytes: {
      type: Number,
      attribute: 'import-large-file-warn-bytes',
    },
    recentValues: {
      attribute: 'recent-values',
      converter: {
        fromAttribute(value: string | null): boolean | readonly string[] {
          if (value === null) return false;
          const trimmed = value.trim();
          if (trimmed === '' || trimmed.toLowerCase() === 'true') return true;
          if (trimmed.toLowerCase() === 'false') return false;
          if (trimmed.startsWith('[')) {
            try {
              const parsed: unknown = JSON.parse(trimmed);
              if (Array.isArray(parsed)) return parsed.map(String);
            } catch {
              // Ignore malformed JSON.
            }
          }
          return true;
        },
      },
    },
    maxRecentValues: { type: Number, attribute: 'max-recent-values' },
    sensitive: { type: Boolean, reflect: true },
    submitAs: { type: String, attribute: 'submit-as', reflect: true },
    preview: {
      converter: {
        fromAttribute(value: string | null): boolean | undefined {
          if (value === null) return undefined;
          const trimmed = value.trim().toLowerCase();
          if (trimmed === 'false' || trimmed === 'off') return false;
          return true;
        },
      },
    },
    prompts: {
      converter: {
        fromAttribute(value: string | null): readonly WarTextAreaPromptItem[] {
          if (!value) return [];
          try {
            const parsed: unknown = JSON.parse(value);
            return Array.isArray(parsed)
              ? (parsed as WarTextAreaPromptItem[])
              : [];
          } catch {
            return [];
          }
        },
      },
    },
    smsRules: { attribute: false },
    signature: { type: String },
    quotedText: { type: String, attribute: 'quoted-text' },
    sendGuard: { type: Boolean, attribute: 'send-guard' },
    rating: { type: Number },
    maxRating: { type: Number, attribute: 'max-rating' },
    reviewTags: {
      attribute: 'review-tags',
      converter: {
        fromAttribute(value: string | null): readonly string[] {
          if (!value) return [];
          const trimmed = value.trim();
          if (trimmed.startsWith('[')) {
            try {
              const parsed: unknown = JSON.parse(trimmed);
              if (Array.isArray(parsed)) return parsed.map(String);
            } catch {
              // Fall back to comma-separated.
            }
          }
          return trimmed.split(',').map((s) => s.trim()).filter(Boolean);
        },
      },
    },
    selectedTags: {
      attribute: 'selected-tags',
      converter: {
        fromAttribute(value: string | null): readonly string[] {
          if (!value) return [];
          const trimmed = value.trim();
          if (trimmed.startsWith('[')) {
            try {
              const parsed: unknown = JSON.parse(trimmed);
              if (Array.isArray(parsed)) return parsed.map(String);
            } catch {
              // Fall back to comma-separated.
            }
          }
          return trimmed.split(',').map((s) => s.trim()).filter(Boolean);
        },
      },
    },
    deriveTitle: {
      attribute: 'derive-title',
      converter: {
        fromAttribute(value: string | null) {
          if (value === null) return undefined;
          const trimmed = value.trim().toLowerCase();
          if (trimmed === 'false' || trimmed === 'off') return false;
          return true;
        },
      },
    },
    languages: {
      converter: {
        fromAttribute(
          value: string | null,
        ): readonly (string | WarTextAreaLanguageItem)[] {
          if (!value) return [];
          const trimmed = value.trim();
          if (trimmed.startsWith('[')) {
            try {
              const parsed: unknown = JSON.parse(trimmed);
              if (Array.isArray(parsed)) {
                return parsed as (string | WarTextAreaLanguageItem)[];
              }
            } catch {
              // Fall back to comma-separated.
            }
          }
          return trimmed.split(',').map((s) => s.trim()).filter(Boolean);
        },
      },
    },
    activeLanguage: { type: String, attribute: 'active-language', reflect: true },
    translations: {
      converter: {
        fromAttribute(value: string | null): Record<string, string> {
          if (!value) return {};
          try {
            const parsed: unknown = JSON.parse(value);
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
              const out: Record<string, string> = {};
              for (const [k, v] of Object.entries(parsed)) {
                out[k] = String(v ?? '');
              }
              return out;
            }
          } catch {
            // Ignore invalid JSON.
          }
          return {};
        },
      },
    },
    codeLanguage: { type: String, attribute: 'code-language' },
    editing: { type: Boolean, reflect: true },
    emptyText: { type: String, attribute: 'empty-text' },
    testing: { type: Boolean, reflect: true },
    ariaDescribedby: { type: String, attribute: 'aria-describedby' },
    hideLabel: { type: Boolean, attribute: 'hide-label', reflect: true },
    announceLevel: { type: String, attribute: 'announce-level', reflect: true },
    textAlternative: { type: String, attribute: 'text-alternative', reflect: true },
    lineSemantics: { type: Boolean, attribute: 'line-semantics', reflect: true },
    pointerDisabled: { type: Boolean, attribute: 'pointer-disabled', reflect: true },
    tooltip: { type: String, reflect: true },
    tooltipDelay: { type: Number, attribute: 'tooltip-delay', reflect: true },
    showOnFocus: { attribute: 'show-on-focus', converter: booleanDefaultTrue },
    showOnHover: { attribute: 'show-on-hover', converter: booleanDefaultTrue },
    forcedColors: { type: Boolean, attribute: 'forced-colors', reflect: true },
    motion: { type: String, reflect: true },
    touchTargets: { type: Boolean, attribute: 'touch-targets', reflect: true },
    theme: { type: String, reflect: true },
    tokens: {
      converter: {
        fromAttribute(value: string | null): Record<string, string> | undefined {
          if (!value) return undefined;
          const parsed = normalizeTokenMap(value);
          return Object.keys(parsed).length > 0 ? parsed : undefined;
        },
      },
    },
    brand: {
      converter: {
        fromAttribute(value: string | null): string | WarTextAreaBrandInput | undefined {
          if (!value) return undefined;
          const trimmed = value.trim();
          if (trimmed.startsWith('{')) {
            try {
              const parsed = JSON.parse(trimmed) as WarTextAreaBrandInput;
              if (parsed && typeof parsed === 'object') return parsed;
            } catch {
              return trimmed;
            }
          }
          return trimmed;
        },
      },
    },
    palette: {
      converter: {
        fromAttribute(value: string | null): string | WarTextAreaColorPalette | undefined {
          if (!value) return undefined;
          const trimmed = value.trim();
          if (trimmed.startsWith('{')) {
            try {
              const parsed = JSON.parse(trimmed) as WarTextAreaColorPalette;
              if (parsed && typeof parsed === 'object') return parsed;
            } catch {
              return trimmed;
            }
          }
          return trimmed;
        },
      },
    },
    colorScale: { type: String, attribute: 'color-scale', reflect: true },
    fontScale: { type: Number, attribute: 'font-scale' },
    nonce: { type: String },
    strictCsp: { type: Boolean, attribute: 'strict-csp', reflect: true },
    numberFormat: { attribute: false },
    date: { type: String },
    dateFormat: { attribute: false },
    calendar: { type: String, reflect: true },
    timeZone: { type: String, attribute: 'time-zone', reflect: true },
    bidi: { type: String, reflect: true },
    isolate: { converter: booleanDefaultTrue },
    numberingSystem: { type: String, attribute: 'numbering-system', reflect: true },
    messages: { attribute: false },
    messageFormat: { attribute: false },
    pluralRules: { attribute: false },
    currency: { type: String, reflect: true },
    unit: { type: String, reflect: true },
    unitSystem: { type: String, attribute: 'unit-system', reflect: true },
    collator: { attribute: false },
    abbreviate: { converter: localizedNumberConverter, reflect: true },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale', reflect: true },
    writingMode: { type: String, attribute: 'writing-mode', reflect: true },
    deferExternalUpdates: {
      type: Boolean,
      attribute: 'defer-external-updates',
      reflect: true,
    },
    container: { attribute: 'container' },
    tagPrefix: { type: String, attribute: 'tag-prefix', reflect: true },
    renderBudget: { type: Number, attribute: 'render-budget' },
    maxPoints: { type: Number, attribute: 'max-points' },
    sampling: { type: String, reflect: true },
    windowing: { type: Boolean, reflect: true },
    animated: { attribute: 'animate', converter: booleanDefaultTrue, reflect: true },
    paused: { type: Boolean, reflect: true },
    lazyParts: { type: Boolean, attribute: 'lazy-parts', reflect: true },
    sharedObservers: {
      attribute: 'shared-observers',
      converter: booleanDefaultTrue,
      reflect: true,
    },
    lazy: { type: Boolean, reflect: true },
    emptyMessage: { type: String, attribute: 'empty-message' },
    loading: { type: Boolean, reflect: true },
    partial: { type: Boolean, reflect: true },
    partialMessage: { type: String, attribute: 'partial-message' },
    invalid: { type: Boolean, reflect: true },
    invalidMessage: { type: String, attribute: 'invalid-message' },
    resizeMode: { type: String, attribute: 'resize-mode', reflect: true },
    minSize: { type: String, attribute: 'min-size' },
    testHooks: {
      attribute: 'test-hooks',
      converter: booleanDefaultTrue,
    },
    clock: { attribute: false },
    fixedLocale: { type: String, attribute: 'fixed-locale', reflect: true },
    diagnosticsPanel: {
      type: Boolean,
      attribute: 'diagnostics-panel',
      reflect: true,
    },
    featureLoader: { attribute: false },
    focused: { state: true },
    hovered: { state: true },
    hasSelection: { state: true },
    hasLabelSlot: { state: true },
    hasTooltipSlot: { state: true },
    hasEmptySlot: { state: true },
    systemDarkScheme: { state: true },
    scopedThemeState: { state: true },
    scopedDensityState: { state: true },
    autoGrowHeightPx: { state: true },
    autoGrowOverflowY: { state: true },
    focusVisible: { state: true },
    tooltipOpen: { state: true },
    changeSummary: { state: true },
    systemReducedMotion: { state: true },
    manualHeight: { state: true },
    manualWidth: { state: true },
    validating: { state: true },
    reported: { state: true },
    transientNotice: { state: true },
    asyncResult: { state: true },
    mentionOpen: { state: true },
    mentionActiveIndex: { state: true },
    emojiPickerOpen: { state: true },
    emojiSearchQuery: { state: true },
    recentEmojis: { state: true },
    snippetsMenuOpen: { state: true },
    findOpen: { state: true },
    findQuery: { state: true },
    findReplaceText: { state: true },
    findCaseSensitive: { state: true },
    findWholeWord: { state: true },
    findCurrentIndex: { state: true },
    dragActive: { state: true },
    tabEscaped: { state: true },
    dictationState: { state: true },
    speakingState: { state: true },
    speechStatusMessage: { state: true },
    activePlaceholderIndex: { state: true },
    copyState: { state: true },
    hasPrefixSlot: { state: true },
    hasSuffixSlot: { state: true },
    hasActionsSlot: { state: true },
    hasHeaderSlot: { state: true },
    hasFooterSlot: { state: true },
    internalSaveState: { state: true },
    internalSavedAt: { state: true },
    saveTimeTick: { state: true },
    draftBannerState: { state: true },
    draftConflictRecord: { state: true },
    editingAltAttachmentId: { state: true },
    altDraftText: { state: true },
    activeAnnotationId: { state: true },
    annotationComposerOpen: { state: true },
    annotationComposerText: { state: true },
    annotationReplyText: { state: true },
    versionsOpen: { state: true },
    selectedVersionId: { state: true },
    transformLoading: { state: true },
    transformPreview: { state: true },
    transformError: { state: true },
    canUndoTransform: { state: true },
    selectedEncoding: { state: true },
    selectedLineEnding: { state: true },
    recentValuesOpen: { state: true },
    storedRecentValues: { state: true },
    previewMode: { state: true },
    includeQuotedReply: { state: true },
    emailGuardError: { state: true },
    fieldsetDisabled: { state: true },
    partsActivated: { state: true },
    containerTierState: { state: true },
    boundaryErrorState: { state: true },
    invalidDataReasonState: { state: true },
    incrementalAnimating: { state: true },
    lazyFeatureState: { state: true },
    diagnosticsTab: { state: true },
  };

  static override styles = [
    WarElement.styles,
    css`
      ${unsafeCSS(buildThemeTokenCss())}

      :host {
        display: block;
        inline-size: 100%;
        max-inline-size: 100%;
        color: var(
          --war-text-area-color,
          var(
            --war-textarea-color,
            var(--war-color-on-surface, var(--_ta-theme-on-surface))
          )
        );
        font-family: var(
          --war-text-area-font-family,
          var(--war-font-family, var(--_ta-scale-font-family, system-ui, sans-serif))
        );
      }

      :host([hidden]),
      [hidden] {
        display: none;
      }

      .sr-only {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        margin: -1px;
        padding: 0;
        border: 0;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }

      :host([touch-targets]) .base,
      .base.touch-targets {
        --_control-min: 44px;
        --_field-gap: var(--war-space-sm, 0.5rem);
      }

      .base {
        display: flex;
        flex-direction: column;
        gap: var(
          --war-text-area-gap,
          var(--_field-gap, var(--war-space-xs, 0.25rem))
        );
        inline-size: 100%;
        max-inline-size: 100%;
        --_size-pad-y: var(--war-space-sm, 0.5rem);
        --_size-pad-x: var(--war-space-md, 0.75rem);
        --_density-factor: 1;
        --_pad-y: var(
          --war-text-area-padding-y,
          var(
            --war-textarea-padding-y,
            calc(var(--_size-pad-y) * var(--_density-factor))
          )
        );
        --_pad-x: var(
          --war-text-area-padding-x,
          var(
            --war-textarea-padding-x,
            calc(var(--_size-pad-x) * var(--_density-factor))
          )
        );
        --_control-min: var(
          --war-text-area-control-min-size,
          var(--war-textarea-control-min-size, 24px)
        );
        --_floating-offset: 0px;
      }

      .base.size-sm {
        --_size-pad-y: var(--war-textarea-padding-y-sm, var(--war-space-xs, 0.25rem));
        --_size-pad-x: var(--war-textarea-padding-x-sm, var(--war-space-sm, 0.5rem));
      }

      .base.size-lg {
        --_size-pad-y: var(--war-textarea-padding-y-lg, var(--war-space-md, 0.75rem));
        --_size-pad-x: var(--war-textarea-padding-x-lg, var(--war-space-lg, 1rem));
      }

      .base.density-compact {
        --_density-factor: 0.65;
        --_field-gap: var(--war-space-2xs, 0.125rem);
        --_control-min: var(
          --war-text-area-control-min-size,
          var(--war-textarea-control-min-size, 24px)
        );
      }

      .base.density-comfortable {
        --_density-factor: 1;
        --_field-gap: var(--war-space-xs, 0.25rem);
      }

      .base.density-spacious {
        --_density-factor: 1.5;
        --_field-gap: var(--war-space-sm, 0.5rem);
        --_control-min: var(
          --war-text-area-control-min-size,
          var(--war-textarea-control-min-size, 32px)
        );
      }

      .base.is-fullscreen {
        position: fixed;
        inset: 0;
        z-index: var(--war-z-modal, 1000);
        justify-content: center;
        align-items: stretch;
        padding: var(--war-space-md, 1rem);
        background: var(
          --war-color-backdrop,
          color-mix(in srgb, var(--war-color-on-surface) 45%, transparent)
        );
        overflow-y: auto;
      }

      .base.is-fullscreen .container {
        flex: 1 1 auto;
        min-block-size: 0;
        max-block-size: 100%;
        box-shadow: var(--war-shadow-lg, none);
      }

      .base.is-fullscreen .field-row {
        flex: 1 1 auto;
        min-block-size: 0;
      }

      .base.is-fullscreen .textarea {
        block-size: 100%;
        min-block-size: 12rem;
      }

      .base.fixed-width {
        inline-size: fit-content;
        max-inline-size: 100%;
      }

      .label {
        display: inline-block;
        color: var(
          --war-text-area-label-color,
          var(
            --war-textarea-label-color,
            var(--war-color-on-surface, var(--_ta-theme-on-surface))
          )
        );
        font-family: var(
          --war-text-area-label-font-family,
          var(--war-font-family, var(--_ta-scale-font-family, system-ui, sans-serif))
        );
        font-size: var(
          --war-text-area-label-font-size,
          var(--war-font-size-sm, var(--_ta-scale-font-size-sm, 0.875rem))
        );
        font-weight: var(
          --war-text-area-label-font-weight,
          var(--war-font-weight-semibold, 600)
        );
        line-height: var(--war-line-height-tight, 1.25);
        text-align: start;
        transition:
          transform var(--war-duration-fast, 150ms) ease,
          font-size var(--war-duration-fast, 150ms) ease,
          color var(--war-duration-fast, 150ms) ease;
      }

      .container {
        position: relative;
        display: flex;
        flex-direction: column;
        inline-size: 100%;
        max-inline-size: 100%;
        border: var(
            --war-text-area-border-width,
            var(--war-textarea-border-width, var(--war-border-width, 1px))
          )
          solid
          var(
            --war-text-area-border-color,
            var(
              --war-textarea-border-color,
              var(--war-color-border, var(--_ta-theme-border))
            )
          );
        border-radius: var(
          --war-text-area-radius,
          var(--war-textarea-radius, var(--war-radius-md, 0.5rem))
        );
        background: var(
          --war-text-area-bg,
          var(
            --war-textarea-bg,
            var(--war-color-surface, var(--_ta-theme-surface))
          )
        );
        box-shadow: var(
          --war-text-area-shadow,
          var(--war-elevation-none, none)
        );
        transition:
          border-color var(--war-duration-fast, 150ms) ease,
          background-color var(--war-duration-fast, 150ms) ease,
          box-shadow var(--war-duration-fast, 150ms) ease;
      }

      .container.variant-filled {
        border-color: transparent;
        border-block-end-color: var(
          --war-text-area-border-color,
          var(
            --war-textarea-border-color,
            var(--war-color-border, var(--_ta-theme-border))
          )
        );
        background: var(
          --war-text-area-filled-bg,
          var(
            --war-textarea-filled-bg,
            var(--war-color-surface-subtle, var(--_ta-theme-surface-subtle))
          )
        );
      }

      .container.variant-underline {
        border-width: 0;
        border-block-end-width: var(
          --war-text-area-border-width,
          var(--war-textarea-underline-width, 1px)
        );
        border-block-end-style: solid;
        border-block-end-color: var(
          --war-text-area-border-color,
          var(
            --war-textarea-border-color,
            var(--war-color-border, var(--_ta-theme-border))
          )
        );
        border-radius: 0;
        background: transparent;
      }

      .container.variant-borderless {
        border-color: transparent;
        background: transparent;
      }

      :host([data-state~='hovered']) .container:not(.disabled):not(.focused):not(.state-error),
      :host(:state(hovered)) .container:not(.disabled):not(.focused):not(.state-error),
      .container:hover:not(.disabled):not(.focused):not(.state-error) {
        border-color: var(
          --war-text-area-hover-border-color,
          var(
            --war-textarea-hover-border-color,
            var(
              --war-color-on-surface-muted,
              var(--_ta-theme-on-surface-muted)
            )
          )
        );
      }

      .container.variant-underline:hover:not(.disabled):not(.focused):not(.state-error) {
        border-block-end-color: var(
          --war-text-area-hover-border-color,
          var(
            --war-textarea-hover-border-color,
            var(
              --war-color-on-surface-muted,
              var(--_ta-theme-on-surface-muted)
            )
          )
        );
      }

      .container.focused,
      .container.focus-visible,
      .base:has(.textarea:focus-visible) .container {
        border-color: var(
          --war-text-area-focus-border-color,
          var(
            --war-textarea-focus-border-color,
            var(--war-color-primary, var(--_ta-theme-primary))
          )
        );
        outline: var(
            --war-text-area-focus-ring-width,
            var(--war-textarea-focus-ring-width, var(--war-focus-width, 2px))
          )
          solid
          var(
            --war-text-area-focus-ring-color,
            var(
              --war-textarea-focus-ring-color,
              var(
                --war-color-focus-ring,
                var(--_ta-theme-focus-ring)
              )
            )
          );
        outline-offset: var(
          --war-text-area-focus-ring-offset,
          var(--war-textarea-focus-ring-offset, 1px)
        );
      }

      .container.variant-underline.focused {
        border-block-end-width: 2px;
      }

      .container.state-error {
        border-color: var(
          --war-text-area-error-border-color,
          var(
            --war-textarea-error-border-color,
            var(--war-color-danger, var(--_ta-theme-danger))
          )
        );
        box-shadow: inset 0 0 0 1px
          var(
            --war-text-area-error-border-color,
            var(
              --war-textarea-error-border-color,
              var(--war-color-danger, var(--_ta-theme-danger))
            )
          );
      }

      .container.variant-underline.state-error {
        box-shadow: none;
        border-block-end-width: 2px;
      }

      .container.state-warning {
        border-color: var(
          --war-text-area-warning-border-color,
          var(--war-color-warning, var(--_ta-theme-warning))
        );
      }

      .container.state-success {
        border-color: var(
          --war-text-area-success-border-color,
          var(--war-color-success, var(--_ta-theme-success))
        );
      }

      .container.disabled {
        background: var(
          --war-text-area-disabled-bg,
          var(
            --war-textarea-disabled-bg,
            var(--war-color-disabled, var(--_ta-theme-disabled))
          )
        );
        border-color: var(
          --war-text-area-disabled-border-color,
          var(
            --war-textarea-disabled-border-color,
            var(--war-color-border-subtle, var(--_ta-theme-border-subtle))
          )
        );
        opacity: var(--war-opacity-disabled, 0.72);
        cursor: not-allowed;
      }

      .container.readonly {
        background: var(
          --war-text-area-readonly-bg,
          var(
            --war-textarea-readonly-bg,
            var(--war-color-surface-subtle, var(--_ta-theme-surface-subtle))
          )
        );
        border-style: dashed;
      }

      :host([theme='high-contrast']) .base,
      :host([scoped-theme='high-contrast']:not([theme='light']):not([theme='dark'])) .base {
        --war-text-area-border-width: 2px;
        --war-text-area-focus-ring-width: 3px;
        --war-text-area-focus-ring-offset: 2px;
      }

      :host([theme='high-contrast']) .container.disabled,
      :host([scoped-theme='high-contrast']:not([theme='light']):not([theme='dark'])) .container.disabled {
        opacity: 1;
        border-style: dashed;
        border-color: var(--war-color-border, var(--_ta-theme-border));
      }

      :host([theme='high-contrast']) .container.readonly,
      :host([scoped-theme='high-contrast']:not([theme='light']):not([theme='dark'])) .container.readonly {
        border-style: double;
        border-width: 3px;
      }

      :host([theme='high-contrast']) .container.state-warning,
      :host([scoped-theme='high-contrast']:not([theme='light']):not([theme='dark'])) .container.state-warning {
        border-style: dashed;
      }

      :host([data-state~='loading']) .container,
      :host(:state(loading)) .container {
        border-style: dotted;
      }

      .container.placement-inside .label {
        padding-block: var(--war-space-xs, 0.25rem) 0;
        padding-inline: var(--_pad-x);
      }

      .container.placement-floating {
        --_floating-offset: var(
          --war-text-area-floating-offset,
          var(
            --war-textarea-floating-offset,
            calc(
              var(
                  --war-text-area-label-font-size,
                  var(--war-font-size-sm, 0.875rem)
                ) *
                1.45 +
                0.25rem
            )
          )
        );
      }

      .container.placement-floating .label {
        position: absolute;
        inset-block-start: calc(var(--_pad-y) + 0.5rem);
        inset-inline-start: var(--_pad-x);
        z-index: 2;
        max-inline-size: calc(100% - var(--_pad-x) * 2);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        pointer-events: none;
        transform-origin: top left;
        font-size: var(--_font-size, var(--war-font-size-md, 1rem));
        color: var(--war-color-on-surface-muted, GrayText);
      }

      :host(:dir(rtl)) .container.placement-floating .label,
      [part='base'][dir='rtl'] .container.placement-floating .label {
        transform-origin: top right;
      }

      [part='base'][dir='rtl'] ::slotted([data-war-mirror]),
      [part='base'][dir='rtl'] [data-war-mirror] {
        transform: scaleX(-1);
      }

      [data-bidi='isolate'] {
        unicode-bidi: isolate;
      }

      [data-bidi='plaintext'] {
        unicode-bidi: plaintext;
      }

      [data-bidi='none'] {
        unicode-bidi: normal;
      }

      .base.writing-vertical-rl,
      .base.writing-vertical-lr {
        flex-direction: row;
        align-items: flex-start;
      }

      .base.writing-vertical-rl > .label {
        writing-mode: vertical-rl;
        text-orientation: mixed;
        overflow: visible;
        line-height: max(1.65, var(--_line-height, 1.5));
      }

      .base.writing-vertical-lr > .label {
        writing-mode: vertical-lr;
        text-orientation: mixed;
        overflow: visible;
        line-height: max(1.65, var(--_line-height, 1.5));
      }

      .base.writing-vertical-rl > .container,
      .base.writing-vertical-lr > .container {
        flex: 1 1 auto;
        min-inline-size: 0;
      }

      .container.writing-vertical-rl .label,
      .container.writing-vertical-lr .label {
        overflow: visible;
        text-overflow: clip;
        white-space: normal;
        line-height: max(1.65, var(--_line-height, 1.5));
      }

      .meta-date {
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-on-surface-muted, var(--_ta-theme-muted));
        white-space: nowrap;
      }

      .container.placement-floating.floated .label,
      .container.placement-floating:has(.textarea:autofill) .label {
        transform: translateY(calc(-1 * var(--_pad-y) - 0.15rem)) scale(0.82);
        color: var(
          --war-textarea-floating-label-color,
          var(
            --war-text-area-floating-label-color,
            var(--war-color-primary, Highlight)
          )
        );
      }

      .container.placement-floating:not(.floated) .textarea::placeholder {
        color: transparent;
      }

      .field-row {
        position: relative;
        display: flex;
        align-items: stretch;
        inline-size: 100%;
        min-inline-size: 0;
      }

      .adornment {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-xs, 0.25rem);
        flex: 0 0 auto;
        max-inline-size: 100%;
        padding-block: var(--_pad-y);
        color: var(--war-color-on-surface-muted, GrayText);
      }

      .adornment-prefix {
        align-self: var(--war-textarea-prefix-align, flex-start);
        padding-inline-start: var(--_pad-x);
      }

      .adornment-suffix {
        align-self: var(--war-textarea-suffix-align, flex-end);
        padding-inline-end: var(--_pad-x);
      }

      .corner-actions {
        display: inline-flex;
        align-items: flex-start;
        gap: var(--war-space-2xs, 0.125rem);
        flex: 0 0 auto;
        padding-block: var(--war-space-xs, 0.25rem);
        padding-inline-end: var(--war-space-xs, 0.375rem);
      }

      .corner-actions.is-chat {
        align-items: flex-end;
      }

      .action-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--war-space-2xs, 0.125rem);
        min-inline-size: var(--_control-min, 24px);
        min-block-size: var(--_control-min, 24px);
        padding-block: var(--war-space-2xs, 0.125rem);
        padding-inline: var(--war-space-xs, 0.375rem);
        border: var(--war-border-width, 1px) solid transparent;
        border-radius: var(--war-radius-sm, 0.25rem);
        background: transparent;
        color: var(--war-color-on-surface-muted, GrayText);
        font: inherit;
        font-size: var(--war-font-size-xs, 0.75rem);
        line-height: 1;
        cursor: pointer;
      }

      .action-btn:hover:not(:disabled) {
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        color: var(--war-color-on-surface);
        border-color: var(--war-color-border-subtle, var(--war-color-border));
      }

      .action-btn:focus-visible {
        outline: 2px solid var(--war-color-primary, Highlight);
        outline-offset: 1px;
      }

      .action-btn:disabled {
        opacity: var(--war-opacity-disabled, 0.5);
        cursor: not-allowed;
      }

      .action-btn.is-primary {
        background: var(--war-color-primary, Highlight);
        color: var(--war-color-on-primary, Canvas);
        border-color: var(--war-color-primary, Highlight);
      }

      .action-btn.is-primary:hover:not(:disabled) {
        background: var(--war-color-primary-hover, var(--war-color-primary, Highlight));
        color: var(--war-color-on-primary, Canvas);
      }

      .action-btn.is-copied {
        color: var(--war-color-success);
        border-color: var(--war-color-success);
      }

      .gutter {
        flex: 0 0 auto;
        min-inline-size: max(2.25rem, 3ch);
        padding-block: calc(var(--_pad-y) + var(--_floating-offset, 0px))
          var(--_pad-y);
        padding-inline: var(--war-space-xs, 0.375rem);
        border-inline-end: var(--war-border-width, 1px) solid
          var(--war-color-border-subtle, var(--_ta-theme-border-subtle));
        background: var(
          --war-text-area-gutter-bg,
          var(
            --war-textarea-gutter-bg,
            var(--war-color-surface-subtle, var(--_ta-theme-surface-subtle))
          )
        );
        color: var(
          --war-text-area-gutter-color,
          var(
            --war-textarea-gutter-color,
            var(--war-color-on-surface-muted, var(--_ta-theme-on-surface-muted))
          )
        );
        font-family: var(--_font-family);
        font-size: var(--_font-size);
        line-height: var(--_line-height);
        text-align: end;
        overflow: hidden;
        user-select: none;
        pointer-events: none;
      }

      .gutter-line {
        display: flex;
        align-items: flex-start;
        justify-content: flex-end;
        gap: var(--war-space-2xs, 0.125rem);
        font-variant-numeric: var(--war-text-area-numeric, tabular-nums);
      }

      .gutter-marker {
        font-weight: var(--war-font-weight-semibold, 600);
      }

      .gutter-marker.tone-error {
        color: var(--war-color-danger);
      }

      .gutter-marker.tone-warning {
        color: var(--war-color-warning);
      }

      .gutter-marker.tone-success {
        color: var(--war-color-success);
      }

      .gutter-marker.tone-info {
        color: var(--war-color-primary);
      }

      .textarea-wrapper {
        position: relative;
        display: block;
        flex: 1 1 8rem;
        min-inline-size: 0;
        inline-size: 100%;
      }

      .scroll-fade {
        position: absolute;
        inset-inline: 0;
        block-size: var(--war-textarea-scroll-fade-size, 0.75rem);
        z-index: 2;
        pointer-events: none;
        opacity: 0;
        transition: opacity var(--war-duration-fast, 150ms) ease;
      }

      .scroll-fade-top {
        inset-block-start: 0;
        background: linear-gradient(
          to bottom,
          var(--war-textarea-scroll-fade-color, var(--war-color-surface)),
          transparent
        );
      }

      .scroll-fade-bottom {
        inset-block-end: 0;
        background: linear-gradient(
          to top,
          var(--war-textarea-scroll-fade-color, var(--war-color-surface)),
          transparent
        );
      }

      .textarea-wrapper.can-scroll-top .scroll-fade-top,
      .textarea-wrapper.can-scroll-bottom .scroll-fade-bottom {
        opacity: 1;
      }

      .backdrop {
        position: absolute;
        inset: 0;
        z-index: 0;
        pointer-events: none;
        overflow: hidden;
        padding-block: calc(var(--_pad-y) + var(--_floating-offset, 0px))
          var(--_pad-y);
        padding-inline: var(--_pad-x);
        font-family: var(--_font-family);
        font-size: var(--_font-size);
        line-height: var(--_line-height);
        letter-spacing: inherit;
        tab-size: inherit;
        text-align: start;
        color: transparent;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        word-break: break-word;
      }

      .backdrop.is-syntax {
        color: var(
          --war-textarea-color,
          var(--war-text-area-color, var(--war-color-on-surface))
        );
      }

      .backdrop.wrap-off {
        white-space: pre;
        overflow-wrap: normal;
        word-break: normal;
      }

      .backdrop mark {
        color: transparent;
        border-radius: var(--war-radius-sm, 0.25rem);
      }

      .backdrop mark.hl-overflow {
        background: var(--war-color-warning-container);
        border-block-end: 2px solid var(--war-color-warning);
      }

      .backdrop mark.hl-error,
      .backdrop mark.hl-blocklist {
        background: var(--war-color-danger-container);
        border-block-end: 2px solid var(--war-color-danger);
      }

      .backdrop mark.hl-find {
        background: var(--war-color-primary-container);
        border-block-end: 1px solid var(--war-color-primary);
      }

      .backdrop mark.hl-find-current {
        background: var(--war-color-warning-container);
        border-block-end: 2px solid var(--war-color-warning);
      }

      .backdrop mark.hl-syntax {
        background: transparent;
        color: inherit;
        border-radius: 0;
      }

      .backdrop mark.hl-syntax-keyword {
        color: var(--war-color-primary);
        font-weight: var(--war-font-weight-semibold, 600);
      }

      .backdrop mark.hl-syntax-mention {
        color: var(--war-color-primary);
        background: var(--war-color-primary-container);
      }

      .backdrop mark.hl-syntax-hashtag {
        color: var(--war-color-accent, var(--war-color-primary));
        background: var(--war-color-surface-subtle, var(--war-color-surface));
      }

      .backdrop mark.hl-syntax-string {
        color: var(--war-color-success);
      }

      .backdrop mark.hl-syntax-number {
        color: var(--war-color-warning);
      }

      .backdrop mark.hl-syntax-operator,
      .backdrop mark.hl-syntax-url {
        color: var(--war-color-info, var(--war-color-primary));
      }

      .backdrop mark.hl-syntax-comment {
        color: var(--war-color-on-surface-muted, GrayText);
      }

      .backdrop mark.hl-syntax-accent {
        color: var(--war-color-primary);
      }

      .backdrop mark.hl-deco-underline {
        border-block-end: 1px solid currentColor;
      }

      .backdrop mark.hl-deco-dashed {
        border-block-end: 1px dashed currentColor;
      }

      .backdrop mark.hl-deco-pill {
        border-radius: var(--war-radius-sm, 0.25rem);
        outline: 1px solid currentColor;
      }

      .container.drag-over {
        border-style: dashed;
        border-color: var(--war-color-primary, Highlight);
        background: var(
          --war-color-primary-container,
          var(--war-color-surface-subtle, var(--war-color-surface))
        );
      }

      .toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-2xs, 0.125rem);
        padding-block: var(--war-space-2xs, 0.125rem);
        padding-inline: var(--war-space-xs, 0.375rem);
        border-block-end: var(--war-border-width, 1px) solid
          var(--war-color-border-subtle, var(--war-color-border));
        background: var(
          --war-color-surface-subtle,
          var(--war-color-surface)
        );
      }

      .toolbar.toolbar-footer {
        border-block-end: 0;
        border-block-start: var(--war-border-width, 1px) solid
          var(--war-color-border-subtle, var(--war-color-border));
      }

      .toolbar-divider {
        inline-size: 1px;
        block-size: 1rem;
        margin-inline: var(--war-space-2xs, 0.125rem);
        background: var(--war-color-border-subtle, var(--war-color-border));
      }

      .toolbar-label {
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-on-surface-muted, GrayText);
        padding-inline: var(--war-space-2xs, 0.125rem);
      }

      .attachments-bar {
        display: flex;
        flex-wrap: wrap;
        gap: var(--war-space-xs, 0.25rem);
        padding-block: var(--war-space-xs, 0.25rem);
        padding-inline: var(--_pad-x);
        border-block-start: var(--war-border-width, 1px) solid
          var(--war-color-border-subtle, var(--war-color-border));
      }

      .attachment-chip {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-2xs, 0.125rem);
        padding-block: var(--war-space-2xs, 0.125rem);
        padding-inline: var(--war-space-xs, 0.375rem);
        border: var(--war-border-width, 1px) solid var(--war-color-border);
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-xs, 0.75rem);
      }

      .tool-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--war-space-2xs, 0.125rem);
        min-inline-size: var(--_control-min, 24px);
        min-block-size: var(--_control-min, 24px);
        padding-block: var(--war-space-2xs, 0.125rem);
        padding-inline: var(--war-space-xs, 0.375rem);
        border: var(--war-border-width, 1px) solid transparent;
        border-radius: var(--war-radius-sm, 0.25rem);
        background: transparent;
        color: var(--war-color-on-surface);
        font: inherit;
        font-size: var(--war-font-size-xs, 0.75rem);
        line-height: 1.25;
        cursor: pointer;
      }

      .tool-btn:hover:not(:disabled) {
        background: var(--war-color-surface);
        border-color: var(--war-color-border-subtle, var(--war-color-border));
      }

      .tool-btn[aria-pressed='true'],
      .tool-btn[aria-expanded='true'] {
        background: var(--war-color-primary-container);
        color: var(--war-color-on-primary-container, var(--war-color-primary));
        border-color: var(--war-color-primary);
      }

      .tool-btn:disabled {
        opacity: var(--war-opacity-disabled, 0.5);
        cursor: not-allowed;
      }

      .tool-btn:focus-visible {
        outline: 2px solid var(--war-color-primary, Highlight);
        outline-offset: 1px;
      }

      .find-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-xs, 0.25rem);
        padding: var(--war-space-xs, 0.375rem);
        border-block-end: var(--war-border-width, 1px) solid
          var(--war-color-border-subtle, var(--war-color-border));
        background: var(--war-color-surface-subtle, var(--war-color-surface));
      }

      .find-input {
        flex: 1 1 8rem;
        min-inline-size: 6rem;
        padding-block: var(--war-space-2xs, 0.15rem);
        padding-inline: var(--war-space-xs, 0.375rem);
        border: var(--war-border-width, 1px) solid var(--war-color-border);
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font: inherit;
        font-size: var(--war-font-size-xs, 0.75rem);
      }

      .find-count {
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-on-surface-muted, GrayText);
        font-variant-numeric: tabular-nums;
        padding-inline: var(--war-space-2xs, 0.125rem);
      }

      .popover-panel {
        position: relative;
        z-index: 5;
        margin-inline: var(--war-space-xs, 0.375rem);
        margin-block-end: var(--war-space-xs, 0.375rem);
        padding: var(--war-space-xs, 0.375rem);
        border: var(--war-border-width, 1px) solid var(--war-color-border);
        border-radius: var(--war-radius-md, 0.375rem);
        background: var(--war-color-surface-elevated, var(--war-color-surface));
        box-shadow: var(--war-shadow-md, none);
      }

      .mention-list,
      .snippets-menu {
        list-style: none;
        margin: 0;
        padding: 0;
        max-block-size: 12rem;
        overflow-y: auto;
      }

      .mention-option,
      .snippet-option {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: var(--war-space-sm, 0.5rem);
        inline-size: 100%;
        padding-block: var(--war-space-xs, 0.25rem);
        padding-inline: var(--war-space-xs, 0.375rem);
        border: 0;
        border-radius: var(--war-radius-sm, 0.25rem);
        background: transparent;
        color: var(--war-color-on-surface);
        font: inherit;
        font-size: var(--war-font-size-sm, 0.875rem);
        text-align: start;
        cursor: pointer;
      }

      .mention-option[aria-selected='true'],
      .mention-option:hover,
      .snippet-option:hover {
        background: var(--war-color-primary-container);
        color: var(--war-color-on-primary-container, var(--war-color-on-surface));
      }

      .snippet-option:focus-visible {
        background: var(--war-color-primary-container);
        color: var(--war-color-on-primary-container, var(--war-color-on-surface));
        outline: 2px solid var(--war-color-primary, Highlight);
        outline-offset: 1px;
      }

      .option-meta {
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-on-surface-muted, GrayText);
      }

      .emoji-header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-xs, 0.25rem);
        margin-block-end: var(--war-space-xs, 0.25rem);
      }

      .emoji-tones {
        display: inline-flex;
        gap: var(--war-space-2xs, 0.125rem);
      }

      .emoji-section-label {
        margin: var(--war-space-2xs, 0.125rem) 0;
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-on-surface-muted, GrayText);
      }

      .emoji-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(2rem, 1fr));
        gap: var(--war-space-2xs, 0.125rem);
        max-block-size: 10rem;
        overflow-y: auto;
      }

      .emoji-option {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-block-size: 2rem;
        padding: 0;
        border: var(--war-border-width, 1px) solid transparent;
        border-radius: var(--war-radius-sm, 0.25rem);
        background: transparent;
        font-size: 1.125rem;
        cursor: pointer;
      }

      .emoji-option:hover {
        background: var(--war-color-primary-container);
        border-color: var(--war-color-primary);
      }

      .emoji-option:focus-visible {
        background: var(--war-color-primary-container);
        border-color: var(--war-color-primary);
        outline: 2px solid var(--war-color-primary, Highlight);
        outline-offset: 1px;
      }

      .speech-status {
        margin: 0;
        padding-block: var(--war-space-2xs, 0.125rem);
        padding-inline: var(--war-space-xs, 0.375rem);
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-primary);
      }

      .speech-status.is-error {
        color: var(--war-color-danger);
      }

      .hidden-file-input {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        opacity: 0;
        pointer-events: none;
      }

      .textarea {
        position: relative;
        z-index: 1;
        display: block;
        inline-size: 100%;
        max-inline-size: 100%;
        padding-block: calc(var(--_pad-y) + var(--_floating-offset, 0px))
          var(--_pad-y);
        padding-inline: var(--_pad-x);
        border: 0;
        border-radius: inherit;
        background: transparent;
        color: var(
          --war-text-area-color,
          var(
            --war-textarea-color,
            var(--war-color-on-surface, var(--_ta-theme-on-surface))
          )
        );
        font-family: var(--_font-family);
        font-size: var(--_font-size);
        font-weight: var(
          --war-text-area-font-weight,
          var(--war-font-weight-normal, 400)
        );
        font-variant-numeric: var(--war-text-area-value-numeric, normal);
        line-height: var(--_line-height);
        letter-spacing: inherit;
        tab-size: inherit;
        min-block-size: calc(
          var(--_min-rows, 3) * 1em * var(--_line-height-factor, 1.5) +
            var(--_pad-y) * 2 + var(--_floating-offset, 0px)
        );
        text-align: start;
        outline: none;
        transition: height var(--war-duration-fast, 120ms) ease;
      }

      .textarea::selection {
        background: var(
          --war-text-area-selection-bg,
          var(--war-color-primary-container, var(--_ta-theme-primary-container))
        );
        color: var(
          --war-text-area-selection-color,
          var(
            --war-color-on-primary-container,
            var(--_ta-theme-on-primary-container)
          )
        );
      }

      .empty-slot-overlay {
        position: absolute;
        inset-block-start: calc(var(--_pad-y) + var(--_floating-offset, 0px));
        inset-inline: var(--_pad-x);
        z-index: 2;
        pointer-events: none;
        color: var(
          --war-text-area-placeholder-color,
          var(--war-color-on-surface-muted, var(--_ta-theme-on-surface-muted))
        );
        font-family: var(--_font-family);
        font-size: var(--_font-size);
        line-height: var(--_line-height);
      }

      .textarea.has-syntax-highlight {
        color: transparent;
        caret-color: var(
          --war-textarea-color,
          var(--war-text-area-color, var(--war-color-on-surface))
        );
      }

      .textarea.scrollbar-hidden {
        scrollbar-width: none;
      }

      .textarea.scrollbar-hidden::-webkit-scrollbar {
        display: none;
      }

      @media (pointer: fine) {
        .textarea.scrollbar-styled {
          scrollbar-width: thin;
          scrollbar-color: var(
              --war-textarea-scrollbar-thumb,
              var(--war-color-border)
            )
            var(--war-textarea-scrollbar-track, transparent);
        }

        .textarea.scrollbar-styled::-webkit-scrollbar {
          inline-size: var(--war-textarea-scrollbar-size, 0.5rem);
          block-size: var(--war-textarea-scrollbar-size, 0.5rem);
        }

        .textarea.scrollbar-styled::-webkit-scrollbar-track {
          background: var(--war-textarea-scrollbar-track, transparent);
        }

        .textarea.scrollbar-styled::-webkit-scrollbar-thumb {
          background: var(
            --war-textarea-scrollbar-thumb,
            var(--war-color-border)
          );
          border-radius: var(--war-radius-full, 9999px);
        }
      }

      @media (pointer: coarse) {
        .base {
          --_control-min: var(--war-textarea-touch-min-size, 44px);
        }
      }

      .textarea.fixed-cols {
        inline-size: auto;
        max-inline-size: 100%;
      }

      .textarea.wrap-off {
        white-space: pre;
        overflow-x: auto;
        overflow-wrap: normal;
      }

      .textarea.wrap-on {
        white-space: pre-wrap;
        overflow-wrap: anywhere;
      }

      .textarea::placeholder {
        color: var(
          --war-text-area-placeholder-color,
          var(--war-color-on-surface-muted, var(--_ta-theme-on-surface-muted))
        );
      }

      .textarea:disabled {
        cursor: not-allowed;
        color: var(
          --war-text-area-disabled-color,
          var(--war-color-on-disabled, var(--_ta-theme-on-disabled))
        );
      }

      .textarea:read-only:not(:disabled) {
        cursor: text;
      }

      .resize-handle {
        position: absolute;
        inset-block-end: 0;
        inset-inline-end: 0;
        z-index: 2;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        inline-size: max(1.25rem, var(--_control-min, 24px));
        block-size: max(1.25rem, var(--_control-min, 24px));
        padding: 0;
        border: 0;
        background: transparent;
        color: var(--war-color-on-surface-muted, GrayText);
        touch-action: none;
        user-select: none;
      }

      .resize-handle:focus-visible {
        outline: 2px solid var(--war-color-primary, Highlight);
        outline-offset: -2px;
      }

      .resize-handle.dir-vertical {
        cursor: ns-resize;
      }

      .resize-handle.dir-horizontal {
        cursor: ew-resize;
      }

      .resize-handle.dir-both {
        cursor: nwse-resize;
      }

      :host(:dir(rtl)) .resize-handle.dir-both,
      [part='base'][dir='rtl'] .resize-handle.dir-both {
        cursor: nesw-resize;
      }

      .resize-grip {
        inline-size: 0.625rem;
        block-size: 0.625rem;
        border-inline-end: 2px solid currentColor;
        border-block-end: 2px solid currentColor;
        opacity: 0.7;
      }

      .footer {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-start;
        justify-content: space-between;
        gap: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
      }

      .messages {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-2xs, 0.125rem);
        flex: 1 1 12rem;
        min-inline-size: 0;
      }

      .message {
        display: flex;
        align-items: flex-start;
        gap: var(--war-space-xs, 0.25rem);
        margin: 0;
        font-size: var(--war-font-size-xs, 0.75rem);
        line-height: var(--war-line-height-normal, 1.4);
        text-align: start;
        overflow-wrap: anywhere;
      }

      .message-icon {
        flex: 0 0 auto;
        inline-size: 0.9rem;
        block-size: 0.9rem;
        margin-block-start: 0.125rem;
      }

      .message-error {
        color: var(--war-color-danger);
      }

      .message-warning {
        color: var(--war-color-warning);
      }

      .message-success {
        color: var(--war-color-success);
      }

      .message-hint {
        color: var(--war-color-on-surface-muted, GrayText);
      }

      .message-busy {
        color: var(--war-color-primary);
      }

      .busy-spinner {
        flex: 0 0 auto;
        inline-size: 0.85rem;
        block-size: 0.85rem;
        margin-block-start: 0.15rem;
        border: 2px solid var(--war-color-border-subtle);
        border-block-start-color: currentColor;
        border-radius: var(--war-radius-full, 9999px);
        animation: war-ta-spin 0.7s linear infinite;
      }

      @keyframes war-ta-spin {
        to {
          transform: rotate(360deg);
        }
      }

      .counter {
        display: inline-flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-xs, 0.25rem);
        margin-inline-start: auto;
        font-size: var(--war-font-size-xs, 0.75rem);
        line-height: var(--war-line-height-normal, 1.4);
        color: var(
          --war-text-area-counter-color,
          var(--war-color-on-surface-muted, var(--_ta-theme-on-surface-muted))
        );
        font-variant-numeric: var(--war-text-area-numeric, tabular-nums);
      }

      .limit-meter {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-2xs, 0.125rem);
        padding-block: 0.05rem;
        padding-inline: var(--war-space-xs, 0.35rem);
        border-radius: var(--war-radius-sm, 0.25rem);
        border: 1px solid
          var(--war-text-area-limit-ok-color, var(--war-palette-1, var(--war-color-primary, var(--_ta-theme-primary))));
        color: var(--war-color-on-surface, var(--_ta-theme-on-surface));
        font-size: var(--war-font-size-xs, 0.75rem);
        font-variant-numeric: var(--war-text-area-numeric, tabular-nums);
      }

      .limit-meter.limit-near {
        border-color: var(
          --war-text-area-limit-near-color,
          var(--war-palette-3, var(--war-color-warning, var(--_ta-theme-warning)))
        );
        border-style: dashed;
      }

      .limit-meter.limit-over {
        border-color: var(
          --war-text-area-limit-over-color,
          var(--war-palette-5, var(--war-color-danger, var(--_ta-theme-danger)))
        );
        border-width: 2px;
      }

      .limit-swatch {
        display: inline-block;
        inline-size: 0.55rem;
        block-size: 0.55rem;
        border-radius: var(--war-radius-full, 9999px);
        background: var(
          --war-text-area-limit-ok-color,
          var(--war-palette-1, var(--war-color-primary, var(--_ta-theme-primary)))
        );
      }

      .limit-meter.limit-near .limit-swatch {
        border-radius: 0;
        background: var(
          --war-text-area-limit-near-color,
          var(--war-palette-3, var(--war-color-warning, var(--_ta-theme-warning)))
        );
      }

      .limit-meter.limit-over .limit-swatch {
        border-radius: 2px;
        background: var(
          --war-text-area-limit-over-color,
          var(--war-palette-5, var(--war-color-danger, var(--_ta-theme-danger)))
        );
      }

      .counter.warning {
        color: var(--war-color-warning);
        font-weight: var(--war-font-weight-semibold, 600);
      }

      .counter.danger {
        color: var(--war-color-danger);
        font-weight: var(--war-font-weight-semibold, 600);
      }

      .reason {
        margin: 0;
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-on-surface-muted, GrayText);
        line-height: var(--war-line-height-normal, 1.4);
        text-align: start;
      }

      @media (prefers-reduced-motion: reduce) {
        .base:not(.motion-full) *,
        .base:not(.motion-full) .label,
        .base:not(.motion-full) .container,
        .base:not(.motion-full) .textarea,
        .base:not(.motion-full) .scroll-fade {
          transition: none;
          scroll-behavior: auto;
        }
        .base:not(.motion-full) .busy-spinner {
          animation: none;
          border-color: currentColor;
        }
      }

      .base.motion-reduced *,
      .base.motion-reduced .label,
      .base.motion-reduced .container,
      .base.motion-reduced .textarea,
      .base.motion-reduced .scroll-fade {
        transition: none;
        scroll-behavior: auto;
      }

      .base.motion-reduced .busy-spinner {
        animation: none;
        border-color: currentColor;
      }

      .tooltip {
        position: relative;
        align-self: flex-start;
        max-inline-size: min(24rem, 100%);
        padding-block: var(--war-space-xs, 0.25rem);
        padding-inline: var(--war-space-sm, 0.5rem);
        border: 1px solid var(--war-color-border, var(--_ta-theme-border));
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(
          --war-text-area-tooltip-bg,
          var(--war-color-surface-elevated, var(--_ta-theme-surface-elevated))
        );
        color: var(
          --war-text-area-tooltip-color,
          var(--war-color-on-surface, var(--_ta-theme-on-surface))
        );
        font-size: var(--war-font-size-xs, 0.75rem);
        line-height: var(--war-line-height-normal, 1.4);
        overflow-wrap: anywhere;
        white-space: normal;
        box-shadow: var(
          --war-text-area-popover-shadow,
          var(--war-shadow-sm, var(--_ta-scale-elevation-sm, none))
        );
        z-index: var(--war-z-tooltip, 20);
      }

      .text-alternative {
        margin: 0;
        padding-block: var(--war-space-xs, 0.25rem);
        padding-inline: var(--war-space-sm, 0.5rem);
        border: 1px dashed var(--war-color-border-subtle, var(--war-color-border));
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        color: var(--war-color-on-surface, CanvasText);
        font-size: var(--war-font-size-xs, 0.75rem);
        line-height: var(--war-line-height-normal, 1.4);
        overflow-wrap: anywhere;
      }

      .message-prefix {
        font-weight: var(--war-font-weight-semibold, 600);
        margin-inline-end: var(--war-space-2xs, 0.125rem);
      }

      .hl-error,
      .hl-blocklist {
        text-decoration: underline wavy currentColor;
      }

      .hl-warning {
        text-decoration: underline dashed currentColor;
      }

      .hl-match {
        text-decoration: underline solid currentColor;
      }

      @media (forced-colors: active) {
        .container,
        .container.variant-filled,
        .container.variant-borderless {
          border: 1px solid CanvasText;
          background: Canvas;
          color: CanvasText;
        }

        .container.variant-underline {
          border: 0;
          border-block-end: 2px solid CanvasText;
        }

        .container.focused,
        .container.focus-visible {
          outline: 2px solid Highlight;
          border-color: Highlight;
        }

        .container.disabled,
        .textarea:disabled {
          border-style: dashed;
          border-color: GrayText;
          color: GrayText;
        }

        .container.state-error {
          border-color: Highlight;
        }

        .textarea::selection {
          background: Highlight;
          color: HighlightText;
        }

        .action-btn,
        .tool-btn,
        .review-star,
        .review-tag,
        .pattern-tab,
        .prompt-chip {
          border: 1px solid ButtonText;
          color: ButtonText;
          background: ButtonFace;
        }

        .action-btn:focus-visible,
        .tool-btn:focus-visible,
        .resize-handle:focus-visible,
        .emoji-option:focus-visible,
        .snippet-option:focus-visible {
          outline: 2px solid Highlight;
        }

        .attachment-thumb,
        .tooltip,
        .text-alternative {
          border: 1px solid CanvasText;
          background: Canvas;
          color: CanvasText;
        }

        .hl-error,
        .hl-warning,
        .hl-match,
        .hl-blocklist {
          background: Mark;
          color: MarkText;
        }
      }

      :host([forced-colors]) {
        forced-color-adjust: none;
      }

      :host([forced-colors]) .base,
      :host([forced-colors]) .label,
      :host([forced-colors]) .reason,
      :host([forced-colors]) .counter,
      :host([forced-colors]) .message {
        color: CanvasText;
      }

      :host([forced-colors]) .container,
      :host([forced-colors]) .container.variant-filled,
      :host([forced-colors]) .container.variant-borderless {
        border: 1px solid CanvasText;
        background: Canvas;
        color: CanvasText;
      }

      :host([forced-colors]) .container.variant-underline {
        border: 0;
        border-block-end: 2px solid CanvasText;
      }

      :host([forced-colors]) .container.focused,
      :host([forced-colors]) .container.focus-visible {
        outline: 2px solid Highlight;
        border-color: Highlight;
      }

      :host([forced-colors]) .container.disabled,
      :host([forced-colors]) .textarea:disabled {
        border-style: dashed;
        border-color: GrayText;
        color: GrayText;
      }

      :host([forced-colors]) .textarea {
        color: CanvasText;
        caret-color: CanvasText;
      }

      :host([forced-colors]) .textarea::selection {
        background: Highlight;
        color: HighlightText;
      }

        :host([forced-colors]) .action-btn,
      :host([forced-colors]) .tool-btn,
      :host([forced-colors]) .review-star,
      :host([forced-colors]) .review-tag,
      :host([forced-colors]) .pattern-tab,
      :host([forced-colors]) .prompt-chip {
        border: 1px solid ButtonText;
        color: ButtonText;
        background: ButtonFace;
      }

      :host([forced-colors]) .attachment-thumb,
      :host([forced-colors]) .tooltip,
      :host([forced-colors]) .text-alternative {
        border: 1px solid CanvasText;
        background: Canvas;
        color: CanvasText;
      }

      :host([forced-colors]) .hl-error,
      :host([forced-colors]) .hl-warning,
      :host([forced-colors]) .hl-match,
      :host([forced-colors]) .hl-blocklist {
        background: Mark;
        color: MarkText;
      }

      :host([touch-targets]) .action-btn,
      :host([touch-targets]) .tool-btn,
      :host([touch-targets]) .review-star,
      :host([touch-targets]) .review-tag,
      :host([touch-targets]) .pattern-tab,
      :host([touch-targets]) .prompt-chip,
      :host([touch-targets]) .emoji-option,
      :host([touch-targets]) .snippet-option,
      :host([touch-targets]) .recent-value-option {
        min-inline-size: var(--_control-min, 44px);
        min-block-size: var(--_control-min, 44px);
      }

      :host([touch-targets]) .toolbar,
      :host([touch-targets]) .corner-actions,
      :host([touch-targets]) .inline-actions {
        gap: var(--war-space-sm, 0.5rem);
      }

      @media print {
        .base.is-fullscreen {
          position: static;
          padding: 0;
          background: transparent;
        }
        .toolbar,
        .corner-actions,
        .resize-handle,
        .scroll-fade {
          display: none;
        }
        .container {
          border: 1px solid CanvasText;
          box-shadow: none;
        }
      }

      @media (max-width: 640px) {
        .base.is-fullscreen {
          padding: 0;
        }
        .base.is-fullscreen .container {
          border-radius: 0;
        }
      }

      .draft-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--war-space-xs, 0.25rem);
        padding-block: var(--war-space-2xs, 0.2rem);
        padding-inline: var(--_pad-x);
        border-block-end: 1px solid var(--war-color-border-subtle);
        background: color-mix(in srgb, var(--war-color-info) 10%, var(--war-color-surface));
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-xs, 0.75rem);
      }

      .draft-bar-actions {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-2xs, 0.25rem);
      }

      .collaborators-strip {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-xs, 0.25rem);
        padding-block: var(--war-space-2xs, 0.2rem);
        padding-inline: var(--_pad-x);
        border-block-end: 1px solid var(--war-color-border-subtle);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        font-size: var(--war-font-size-xs, 0.75rem);
      }

      .collaborator-badge {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
        padding-block: 0.1rem;
        padding-inline: var(--war-space-xs, 0.35rem);
        border-radius: var(--war-radius-full, 9999px);
        border: 1px solid var(--war-color-border-subtle);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
      }

      .collaborator-dot {
        inline-size: 0.45rem;
        block-size: 0.45rem;
        border-radius: var(--war-radius-full, 9999px);
        background: var(--war-color-primary);
      }

      .tone-primary {
        --_cursor-color: var(--war-color-primary);
      }
      .tone-secondary {
        --_cursor-color: var(--war-color-info, var(--war-color-primary));
      }
      .tone-accent {
        --_cursor-color: var(--war-color-warning);
      }
      .tone-success {
        --_cursor-color: var(--war-color-success);
      }
      .tone-warning {
        --_cursor-color: var(--war-color-danger);
      }

      .collaborator-dot.tone-primary,
      .collaborator-dot.tone-secondary,
      .collaborator-dot.tone-accent,
      .collaborator-dot.tone-success,
      .collaborator-dot.tone-warning {
        background: var(--_cursor-color, var(--war-color-primary));
      }

      .backdrop.is-cursors {
        z-index: 1;
        color: transparent;
      }

      .remote-cursor {
        position: relative;
        display: inline-block;
        inline-size: 0;
        border-inline-start: 2px solid var(--_cursor-color, var(--war-color-primary));
        block-size: 1.1em;
        vertical-align: text-bottom;
      }

      .remote-cursor-label {
        position: absolute;
        inset-block-end: 100%;
        inset-inline-start: -1px;
        padding-block: 0;
        padding-inline: 0.25rem;
        border-radius: var(--war-radius-sm, 0.2rem);
        background: var(--_cursor-color, var(--war-color-primary));
        color: var(--war-color-on-primary, var(--war-color-surface));
        font-size: 0.65rem;
        line-height: 1.25;
        white-space: nowrap;
      }

      .remote-selection {
        background: color-mix(in srgb, var(--_cursor-color, var(--war-color-primary)) 20%, transparent);
        color: transparent;
        border-radius: 2px;
      }

      mark.hl-annotation {
        background: color-mix(in srgb, var(--war-color-warning) 24%, transparent);
        border-block-end: 2px solid var(--war-color-warning);
        color: transparent;
        border-radius: 2px;
      }

      .save-indicator {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-xs, 0.25rem);
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-on-surface-muted, GrayText);
      }

      .save-indicator.state-saving {
        color: var(--war-color-primary);
      }

      .save-indicator.state-saved {
        color: var(--war-color-success);
      }

      .save-indicator.state-error {
        color: var(--war-color-danger);
      }

      .attachment-preview {
        inline-size: 1.75rem;
        block-size: 1.75rem;
        object-fit: cover;
        border-radius: var(--war-radius-sm, 0.25rem);
        border: 1px solid var(--war-color-border-subtle);
      }

      .attachment-chip.is-error {
        border-color: var(--war-color-danger);
        color: var(--war-color-danger);
      }

      .attachment-alt-editor {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-2xs, 0.2rem);
      }

      .inline-mini-input {
        min-inline-size: 8rem;
        padding-block: 0.15rem;
        padding-inline: var(--war-space-xs, 0.35rem);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-xs, 0.75rem);
      }

      .panel-section {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-xs, 0.35rem);
        padding-block: var(--war-space-xs, 0.35rem);
        padding-inline: var(--_pad-x);
        border-block-start: 1px solid var(--war-color-border-subtle);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        font-size: var(--war-font-size-xs, 0.75rem);
      }

      .panel-header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--war-space-xs, 0.25rem);
        font-weight: var(--war-font-weight-medium, 500);
      }

      .annotation-markers {
        display: flex;
        flex-wrap: wrap;
        gap: var(--war-space-xs, 0.25rem);
      }

      .annotation-marker {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-2xs, 0.25rem);
        min-block-size: var(--_control-min);
        padding-block: 0.15rem;
        padding-inline: var(--war-space-xs, 0.4rem);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-xs, 0.75rem);
        cursor: pointer;
      }

      .annotation-marker.is-active {
        border-color: var(--war-color-primary);
        background: color-mix(in srgb, var(--war-color-primary) 12%, var(--war-color-surface));
      }

      .annotation-marker.is-resolved {
        opacity: 0.7;
      }

      .annotation-thread {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-xs, 0.35rem);
        padding: var(--war-space-xs, 0.45rem);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface);
      }

      .annotation-quote {
        margin: 0;
        padding-inline-start: var(--war-space-xs, 0.4rem);
        border-inline-start: 2px solid var(--war-color-warning);
        color: var(--war-color-on-surface-muted, GrayText);
        font-style: italic;
      }

      .annotation-reply {
        padding: var(--war-space-2xs, 0.25rem) var(--war-space-xs, 0.4rem);
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
      }

      .versions-list {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-2xs, 0.25rem);
        max-block-size: 9rem;
        overflow-y: auto;
      }

      .version-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--war-space-xs, 0.25rem);
        padding: var(--war-space-2xs, 0.25rem) var(--war-space-xs, 0.4rem);
        border: 1px solid var(--war-color-border-subtle);
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface);
      }

      .diff-view {
        padding: var(--war-space-xs, 0.45rem);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface);
        white-space: pre-wrap;
        word-break: break-word;
        line-height: 1.5;
      }

      .diff-view ins {
        background: color-mix(in srgb, var(--war-color-success) 20%, transparent);
        color: var(--war-color-on-surface);
        text-decoration: underline;
      }

      .diff-view del {
        background: color-mix(in srgb, var(--war-color-danger) 20%, transparent);
        color: var(--war-color-on-surface);
        text-decoration: line-through;
      }

      .transform-preview-text {
        margin: 0;
        padding: var(--war-space-xs, 0.4rem);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface);
        white-space: pre-wrap;
      }

      .tool-select {
        min-block-size: var(--_control-min);
        padding-block: 0.15rem;
        padding-inline: var(--war-space-xs, 0.35rem);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-xs, 0.75rem);
      }

      .recent-values-menu {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-2xs, 0.2rem);
        padding: var(--war-space-xs, 0.4rem);
        border-block-start: 1px solid var(--war-color-border-subtle);
        background: var(--war-color-surface);
      }

      .recent-value-option {
        display: flex;
        align-items: center;
        justify-content: flex-start;
        inline-size: 100%;
        min-block-size: var(--_control-min);
        padding-block: var(--war-space-2xs, 0.2rem);
        padding-inline: var(--war-space-xs, 0.4rem);
        border: 1px solid transparent;
        border-radius: var(--war-radius-sm, 0.25rem);
        background: transparent;
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-xs, 0.75rem);
        text-align: start;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        cursor: pointer;
      }

      .recent-value-option:hover,
      .recent-value-option:focus-visible {
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        border-color: var(--war-color-border);
      }

      .pattern-tabs {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--war-space-xs, 0.35rem);
        padding-block: var(--war-space-2xs, 0.25rem);
        padding-inline: var(--_pad-x);
        border-block-end: 1px solid var(--war-color-border-subtle);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
      }

      .tab-strip {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-2xs, 0.25rem);
      }

      .pattern-tab {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-2xs, 0.25rem);
        min-block-size: var(--_control-min);
        padding-block: 0.2rem;
        padding-inline: var(--war-space-sm, 0.5rem);
        border: 1px solid transparent;
        border-radius: var(--war-radius-sm, 0.25rem);
        background: transparent;
        color: var(--war-color-on-surface-muted, var(--war-color-on-surface));
        font-size: var(--war-font-size-xs, 0.75rem);
        font-weight: var(--war-font-weight-medium, 500);
        cursor: pointer;
      }

      .pattern-tab[aria-selected='true'] {
        border-color: var(--war-color-border);
        background: var(--war-color-surface);
        color: var(--war-color-primary);
      }

      .pattern-tab:focus-visible,
      .review-star:focus-visible,
      .review-tag:focus-visible,
      .prompt-chip:focus-visible,
      .inline-display:focus-visible {
        outline: 2px solid var(--war-color-focus, var(--war-color-primary));
        outline-offset: 1px;
      }

      .comment-preview {
        min-block-size: calc(var(--_min-rows, 3) * 1.5em);
        padding-block: var(--_pad-y);
        padding-inline: var(--_pad-x);
        color: var(--war-color-on-surface);
        font-size: var(--_font-size, var(--war-font-size-md, 0.9375rem));
        line-height: 1.5;
        overflow-wrap: anywhere;
      }

      .comment-preview > :first-child {
        margin-block-start: 0;
      }

      .comment-preview > :last-child {
        margin-block-end: 0;
      }

      .comment-preview pre {
        padding: var(--war-space-xs, 0.4rem);
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        border: 1px solid var(--war-color-border-subtle);
        overflow-x: auto;
      }

      .comment-preview code {
        font-family: var(--war-font-mono, ui-monospace, monospace);
        font-size: 0.9em;
      }

      .comment-preview blockquote {
        margin-inline: 0;
        padding-inline-start: var(--war-space-sm, 0.5rem);
        border-inline-start: 3px solid var(--war-color-border);
        color: var(--war-color-on-surface-muted, var(--war-color-on-surface));
      }

      .comment-preview img {
        max-inline-size: 100%;
        block-size: auto;
        border-radius: var(--war-radius-sm, 0.25rem);
      }

      .ticket-prompts {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-2xs, 0.25rem);
        padding-block: var(--war-space-xs, 0.35rem);
        padding-inline: var(--_pad-x);
        border-block-end: 1px solid var(--war-color-border-subtle);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
      }

      .prompt-chip {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-2xs, 0.25rem);
        min-block-size: var(--_control-min);
        padding-block: 0.15rem;
        padding-inline: var(--war-space-xs, 0.45rem);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-full, 999px);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-xs, 0.75rem);
        cursor: pointer;
      }

      .prompt-chip.is-done {
        border-color: var(--war-color-success);
        background: color-mix(in srgb, var(--war-color-success) 14%, var(--war-color-surface));
      }

      .sms-bar,
      .email-bar,
      .review-controls,
      .note-preview,
      .bio-preview,
      .debug-panel {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--war-space-xs, 0.35rem);
        padding-block: var(--war-space-xs, 0.35rem);
        padding-inline: var(--_pad-x);
        border-block-start: 1px solid var(--war-color-border-subtle);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        font-size: var(--war-font-size-xs, 0.75rem);
      }

      .sms-warning {
        color: var(--war-color-warning);
        font-weight: var(--war-font-weight-medium, 500);
      }

      .email-quoted {
        inline-size: 100%;
        padding: var(--war-space-xs, 0.4rem);
        border: 1px solid var(--war-color-border-subtle);
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface-muted, var(--war-color-on-surface));
      }

      .email-quoted pre {
        margin: var(--war-space-2xs, 0.25rem) 0 0;
        white-space: pre-wrap;
        font-family: inherit;
      }

      .review-controls {
        border-block-start: none;
        border-block-end: 1px solid var(--war-color-border-subtle);
      }

      .review-stars,
      .review-tags {
        display: inline-flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-2xs, 0.25rem);
      }

      .review-star {
        min-inline-size: var(--_control-min);
        min-block-size: var(--_control-min);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface-muted, var(--war-color-on-surface));
        cursor: pointer;
      }

      .review-star.is-active {
        border-color: var(--war-color-warning);
        color: var(--war-color-warning);
        background: color-mix(in srgb, var(--war-color-warning) 14%, var(--war-color-surface));
      }

      .review-tag {
        min-block-size: var(--_control-min);
        padding-block: 0.15rem;
        padding-inline: var(--war-space-xs, 0.45rem);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-full, 999px);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-xs, 0.75rem);
        cursor: pointer;
      }

      .review-tag[aria-pressed='true'] {
        border-color: var(--war-color-primary);
        background: color-mix(in srgb, var(--war-color-primary) 14%, var(--war-color-surface));
        color: var(--war-color-primary);
      }

      .note-preview {
        flex-direction: column;
        align-items: stretch;
        border-block-start: none;
        border-block-end: 1px solid var(--war-color-border-subtle);
      }

      .note-title {
        font-weight: var(--war-font-weight-semibold, 600);
        color: var(--war-color-on-surface);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .note-summary {
        color: var(--war-color-on-surface-muted, var(--war-color-on-surface));
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .lang-dot {
        display: inline-block;
        inline-size: 0.45rem;
        block-size: 0.45rem;
        border-radius: 50%;
        background: var(--war-color-border);
      }

      .lang-dot.is-filled {
        background: var(--war-color-success);
      }

      .code-language-badge {
        display: inline-flex;
        align-items: center;
        padding-block: 0.1rem;
        padding-inline: var(--war-space-xs, 0.4rem);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        color: var(--war-color-on-surface-muted, var(--war-color-on-surface));
        font-family: var(--war-font-mono, ui-monospace, monospace);
        font-size: var(--war-font-size-xs, 0.75rem);
      }

      .bio-preview {
        flex-direction: column;
        align-items: stretch;
      }

      .bio-preview-body {
        margin: 0;
        color: var(--war-color-on-surface);
        overflow-wrap: anywhere;
        word-break: break-word;
        white-space: pre-wrap;
      }

      .bio-link {
        color: var(--war-color-primary);
        text-decoration: underline;
      }

      .bio-token {
        color: var(--war-color-primary);
        font-weight: var(--war-font-weight-medium, 500);
      }

      .inline-display {
        display: block;
        inline-size: 100%;
        min-block-size: var(--_control-min);
        padding-block: var(--_pad-y);
        padding-inline: var(--_pad-x);
        border: 1px solid transparent;
        border-radius: var(--war-radius-md, 0.375rem);
        background: transparent;
        color: var(--war-color-on-surface);
        font: inherit;
        text-align: start;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        cursor: pointer;
      }

      .inline-display:hover:not([aria-disabled='true']) {
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        border-color: var(--war-color-border-subtle);
      }

      .inline-display.is-empty {
        color: var(--war-color-on-surface-muted, var(--war-color-on-surface));
      }

      .inline-actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: var(--war-space-xs, 0.35rem);
        padding-block: var(--war-space-xs, 0.35rem);
        padding-inline: var(--_pad-x);
        border-block-start: 1px solid var(--war-color-border-subtle);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
      }

      .debug-panel {
        flex-direction: column;
        align-items: stretch;
        font-family: var(--war-font-mono, ui-monospace, monospace);
      }

      .debug-grid {
        display: flex;
        flex-wrap: wrap;
        gap: var(--war-space-sm, 0.5rem);
      }

      .data-summary,
      .loading-state,
      .partial-state,
      .invalid-state,
      .error-boundary,
      .lazy-placeholder,
      .lazy-fallback,
      .diagnostics-panel {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--war-space-xs, 0.35rem);
        padding-block: var(--war-space-xs, 0.35rem);
        padding-inline: var(--_pad-x);
        border-block-start: 1px solid var(--war-color-border-subtle);
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-on-surface-muted, var(--war-color-on-surface));
        background: var(--war-color-surface-subtle, var(--war-color-surface));
      }

      .error-boundary,
      .invalid-state {
        color: var(--war-color-danger, var(--war-color-on-surface));
        border-color: var(--war-color-danger, var(--war-color-border));
      }

      .partial-state,
      .lazy-fallback {
        color: var(--war-color-warning, var(--war-color-on-surface));
      }

      .loading-state {
        color: var(--war-color-primary, var(--war-color-on-surface));
      }

      .diagnostics-panel {
        flex-direction: column;
        align-items: stretch;
        font-family: var(--war-font-mono, ui-monospace, monospace);
      }

      .diagnostics-tabs {
        display: flex;
        flex-wrap: wrap;
        gap: var(--war-space-xs, 0.35rem);
      }

      .diagnostics-body {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-xs, 0.25rem);
        max-block-size: 10rem;
        overflow-y: auto;
      }

      .container.is-updating {
        transition: border-color var(--war-transition-fast, 150ms) ease,
          box-shadow var(--war-transition-fast, 150ms) ease;
        border-color: var(--war-color-primary, var(--war-color-border));
      }

      .motion-reduced .container.is-updating {
        transition: none;
      }

      @media (prefers-reduced-motion: reduce) {
        .container.is-updating {
          transition: none;
        }
      }

      :host([data-layout-tier='compact']) .counter-detail-extra,
      :host([resize-mode='compact']) .counter-detail-extra {
        display: none;
      }

      :host([data-layout-tier='compact']) .toolbar,
      :host([resize-mode='compact']) .toolbar {
        gap: var(--war-space-2xs, 0.2rem);
      }
    `,
  ];

  declare value: string;
  declare defaultValue: string;
  declare name: string;
  declare label: string;
  declare floatingLabel: boolean;
  declare labelPlacement: 'above' | 'inside' | 'floating';
  declare placeholder: string;
  declare rows: number;
  declare minRows: number | undefined;
  declare maxRows: number | undefined;
  declare autoGrow: boolean;
  declare resize: 'vertical' | 'horizontal' | 'both' | 'none';
  declare minHeight: string;
  declare maxHeight: string;
  declare minWidth: string;
  declare maxWidth: string;
  declare cols: number | undefined;
  declare wrap: 'soft' | 'hard' | 'off';
  declare disabled: boolean;
  declare readOnly: boolean;
  declare disabledReason: string;
  declare readOnlyReason: string;
  declare fontFamily: string;
  declare fontSize: string;
  declare lineHeight: string;
  declare controlled: boolean;
  declare autofocus: boolean;
  declare selectOnFocus: boolean;
  declare selectionStart: number | undefined;
  declare selectionEnd: number | undefined;
  declare maxLength: number | undefined;
  declare showCount: boolean;
  declare countMode: 'grapheme' | 'codepoint' | 'utf16' | 'byte';
  declare warnThreshold: number;
  declare showWords: boolean;
  declare showLines: boolean;
  declare required: boolean;
  declare minLength: number | undefined;
  declare softLimit: number | undefined;
  declare hardLimit: number | undefined;
  declare maxLines: number | undefined;
  declare maxLineLength: number | undefined;
  declare lineLimitMode: 'block' | 'flag';
  declare pattern: string;
  declare patternMessage: string;
  declare validators: readonly (
    | ((value: string) =>
        | string
        | boolean
        | null
        | undefined
        | {
            valid: boolean;
            message?: string;
            suggestion?: string;
            highlights?: readonly { start: number; end: number; label?: string }[];
          })
    | {
        id?: string;
        pattern?: string | RegExp;
        mode?: 'match' | 'forbid' | 'require';
        validate?: (value: string) =>
          | boolean
          | {
              valid: boolean;
              highlights?: readonly { start: number; end: number; label?: string }[];
            };
        message: string;
        suggestion?: string;
      }
  )[];
  declare blocklist: readonly string[] | string;
  declare sanitizeBlocklist: boolean;
  declare blocklistMessage: string;
  declare error: string;
  declare hint: string;
  declare success: string;
  declare warn: string;
  declare warnRules: readonly (
    | ((value: string) =>
        | string
        | boolean
        | null
        | undefined
        | {
            valid: boolean;
            message?: string;
            suggestion?: string;
            highlights?: readonly { start: number; end: number; label?: string }[];
          })
    | {
        id?: string;
        pattern?: string | RegExp;
        mode?: 'match' | 'forbid' | 'require';
        validate?: (value: string) =>
          | boolean
          | {
              valid: boolean;
              highlights?: readonly { start: number; end: number; label?: string }[];
            };
        message: string;
        suggestion?: string;
      }
  )[];
  declare validateOn: 'input' | 'blur' | 'submit' | 'always';
  declare asyncValidator:
    | ((
        value: string,
        signal: AbortSignal,
      ) => Promise<
        | string
        | boolean
        | null
        | undefined
        | {
            valid: boolean;
            message?: string;
            suggestion?: string;
            highlights?: readonly { start: number; end: number; label?: string }[];
          }
      >)
    | undefined;
  declare debounce: number;
  declare touched: boolean;
  declare ariaLabel: string | null;
  declare ariaLabelledby: string | null;
  declare locale: string;
  declare i18n: WarTextAreaStrings | undefined;
  declare historyLimit: number;
  declare historyControls: boolean;
  declare historyProgrammatic: 'record' | 'preserve' | 'reset';
  declare triggers:
    | readonly (
        | string
        | {
            trigger: string;
            items?: readonly {
              id: string;
              label: string;
              value?: string;
              description?: string;
              trigger?: string;
              data?: Record<string, unknown>;
            }[];
            allowSpaces?: boolean;
            minQueryLength?: number;
          }
      )[]
    | string;
  declare mentions: readonly {
    id: string;
    label: string;
    value?: string;
    description?: string;
    trigger?: string;
    data?: Record<string, unknown>;
  }[];
  declare emojiPicker: boolean;
  declare emojiSkinTone: number;
  declare snippets: readonly {
    id: string;
    label: string;
    body: string;
    shortcut?: string;
    description?: string;
  }[];
  declare findEnabled: boolean;
  declare shortcuts: boolean;
  declare continueLists: boolean;
  declare tabBehavior: 'focus' | 'indent';
  declare spellcheck: boolean;
  declare autocorrect: boolean;
  declare autocapitalize:
    | 'off'
    | 'none'
    | 'sentences'
    | 'words'
    | 'characters';
  declare autocomplete: string;
  declare codeMode: boolean;
  declare pasteRules:
    | {
        trim?: boolean;
        normalizeLineEndings?: 'lf' | 'crlf' | boolean;
        stripControlChars?: boolean;
        collapseWhitespace?: boolean;
        stripHtml?: boolean;
        smartQuotesToPlain?: boolean;
        maxLength?: number;
        notice?: string;
      }
    | undefined;
  declare dropText: boolean;
  declare acceptFiles: string;
  declare maxDropFileSize: number;
  declare typography: boolean;
  declare typographyLocale: string;
  declare dictation: boolean;
  declare readAloud: boolean;
  declare size: 'sm' | 'md' | 'lg';
  declare density: 'compact' | 'comfortable' | 'spacious';
  declare variant: 'outlined' | 'filled' | 'underline' | 'borderless';
  declare toolbar:
    | readonly {
        id: string;
        label: string;
        icon?: string;
        text?: string;
        kind?: 'button' | 'toggle' | 'divider' | 'label';
        pressed?: boolean;
        disabled?: boolean;
        shortcut?: string;
        action?:
          | 'bold'
          | 'italic'
          | 'code'
          | 'link'
          | 'clear'
          | 'copy'
          | 'fullscreen'
          | 'undo'
          | 'redo'
          | 'find'
          | 'custom';
        onClick?: (area: unknown) => void;
      }[]
    | {
        position?: 'header' | 'footer' | 'both';
        items?: readonly {
          id: string;
          label: string;
          icon?: string;
          text?: string;
          kind?: 'button' | 'toggle' | 'divider' | 'label';
          pressed?: boolean;
          disabled?: boolean;
          shortcut?: string;
          action?:
            | 'bold'
            | 'italic'
            | 'code'
            | 'link'
            | 'clear'
            | 'copy'
            | 'fullscreen'
            | 'undo'
            | 'redo'
            | 'find'
            | 'custom';
          onClick?: (area: unknown) => void;
        }[];
        footerItems?: readonly {
          id: string;
          label: string;
          icon?: string;
          text?: string;
          kind?: 'button' | 'toggle' | 'divider' | 'label';
          pressed?: boolean;
          disabled?: boolean;
          shortcut?: string;
          action?:
            | 'bold'
            | 'italic'
            | 'code'
            | 'link'
            | 'clear'
            | 'copy'
            | 'fullscreen'
            | 'undo'
            | 'redo'
            | 'find'
            | 'custom';
          onClick?: (area: unknown) => void;
        }[];
      }
    | boolean
    | 'header'
    | 'footer'
    | 'both'
    | undefined;
  declare toolbarPosition: 'header' | 'footer' | 'both';
  declare clearable: boolean;
  declare copyButton: boolean;
  declare scrollbar: 'auto' | 'styled' | 'native' | 'hidden';
  declare fullscreen: boolean;
  declare fullscreenOpen: boolean;
  declare lineNumbers: boolean;
  declare gutterMarkers:
    | Readonly<
        Record<
          number,
          {
            label?: string;
            tone?: 'info' | 'warning' | 'error' | 'success';
            symbol?: string;
          }
        >
      >
    | undefined;
  declare highlight:
    | readonly {
        id?: string;
        pattern: string | RegExp;
        token?:
          | 'keyword'
          | 'mention'
          | 'hashtag'
          | 'string'
          | 'number'
          | 'operator'
          | 'comment'
          | 'url'
          | 'accent';
        label?: string;
        decoration?: 'underline' | 'dashed' | 'pill' | 'none';
      }[]
    | ((text: string) => readonly {
        start: number;
        end: number;
        token?:
          | 'keyword'
          | 'mention'
          | 'hashtag'
          | 'string'
          | 'number'
          | 'operator'
          | 'comment'
          | 'url'
          | 'accent';
        label?: string;
        decoration?: 'underline' | 'dashed' | 'pill' | 'none';
      }[])
    | boolean
    | string
    | undefined;
  declare sendOnEnter:
    | boolean
    | 'enter'
    | 'mod-enter'
    | 'ctrl-enter'
    | 'meta-enter'
    | 'shift-enter'
    | 'none'
    | undefined;
  declare attachments: readonly {
    id: string;
    name: string;
    size: number;
    type?: string;
    file?: File;
    previewUrl?: string;
    alt?: string;
    status?: 'pending' | 'uploading' | 'uploaded' | 'error';
    error?: string;
    inlineMarker?: string;
  }[];
  declare clearOnSend: boolean;
  declare autosave: boolean | number;
  declare draftKey: string;
  declare draftStorage:
    | {
        getItem(key: string): string | null | Promise<string | null>;
        setItem(key: string, value: string): void | Promise<void>;
        removeItem(key: string): void | Promise<void>;
      }
    | undefined;
  declare saveState: 'idle' | 'unsaved' | 'saving' | 'saved' | 'error';
  declare savedAt: number | string | undefined;
  declare attachable: boolean;
  declare maxFiles: number | undefined;
  declare maxFileSize: number | undefined;
  declare pasteImages: boolean | 'attachment' | 'inline';
  declare maxImages: number | undefined;
  declare imagePasteHandler:
    | ((
        file: File,
        attachment: {
          id: string;
          name: string;
          size: number;
          type?: string;
          file?: File;
          previewUrl?: string;
          alt?: string;
        },
      ) =>
        | Promise<{ url?: string; alt?: string; inlineMarker?: string } | void>
        | { url?: string; alt?: string; inlineMarker?: string }
        | void)
    | undefined;
  declare uploadHandler:
    | ((attachment: {
        id: string;
        name: string;
        size: number;
        type?: string;
        file?: File;
      }) => Promise<{
        previewUrl?: string;
        status?: 'pending' | 'uploading' | 'uploaded' | 'error';
        error?: string;
      } | void>)
    | undefined;
  declare annotations: readonly {
    id: string;
    start: number;
    end: number;
    quote?: string;
    author?: string;
    body: string;
    createdAt?: string | number;
    resolved?: boolean;
    replies?: readonly {
      id: string;
      author?: string;
      body: string;
      createdAt?: string | number;
    }[];
  }[];
  declare annotatable: boolean;
  declare versions: readonly {
    id: string;
    value: string;
    label?: string;
    author?: string;
    timestamp: number;
  }[];
  declare versionHistory: boolean;
  declare maxVersions: number;
  declare cursors: readonly {
    id: string;
    name: string;
    index: number;
    selectionEnd?: number;
    tone?: 'primary' | 'secondary' | 'accent' | 'success' | 'warning';
  }[];
  declare remoteChange:
    | {
        id?: string;
        start: number;
        end: number;
        text: string;
        author?: string;
        value?: string;
      }
    | undefined;
  declare transform:
    | ((request: {
        text: string;
        selectionStart: number;
        selectionEnd: number;
        selectedText: string;
        action?: string;
        targetLanguage?: string;
      }) =>
        | Promise<string | { text: string; summary?: string; language?: string }>
        | string
        | { text: string; summary?: string; language?: string })
    | undefined;
  declare transformActions: readonly {
    id: string;
    label: string;
    targetLanguage?: string;
  }[];
  declare importExport: boolean;
  declare defaultEncoding: 'utf-8' | 'utf-16le' | 'iso-8859-1';
  declare defaultLineEnding: 'lf' | 'crlf';
  declare importLargeFileWarnBytes: number;
  declare recentValues: boolean | readonly string[];
  declare maxRecentValues: number;
  declare sensitive: boolean;
  declare submitAs: 'text' | 'trimmed' | 'json' | 'lines' | 'file';
  declare preview: boolean | ((text: string) => string | Node) | undefined;
  declare prompts: readonly {
    id: string;
    label: string;
    hint?: string;
    snippet?: string;
    keywords?: readonly string[];
    match?: string | RegExp;
    completed?: boolean;
  }[];
  declare smsRules:
    | {
        gsm7Single?: number;
        gsm7Concat?: number;
        ucs2Single?: number;
        ucs2Concat?: number;
        gsm7Charset?: string;
        gsm7ExtendedCharset?: string;
      }
    | undefined;
  declare signature: string;
  declare quotedText: string;
  declare sendGuard: boolean;
  declare rating: number;
  declare maxRating: number;
  declare reviewTags: readonly string[];
  declare selectedTags: readonly string[];
  declare deriveTitle:
    | boolean
    | {
        maxTitleLength?: number;
        maxSummaryLength?: number;
        stripMarkdown?: boolean;
        fallbackTitle?: string;
      }
    | ((text: string) => { title: string; summary: string })
    | undefined;
  declare languages: readonly (
    | string
    | {
        code: string;
        label: string;
        dir?: 'ltr' | 'rtl' | 'auto';
        required?: boolean;
      }
  )[];
  declare activeLanguage: string;
  declare translations: Record<string, string>;
  declare codeLanguage: string;
  declare editing: boolean;
  declare emptyText: string;
  declare testing: boolean;

  private declare focused: boolean;
  private declare manualHeight: number | undefined;
  private declare manualWidth: number | undefined;
  private declare validating: boolean;
  private declare reported: boolean;
  private declare transientNotice: string;
  private declare asyncResult:
    | {
        valid: boolean;
        message?: string;
        suggestion?: string;
        highlights?: readonly WarTextAreaHighlightRange[];
      }
    | undefined;
  private declare mentionOpen: boolean;
  private declare mentionActiveIndex: number;
  private declare emojiPickerOpen: boolean;
  private declare emojiSearchQuery: string;
  private declare recentEmojis: readonly string[];
  private declare snippetsMenuOpen: boolean;
  private declare findOpen: boolean;
  private declare findQuery: string;
  private declare findReplaceText: string;
  private declare findCaseSensitive: boolean;
  private declare findWholeWord: boolean;
  private declare findCurrentIndex: number;
  private declare dragActive: boolean;
  private declare tabEscaped: boolean;
  private declare dictationState: WarTextAreaDictationState;
  private declare speakingState: WarTextAreaSpeakingState;
  private declare speechStatusMessage: string;
  private declare activePlaceholderIndex: number;
  private declare copyState: 'idle' | 'copied' | 'error';
  private declare hasPrefixSlot: boolean;
  private declare hasSuffixSlot: boolean;
  private declare hasActionsSlot: boolean;
  private declare hasHeaderSlot: boolean;
  private declare hasFooterSlot: boolean;
  private declare internalSaveState: WarTextAreaSaveState;
  private declare internalSavedAt: number | undefined;
  private declare saveTimeTick: number;
  private declare draftBannerState: 'none' | 'restored' | 'conflict';
  private declare draftConflictRecord: WarTextAreaDraftRecord | undefined;
  private declare editingAltAttachmentId: string | null;
  private declare altDraftText: string;
  private declare activeAnnotationId: string | null;
  private declare annotationComposerOpen: boolean;
  private declare annotationComposerText: string;
  private declare annotationReplyText: string;
  private declare versionsOpen: boolean;
  private declare selectedVersionId: string | null;
  private declare transformLoading: boolean;
  private declare transformPreview:
    | {
        action?: string;
        originalText: string;
        text: string;
        summary?: string;
        language?: string;
      }
    | undefined;
  private declare transformError: string;
  private declare canUndoTransform: boolean;
  private declare selectedEncoding: WarTextAreaFileEncoding;
  private declare selectedLineEnding: WarTextAreaLineEnding;
  private declare recentValuesOpen: boolean;
  private declare storedRecentValues: readonly string[];
  private declare previewMode: WarTextAreaPreviewMode;
  private declare includeQuotedReply: boolean;
  private declare emailGuardError: string;
  private declare fieldsetDisabled: boolean;
  declare ariaDescribedby: string | null;
  declare hideLabel: boolean;
  declare announceLevel: 'off' | 'brief' | 'verbose';
  declare textAlternative: 'hidden' | 'assistive' | 'visible';
  declare lineSemantics: boolean;
  declare pointerDisabled: boolean;
  declare tooltip: string;
  declare tooltipDelay: number;
  declare showOnFocus: boolean;
  declare showOnHover: boolean;
  declare forcedColors: boolean;
  declare motion: 'auto' | 'reduce' | 'full';
  declare touchTargets: boolean;
  declare changeSummary: string;
  declare theme: 'light' | 'dark' | 'auto' | 'high-contrast';
  declare tokens: Record<string, string> | undefined;
  declare brand:
    | string
    | { color: string; radius?: string; font?: string; scheme?: 'light' | 'dark' }
    | undefined;
  declare palette:
    | string
    | {
        kind: 'sequential' | 'diverging' | 'categorical';
        colors: readonly string[];
        colorBlindSafe?: boolean;
      }
    | undefined;
  declare colorScale:
    | 'auto'
    | 'accessible'
    | 'sequential'
    | 'diverging'
    | 'categorical';
  declare fontScale: number;
  declare nonce: string;
  declare strictCsp: boolean;
  declare numberFormat: Intl.NumberFormatOptions | undefined;
  declare date: string;
  declare dateFormat: Intl.DateTimeFormatOptions | undefined;
  declare calendar: string;
  declare timeZone: string;
  declare bidi: 'isolate' | 'plaintext' | 'none';
  declare isolate: boolean;
  declare numberingSystem: string;
  declare messages: Readonly<Record<string, Message>> | undefined;
  declare messageFormat: Message | undefined;
  declare pluralRules: Intl.PluralRulesOptions | undefined;
  declare currency: string;
  declare unit: string;
  declare unitSystem: 'metric' | 'imperial' | undefined;
  declare collator: Intl.CollatorOptions | undefined;
  declare abbreviate: number | undefined;
  declare pseudoLocale: boolean;
  declare writingMode: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';
  declare deferExternalUpdates: boolean;
  declare container: string | HTMLElement | undefined;
  declare tagPrefix: string;
  declare renderBudget: number;
  declare maxPoints: number | undefined;
  declare sampling: 'none' | 'head-tail' | 'stride' | 'summary';
  declare windowing: boolean;
  declare animated: boolean;
  declare paused: boolean;
  declare lazyParts: boolean;
  declare sharedObservers: boolean;
  declare lazy: boolean;
  declare emptyMessage: string;
  declare loading: boolean;
  declare partial: boolean;
  declare partialMessage: string;
  declare invalid: boolean;
  declare invalidMessage: string;
  declare resizeMode: 'auto' | 'observer' | 'compact' | 'none';
  declare minSize: string;
  declare testHooks: boolean;
  declare clock: (() => number) | undefined;
  declare fixedLocale: string;
  declare diagnosticsPanel: boolean;
  declare featureLoader: ((feature: string) => Promise<unknown>) | undefined;
  private declare focusVisible: boolean;
  private declare tooltipOpen: boolean;
  private declare systemReducedMotion: boolean;
  private declare hovered: boolean;
  private declare hasSelection: boolean;
  private declare hasLabelSlot: boolean;
  private declare hasTooltipSlot: boolean;
  private declare hasEmptySlot: boolean;
  private declare systemDarkScheme: boolean;
  private declare scopedThemeState: WarTextAreaResolvedTheme | undefined;
  private declare scopedDensityState:
    | 'compact'
    | 'comfortable'
    | 'spacious'
    | undefined;
  private declare autoGrowHeightPx: number | undefined;
  private declare autoGrowOverflowY: 'auto' | 'hidden' | undefined;
  private declare partsActivated: boolean;
  private declare containerTierState: WarTextAreaContainerTier;
  private declare boundaryErrorState: WarTextAreaErrorBoundaryState;
  private declare invalidDataReasonState: string | null;
  private declare incrementalAnimating: boolean;
  private declare lazyFeatureState: Record<
    WarTextAreaLazyFeature,
    WarTextAreaLazyFeatureStatus
  >;
  private declare diagnosticsTab: 'timings' | 'warnings' | 'events';

  private readonly textareaId = `war-text-area-${++nextId}`;
  private readonly reasonId = `${this.textareaId}-reason`;
  private readonly errorId = `${this.textareaId}-error`;
  private readonly warningId = `${this.textareaId}-warning`;
  private readonly successId = `${this.textareaId}-success`;
  private readonly hintId = `${this.textareaId}-hint`;
  private readonly tabHintId = `${this.textareaId}-tab-hint`;
  private readonly busyId = `${this.textareaId}-busy`;
  private readonly counterId = `${this.textareaId}-counter`;
  private readonly a11ySummaryId = `${this.textareaId}-a11y-summary`;
  private readonly externalLabelId = `${this.textareaId}-ext-label`;
  private readonly externalDescId = `${this.textareaId}-ext-desc`;
  private readonly textAlternativeId = `${this.textareaId}-text-alt`;
  private readonly tooltipId = `${this.textareaId}-tooltip`;
  private readonly mentionListId = `${this.textareaId}-mentions`;
  private readonly chatHintId = `${this.textareaId}-chat-hint`;
  private readonly promptsId = `${this.textareaId}-prompts`;
  private readonly smsStatusId = `${this.textareaId}-sms`;
  private readonly reviewHintId = `${this.textareaId}-review-hint`;
  private readonly notePreviewId = `${this.textareaId}-note`;
  private readonly bioPreviewId = `${this.textareaId}-bio`;
  private readonly commentPreviewId = `${this.textareaId}-comment-preview`;
  private readonly commentWriteTabId = `${this.textareaId}-tab-write`;
  private readonly commentPreviewTabId = `${this.textareaId}-tab-preview`;
  private readonly internals: ElementInternals | undefined;
  private readonly live: LiveRegionController;
  private committedValue = '';
  private lastWarChangeValue: string | undefined;
  private pendingExternalValue: string | undefined;
  private portalHost: HTMLElement | null = null;
  private portalShadow: ShadowRoot | null = null;
  private readonly portalInstanceId = ++nextId;
  private initializedDefault = false;
  private isComposing = false;
  private pendingInternalValue: string | undefined;
  private spellcheckSet = false;
  private autocorrectSet = false;
  private autocapitalizeSet = false;
  private autocompleteSet = false;
  private historyEntries: WarTextAreaHistoryEntry[] = [
    {
      value: '',
      selectionStart: 0,
      selectionEnd: 0,
      timestamp: 0,
      groupKind: 'discrete',
    },
  ];
  private historyIndex = 0;
  private activeMention: ActiveMentionMatch | undefined;
  private mentionResults: WarTextAreaMentionItem[] = [];
  private mentionTokens: WarTextAreaMentionToken[] = [];
  private lastMentionQueryKey = '';
  private activePlaceholders: WarTextAreaSnippetPlaceholder[] = [];
  private findMatches: WarTextAreaFindMatch[] = [];
  private findRegex = false;
  private pendingTypographyRevert: TypographyReplacement | undefined;
  private activeRecognition: { stop?: () => void; abort?: () => void } | undefined;
  private pendingFocus: FocusOptions | undefined;
  private savedSelection: { start: number; end: number } | undefined;
  private lastReportedSelection: { start: number; end: number } | undefined;
  private resizeObserver: ResizeObserver | undefined;
  private asyncTimer: ReturnType<typeof setTimeout> | undefined;
  private asyncController: AbortController | undefined;
  private asyncRequestId = 0;
  private copyResetTimer: ReturnType<typeof setTimeout> | undefined;
  private fullscreenReturnTarget: 'button' | 'textarea' | null = null;
  private rowsExplicitlySet = false;
  private autoGrowExplicitlySet = false;
  private maxRowsExplicitlySet = false;
  private wrapExplicitlySet = false;
  private lineNumbersExplicitlySet = false;
  private copyButtonExplicitlySet = false;
  private tabBehaviorExplicitlySet = false;
  private showCountExplicitlySet = false;
  private attachableExplicitlySet = false;
  private fontFamilyExplicitlySet = false;
  private maxLengthExplicitlySet = false;
  private lastSmsKey = '';
  private lastNoteKey = '';
  private lastReviewKey = '';
  private lastPreviewRenderKey = '';
  private internalTranslations: Record<string, string> = {};
  private inlineOriginalValue = '';
  private inlinePendingFocusTextarea = false;
  private boundExternalForm: HTMLFormElement | null = null;
  private syntaxCache:
    | {
        text: string;
        highlight: WarTextAreaHighlightInput;
        active: boolean;
        spans: ReturnType<typeof collectSyntaxHighlightSpans>['spans'];
      }
    | undefined;
  private gutterMirror: HTMLElement | undefined;
  private lastLimitState: 'ok' | 'near' | 'at' | 'over' = 'ok';
  private lastAnnouncedError = '';
  private lastAnnouncedWarning = '';
  private static readonly instances = new Set<WarTextArea>();
  private lastNotifiedLocale: string | undefined;
  private lastLoadedLocale: string | undefined;
  private lastValidateKey = '';
  private autosaveTimer: ReturnType<typeof setTimeout> | undefined;
  private saveTimeInterval: ReturnType<typeof setInterval> | undefined;
  private lastAnnouncedSaveKey = '';
  private draftRestoreChecked = false;
  private readonly createdObjectUrls = new Set<string>();
  private transformRequestId = 0;
  private lastResolvedMentionsKey = '';
  private lastRemoteAnnounceAt = 0;
  private announceQueue: string[] = [];
  private announceTimer: ReturnType<typeof setTimeout> | undefined;
  private tooltipShowTimer: ReturnType<typeof setTimeout> | undefined;
  private tooltipHideTimer: ReturnType<typeof setTimeout> | undefined;
  private tooltipDismissed = false;
  private tooltipHovered = false;
  private lastInputMethodKeyboard = false;
  private warnedMissingLabel = false;
  private changeBaseline: WarTextAreaChangeSnapshot | undefined;
  private lastAnnouncedLineCount: number | undefined;
  private lastFocusedPopupId: 'emoji' | 'snippets' | 'find' | 'versions' | 'recent' | 'annotation' | null = null;
  private motionMediaQuery: MediaQueryList | undefined;
  private colorSchemeMediaQuery: MediaQueryList | undefined;
  private themeMutationObserver: MutationObserver | undefined;
  private dynamicStyleSheet: CSSStyleSheet | undefined;
  private dynamicStyleElement: HTMLStyleElement | undefined;
  private densityExplicitlySet = false;
  private lastCspStyleText = '';
  private perfTracker = createPerfTracker();
  private renderStartTimeMs = 0;
  private layoutSyncFrameId: number | undefined;
  private layoutSyncMicrotaskPending = false;
  private layoutSyncPendingReasons = new Set<'autogrow' | 'scroll' | 'gutter'>();
  private unobserveSharedResize: (() => void) | undefined;
  private unobserveSharedIntersection: (() => void) | undefined;
  private containerWidthPx = 0;
  private containerHeightPx = 0;
  private containerHidden = false;
  private lastReportedSizeKey = '';
  private pendingIncrementalPatch: WarTextAreaIncrementalUpdate | undefined;
  private incrementalAnimTimer: ReturnType<typeof setTimeout> | undefined;
  private eventLogEntries: WarTextAreaEventLogEntry[] = [];
  private eventLogSeq = 0;
  private idCounter = 0;
  private lastGoodValue = '';
  private lastGoodPreviewNode: Node | undefined;
  private destroyedState = false;
  private previouslyFocusedElement: HTMLElement | null = null;
  private hadFocusOnDisconnect = false;
  private activePointerDrag:
    | {
        pointerId: number;
        startX: number;
        startY: number;
        startWidth: number;
        startHeight: number;
      }
    | undefined;

  constructor() {
    super();
    const preUpgradeProps: Array<[string, unknown]> = [];
    for (const key of Object.keys(WarTextArea.properties)) {
      if (Object.prototype.hasOwnProperty.call(this, key)) {
        preUpgradeProps.push([key, (this as unknown as Record<string, unknown>)[key]]);
        delete (this as unknown as Record<string, unknown>)[key];
      }
    }
    this.value = '';
    this.defaultValue = '';
    this.name = '';
    this.label = '';
    this.floatingLabel = false;
    this.labelPlacement = 'above';
    this.placeholder = '';
    this.rows = DEFAULT_ROWS;
    this.minRows = undefined;
    this.maxRows = undefined;
    this.autoGrow = false;
    this.resize = 'vertical';
    this.minHeight = '';
    this.maxHeight = '';
    this.minWidth = '';
    this.maxWidth = '';
    this.cols = undefined;
    this.wrap = 'soft';
    this.disabled = false;
    this.readOnly = false;
    this.disabledReason = '';
    this.readOnlyReason = '';
    this.fontFamily = '';
    this.fontSize = '';
    this.lineHeight = '';
    this.controlled = false;
    this.autofocus = false;
    this.selectOnFocus = false;
    this.selectionStart = undefined;
    this.selectionEnd = undefined;
    this.maxLength = undefined;
    this.showCount = false;
    this.countMode = 'grapheme';
    this.warnThreshold = DEFAULT_WARN_THRESHOLD;
    this.showWords = false;
    this.showLines = false;
    this.required = false;
    this.minLength = undefined;
    this.softLimit = undefined;
    this.hardLimit = undefined;
    this.maxLines = undefined;
    this.maxLineLength = undefined;
    this.lineLimitMode = 'block';
    this.pattern = '';
    this.patternMessage = '';
    this.validators = [];
    this.blocklist = [];
    this.sanitizeBlocklist = false;
    this.blocklistMessage = '';
    this.error = '';
    this.hint = '';
    this.success = '';
    this.warn = '';
    this.warnRules = [];
    this.validateOn = 'input';
    this.asyncValidator = undefined;
    this.debounce = DEFAULT_DEBOUNCE_MS;
    this.touched = false;
    this.ariaLabel = null;
    this.ariaLabelledby = null;
    this.locale = '';
    this.i18n = undefined;
    this.historyLimit = DEFAULT_HISTORY_LIMIT;
    this.historyControls = false;
    this.historyProgrammatic = 'record';
    this.triggers = [];
    this.mentions = [];
    this.emojiPicker = false;
    this.emojiSkinTone = 0;
    this.snippets = [];
    this.findEnabled = false;
    this.shortcuts = false;
    this.continueLists = false;
    this.tabBehavior = 'focus';
    this.spellcheck = true;
    this.autocorrect = true;
    this.autocapitalize = 'sentences';
    this.autocomplete = '';
    this.codeMode = false;
    this.pasteRules = undefined;
    this.dropText = false;
    this.acceptFiles = '';
    this.maxDropFileSize = DEFAULT_DROP_MAX_BYTES;
    this.typography = false;
    this.typographyLocale = '';
    this.dictation = false;
    this.readAloud = false;
    this.size = 'md';
    this.density = 'comfortable';
    this.variant = 'outlined';
    this.toolbar = undefined;
    this.toolbarPosition = 'header';
    this.clearable = false;
    this.copyButton = false;
    this.scrollbar = 'auto';
    this.fullscreen = false;
    this.fullscreenOpen = false;
    this.lineNumbers = false;
    this.gutterMarkers = undefined;
    this.highlight = undefined;
    this.sendOnEnter = undefined;
    this.attachments = [];
    this.clearOnSend = true;
    this.autosave = false;
    this.draftKey = '';
    this.draftStorage = undefined;
    this.saveState = 'idle';
    this.savedAt = undefined;
    this.attachable = false;
    this.maxFiles = undefined;
    this.maxFileSize = undefined;
    this.pasteImages = false;
    this.maxImages = undefined;
    this.imagePasteHandler = undefined;
    this.uploadHandler = undefined;
    this.annotations = [];
    this.annotatable = false;
    this.versions = [];
    this.versionHistory = false;
    this.maxVersions = DEFAULT_MAX_VERSIONS;
    this.cursors = [];
    this.remoteChange = undefined;
    this.transform = undefined;
    this.transformActions = [];
    this.importExport = false;
    this.defaultEncoding = 'utf-8';
    this.defaultLineEnding = 'lf';
    this.importLargeFileWarnBytes = DEFAULT_LARGE_IMPORT_WARN_BYTES;
    this.recentValues = false;
    this.maxRecentValues = DEFAULT_MAX_RECENT_VALUES;
    this.sensitive = false;
    this.submitAs = 'text';
    this.preview = undefined;
    this.prompts = [];
    this.smsRules = undefined;
    this.signature = '';
    this.quotedText = '';
    this.sendGuard = true;
    this.rating = 0;
    this.maxRating = 5;
    this.reviewTags = [];
    this.selectedTags = [];
    this.deriveTitle = undefined;
    this.languages = [];
    this.activeLanguage = '';
    this.translations = {};
    this.codeLanguage = '';
    this.editing = false;
    this.emptyText = '';
    this.testing = false;
    this.focused = false;
    this.manualHeight = undefined;
    this.manualWidth = undefined;
    this.validating = false;
    this.reported = false;
    this.transientNotice = '';
    this.asyncResult = undefined;
    this.mentionOpen = false;
    this.mentionActiveIndex = 0;
    this.emojiPickerOpen = false;
    this.emojiSearchQuery = '';
    this.recentEmojis = [];
    this.snippetsMenuOpen = false;
    this.findOpen = false;
    this.findQuery = '';
    this.findReplaceText = '';
    this.findCaseSensitive = false;
    this.findWholeWord = false;
    this.findCurrentIndex = -1;
    this.dragActive = false;
    this.tabEscaped = false;
    this.dictationState = 'idle';
    this.speakingState = 'idle';
    this.speechStatusMessage = '';
    this.activePlaceholderIndex = -1;
    this.copyState = 'idle';
    this.hasPrefixSlot = false;
    this.hasSuffixSlot = false;
    this.hasActionsSlot = false;
    this.hasHeaderSlot = false;
    this.hasFooterSlot = false;
    this.internalSaveState = 'idle';
    this.internalSavedAt = undefined;
    this.saveTimeTick = 0;
    this.draftBannerState = 'none';
    this.draftConflictRecord = undefined;
    this.editingAltAttachmentId = null;
    this.altDraftText = '';
    this.activeAnnotationId = null;
    this.annotationComposerOpen = false;
    this.annotationComposerText = '';
    this.annotationReplyText = '';
    this.versionsOpen = false;
    this.selectedVersionId = null;
    this.transformLoading = false;
    this.transformPreview = undefined;
    this.transformError = '';
    this.canUndoTransform = false;
    this.selectedEncoding = 'utf-8';
    this.selectedLineEnding = 'lf';
    this.recentValuesOpen = false;
    this.storedRecentValues = [];
    this.previewMode = 'write';
    this.includeQuotedReply = true;
    this.emailGuardError = '';
    this.fieldsetDisabled = false;
    this.ariaDescribedby = null;
    this.hideLabel = false;
    this.announceLevel = 'brief';
    this.textAlternative = 'hidden';
    this.lineSemantics = true;
    this.pointerDisabled = false;
    this.tooltip = '';
    this.tooltipDelay = 200;
    this.showOnFocus = true;
    this.showOnHover = true;
    this.forcedColors = false;
    this.motion = 'auto';
    this.touchTargets = false;
    this.changeSummary = '';
    this.theme = 'auto';
    this.tokens = undefined;
    this.brand = undefined;
    this.palette = undefined;
    this.colorScale = 'auto';
    this.fontScale = 1;
    this.nonce = '';
    this.strictCsp = false;
    this.numberFormat = undefined;
    this.date = '';
    this.dateFormat = undefined;
    this.calendar = '';
    this.timeZone = '';
    this.bidi = 'isolate';
    this.isolate = true;
    this.numberingSystem = '';
    this.messages = undefined;
    this.messageFormat = undefined;
    this.pluralRules = undefined;
    this.currency = '';
    this.unit = '';
    this.unitSystem = undefined;
    this.collator = undefined;
    this.abbreviate = undefined;
    this.pseudoLocale = false;
    this.writingMode = 'horizontal-tb';
    this.deferExternalUpdates = false;
    this.container = undefined;
    this.tagPrefix = '';
    this.renderBudget = DEFAULT_RENDER_BUDGET_MS;
    this.maxPoints = undefined;
    this.sampling = 'none';
    this.windowing = false;
    this.animated = true;
    this.paused = false;
    this.lazyParts = false;
    this.sharedObservers = true;
    this.lazy = false;
    this.emptyMessage = '';
    this.loading = false;
    this.partial = false;
    this.partialMessage = '';
    this.invalid = false;
    this.invalidMessage = '';
    this.resizeMode = 'auto';
    this.minSize = '';
    this.testHooks = true;
    this.clock = undefined;
    this.fixedLocale = '';
    this.diagnosticsPanel = false;
    this.featureLoader = undefined;
    this.partsActivated = false;
    this.containerTierState = 'full';
    this.boundaryErrorState = {
      hasError: false,
      source: '',
      message: '',
      recoverable: true,
      timestamp: 0,
      lastGoodValue: '',
      retryCount: 0,
    };
    this.invalidDataReasonState = null;
    this.incrementalAnimating = false;
    this.lazyFeatureState = {
      editing: { feature: 'editing', status: 'idle' },
      collaboration: { feature: 'collaboration', status: 'idle' },
      'import-export': { feature: 'import-export', status: 'idle' },
      diagnostics: { feature: 'diagnostics', status: 'idle' },
    };
    this.diagnosticsTab = 'timings';
    this.focusVisible = false;
    this.tooltipOpen = false;
    this.systemReducedMotion = false;
    this.hovered = false;
    this.hasSelection = false;
    this.hasLabelSlot = false;
    this.hasTooltipSlot = false;
    this.hasEmptySlot = false;
    this.systemDarkScheme = false;
    this.scopedThemeState = undefined;
    this.scopedDensityState = undefined;
    this.autoGrowHeightPx = undefined;
    this.autoGrowOverflowY = undefined;
    this.internals =
      typeof this.attachInternals === 'function'
        ? this.attachInternals()
        : undefined;
    this.live = new LiveRegionController(this, { debounce: 0 });
    for (const [key, val] of preUpgradeProps) {
      (this as unknown as Record<string, unknown>)[key] = val;
    }
  }

  static readonly tokens = textAreaTokens;
  static readonly parts = textAreaParts;
  static readonly states = textAreaStates;
  static readonly palettes = palettes;
  static readonly ThemeProvider = createTextAreaThemeProvider;

  /** Registers an isolated custom-element tag name for micro-frontends without global clashes. */
  static registerAs(
    tagName: string,
    registry: CustomElementRegistry = customElements,
  ): typeof WarTextArea {
    if (!/^[a-z][.0-9_a-z-]*-[.0-9_a-z-]*$/.test(tagName)) {
      throw new TypeError(`Invalid custom element name: ${tagName}`);
    }
    const existing = registry.get(tagName);
    if (existing) {
      if (
        existing !== WarTextArea &&
        !(existing.prototype instanceof WarTextArea)
      ) {
        throw new DOMException(
          `Custom element already defined: ${tagName}`,
          'NotSupportedError',
        );
      }
      return existing as typeof WarTextArea;
    }
    const inferredPrefix = tagName.endsWith('-text-area')
      ? tagName.slice(0, -'-text-area'.length)
      : '';
    class ScopedWarTextArea extends WarTextArea {
      override connectedCallback(): void {
        if (inferredPrefix && !this.tagPrefix && !this.hasAttribute('tag-prefix')) {
          this.tagPrefix = inferredPrefix;
        }
        super.connectedCallback();
      }
    }
    registry.define(tagName, ScopedWarTextArea);
    return ScopedWarTextArea;
  }

  /** Effective tag prefix for this instance (explicit `tagPrefix`, tag name prefix, or `'war'`). */
  get resolvedTagPrefix(): string {
    if (this.tagPrefix) return this.tagPrefix;
    return this.localName.endsWith('-text-area')
      ? this.localName.slice(0, -'-text-area'.length)
      : 'war';
  }

  /** Whether an external update is waiting until the user finishes editing. */
  get hasPendingExternalUpdate(): boolean {
    return this.pendingExternalValue !== undefined;
  }

  /** Pending external value queued while `deferExternalUpdates` is active, if any. */
  get pendingExternalUpdateValue(): string | undefined {
    return this.pendingExternalValue;
  }

  /** Returns the active portal host element when `container` is used, or `null`. */
  getPortalElement(): HTMLElement | null {
    return this.portalHost;
  }

  /**
   * Applies an external value update, deferring it until editing ends if
   * `deferExternalUpdates` is enabled and the textarea is focused or composing.
   */
  applyExternalUpdate(nextValue: string): boolean {
    const valid = safeString(nextValue);
    if (valid === undefined) return false;
    if (
      this.deferExternalUpdates &&
      !this.controlled &&
      (this.focused || this.isComposing)
    ) {
      this.pendingExternalValue = valid;
      const notice = this.t('textAreaExternalUpdateDeferred');
      this.transientNotice = notice;
      this.announce(notice);
      return false;
    }
    this.pendingExternalValue = undefined;
    this.setValue(valid);
    const notice = this.t('textAreaExternalUpdateApplied');
    this.transientNotice = notice;
    this.announce(notice);
    return true;
  }

  /** Flushes any deferred external update immediately. */
  flushExternalUpdate(): boolean {
    if (this.pendingExternalValue === undefined) return false;
    const nextValue = this.pendingExternalValue;
    this.pendingExternalValue = undefined;
    this.setValue(nextValue);
    const notice = this.t('textAreaExternalUpdateApplied');
    this.transientNotice = notice;
    this.announce(notice);
    return true;
  }

  /**
   * Registers or overrides built-in message templates for a locale across all
   * `war-text-area` instances. Invalid templates are skipped and reported by key.
   */
  static setMessages(
    locale: string,
    entries: Readonly<Record<string, unknown>>,
  ): Record<string, string[]> {
    const rejected = catalog.register(locale, entries);
    for (const instance of WarTextArea.instances) {
      instance.requestUpdate();
    }
    return rejected;
  }

  /** Merges message overrides onto this `war-text-area` instance only. */
  setMessages(entries: Readonly<Record<string, Message>>): void {
    this.messages = { ...this.messages, ...entries };
  }

  /** Active canonical BCP 47 locale resolved from `locale`, ancestor `lang`, or document `lang`. */
  get effectiveLocale(): string {
    return this.activeLocale();
  }

  /** Active writing direction (`ltr` or `rtl`) resolved from `dir`, `auto`, ancestor `dir`, or `locale`. */
  get resolvedDirection(): 'ltr' | 'rtl' {
    const explicit = this.getAttribute('dir')?.trim().toLowerCase();
    if (explicit === 'ltr' || explicit === 'rtl') return explicit;
    if (explicit === 'auto') {
      const detected = detectDirection(
        this.value || this.label || this.placeholder || '',
      );
      if (detected) return detected;
    }
    const inherited = closestAttribute(
      this,
      'dir',
      (v) => {
        const norm = v.trim().toLowerCase();
        return norm === 'ltr' || norm === 'rtl';
      },
      false,
    )?.toLowerCase();
    if (inherited === 'ltr' || inherited === 'rtl') return inherited;
    const ownLocale =
      validBcp47Locale(this.locale) ??
      validBcp47Locale(this.getAttribute('lang'));
    if (ownLocale) return resolveDirection(ownLocale);
    return this.direction;
  }

  /** Formatted date string derived from `date`, `dateFormat`, `calendar`, `timeZone`, and `locale`. */
  get formattedDate(): string | undefined {
    return formatTextAreaDate(this.date, {
      locale: this.activeLocale(),
      dateFormat: this.dateFormat,
      calendar: this.calendar,
      timeZone: this.timeZone,
      numberingSystem: this.numberingSystem,
    });
  }

  /** First day of the week (`1` = Monday .. `7` = Sunday) for the active locale region. */
  get weekStart(): number {
    return getLocaleWeekStart(this.activeLocale());
  }

  /** Formats a number using the active locale, `numberingSystem`, and `numberFormat`. */
  formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
    try {
      if (!this.numberingSystem && !this.numberFormat && !options) {
        return getSharedNumberFormatter(this.activeLocale()).format(value);
      }
      return formatTextAreaNumber(value, {
        locale: this.activeLocale(),
        numberingSystem: this.numberingSystem,
        numberFormat: options ?? this.numberFormat,
      });
    } catch (err) {
      this.captureBoundaryError('formatNumber', err);
      return String(value);
    }
  }

  /** Formats an amount with configured `currency`, `unit`, `unitSystem`, and `numberingSystem`. */
  formatQuantity(
    amount: number,
    options?: {
      unitDisplay?: 'short' | 'narrow' | 'long';
      currencyDisplay?: 'symbol' | 'narrowSymbol' | 'code' | 'name';
    },
  ): string {
    return formatTextAreaQuantity(amount, {
      locale: this.activeLocale(),
      currency: this.currency,
      unit: this.unit,
      unitSystem: normalizeUnitSystem(this.unitSystem),
      numberingSystem: this.numberingSystem,
      numberFormat: this.numberFormat,
      unitDisplay: options?.unitDisplay,
      currencyDisplay: options?.currencyDisplay,
    });
  }

  /** Formats a date or timestamp using the active locale, `calendar`, `timeZone`, and `dateFormat`. */
  formatDateValue(
    value: Date | number | string,
    options?: Intl.DateTimeFormatOptions,
  ): string | undefined {
    return formatTextAreaDate(value, {
      locale: this.activeLocale(),
      dateFormat: options ?? this.dateFormat,
      calendar: this.calendar,
      timeZone: this.timeZone,
      numberingSystem: this.numberingSystem,
    });
  }

  /** Formats a plain, plural, or select message template using the active locale and `pluralRules`. */
  formatMessageTemplate(
    template: Message,
    values: MessageValues = {},
  ): string {
    return formatTextAreaMessage(template, this.activeLocale(), values, {
      numberingSystem: this.numberingSystem,
      numberFormat: this.numberFormat,
      pluralRules: this.pluralRules,
    });
  }

  /** Returns the LDML plural category (`zero`, `one`, `two`, `few`, `many`, `other`) for `count`. */
  pluralCategory(count: number): Intl.LDMLPluralRule {
    try {
      return getSharedPluralRules(this.activeLocale(), this.pluralRules).select(
        count,
      );
    } catch {
      return getSharedPluralRules(this.activeLocale()).select(count);
    }
  }

  /**
   * @private
   * Alias for `emptyMessage` kept private to prevent Blazor slot vs property collisions.
   */
  get emptyContent(): string {
    return this.emptyMessage;
  }

  /** @private */
  set emptyContent(value: string) {
    this.emptyMessage = safeString(value) ?? '';
  }

  /** Canonical reference states for visual regression and accessibility checks. */
  static readonly referenceStates: readonly WarTextAreaReferenceStateSpec[] =
    WAR_TEXT_AREA_REFERENCE_STATES;

  /** Canonical reference states for visual regression and accessibility checks. */
  get referenceStates(): readonly WarTextAreaReferenceStateSpec[] {
    return WAR_TEXT_AREA_REFERENCE_STATES;
  }

  /** Live rendering and frame-budget performance metrics for this instance. */
  get perf(): WarTextAreaPerfMetrics {
    return snapshotPerfMetrics(this.perfTracker, this.renderBudget);
  }

  /** Current error boundary status and last known good value. */
  get errorState(): WarTextAreaErrorBoundaryState {
    return { ...this.boundaryErrorState };
  }

  /** Current measured container dimensions and responsive tier. */
  get containerSize(): WarTextAreaContainerSize {
    const mode = normalizeResizeMode(this.resizeMode);
    const tier =
      mode === 'compact' ? 'compact' : this.containerTierState;
    return {
      width: this.containerWidthPx,
      height: this.containerHeightPx,
      tier,
      hidden: this.containerHidden,
    };
  }

  /** Bounded ring buffer of recent `war-*` events emitted by this instance. */
  get eventLog(): readonly WarTextAreaEventLogEntry[] {
    if (!this.testHooks) return [];
    return this.eventLogEntries.slice();
  }

  /** Clears the recorded local event log. */
  clearEventLog(): void {
    this.eventLogEntries = [];
  }

  /** Returns active large-data summarisation, sampling, or windowing status. */
  getLargeDataSummary(): WarTextAreaLargeDataSummary {
    const anchorOffset =
      this.selectionStart ?? this.savedSelection?.start ?? 0;
    return summarizeLargeText(this.value, {
      maxPoints: this.maxPoints,
      sampling: normalizeSamplingMode(this.sampling),
      windowing: this.windowing,
      anchorOffset,
    });
  }

  /**
   * Applies an incremental text patch while reusing existing DOM elements.
   * Queues the patch without doing layout/DOM work while `paused` is true.
   */
  applyIncrementalUpdate(
    patch: string | WarTextAreaIncrementalUpdate,
  ): boolean {
    const previousValue = this.value;
    if (this.paused) {
      const base = this.pendingIncrementalPatch
        ? applyIncrementalPatch(this.value, this.pendingIncrementalPatch)
        : this.value;
      const merged = applyIncrementalPatch(base, patch);
      this.pendingIncrementalPatch = {
        value: merged,
        source:
          typeof patch === 'object' && patch?.source
            ? patch.source
            : 'programmatic',
      };
      this.emit<WarTextAreaIncrementalUpdateDetail>(
        'text-area-incremental-update',
        {
          value: merged,
          previousValue,
          changedStart: 0,
          changedEnd: 0,
          reusedElements: true,
          animated: false,
          paused: true,
        },
      );
      return false;
    }

    const nextValue = applyIncrementalPatch(previousValue, patch);
    const diff = computeIncrementalDiff(previousValue, nextValue);
    if (!diff.changed) return false;

    const source: WarTextAreaEventSource =
      typeof patch === 'object' && patch?.source ? patch.source : 'programmatic';

    this.pendingInternalValue = nextValue;
    this.value = nextValue;
    this.committedValue = nextValue;
    const ta = this.textareaElement;
    if (ta && ta.value !== nextValue) {
      ta.value = nextValue;
    }
    this.syncFormValue();

    const shouldAnimate = Boolean(this.animated) && !this.isMotionReduced;
    if (shouldAnimate) {
      this.triggerIncrementalAnimation();
    }

    this.emit<WarTextAreaIncrementalUpdateDetail>(
      'text-area-incremental-update',
      {
        value: nextValue,
        previousValue,
        changedStart: diff.start,
        changedEnd: diff.end,
        reusedElements: true,
        animated: shouldAnimate,
        paused: false,
      },
    );
    const detail: WarTextAreaChangeDetail = {
      value: nextValue,
      previousValue,
      programmatic: true,
      source,
    };
    this.emit<WarTextAreaChangeDetail>('text-area-change', detail);
    if (this.lastWarChangeValue !== nextValue) {
      this.emitWarChange(detail);
    }
    return true;
  }

  /** Pauses incremental updates and animations until `resume()` is called. */
  pause(): void {
    this.paused = true;
    this.incrementalAnimating = false;
    if (this.incrementalAnimTimer !== undefined) {
      clearTimeout(this.incrementalAnimTimer);
      this.incrementalAnimTimer = undefined;
    }
  }

  /** Resumes incremental updates and flushes any coalesced pending patch. */
  resume(): void {
    this.paused = false;
    if (this.pendingIncrementalPatch) {
      const pending = this.pendingIncrementalPatch;
      this.pendingIncrementalPatch = undefined;
      this.applyIncrementalUpdate(pending);
    }
  }

  /** Releases all listeners, timers, observers, caches, and restores focus if needed. */
  destroy(): void {
    const activeShadowEl = this.getShadowActiveElement();
    const shouldRestore =
      this.focused ||
      Boolean(activeShadowEl) ||
      this.ownerDocument.activeElement === this;
    const restoreTarget = this.previouslyFocusedElement;
    this.destroyedState = true;
    this.cleanupResources();
    this.historyEntries = [];
    this.historyIndex = 0;
    this.syntaxCache = undefined;
    this.eventLogEntries = [];
    this.pendingIncrementalPatch = undefined;
    this.lastGoodPreviewNode = undefined;
    this.perfTracker = createPerfTracker();
    if (shouldRestore && restoreTarget && restoreTarget.isConnected) {
      restoreTarget.focus();
    }
  }

  /** Lazily loads an optional feature module on demand, falling back cleanly on error. */
  async loadFeature(feature: WarTextAreaLazyFeature): Promise<boolean> {
    const current = this.lazyFeatureState[feature];
    if (current?.status === 'loaded') return true;
    this.lazyFeatureState = {
      ...this.lazyFeatureState,
      [feature]: { feature, status: 'loading' },
    };
    this.announce(this.t('textAreaLazyLoading', { feature }));
    this.emit<WarTextAreaFeatureLoadDetail>('text-area-feature-load', {
      feature,
      status: 'loading',
    });
    try {
      await loadTextAreaFeatureModule(feature, this.featureLoader);
      this.lazyFeatureState = {
        ...this.lazyFeatureState,
        [feature]: { feature, status: 'loaded' },
      };
      this.emit<WarTextAreaFeatureLoadDetail>('text-area-feature-load', {
        feature,
        status: 'loaded',
      });
      return true;
    } catch (err) {
      const msg = formatBoundaryError(err);
      this.lazyFeatureState = {
        ...this.lazyFeatureState,
        [feature]: { feature, status: 'error', error: msg },
      };
      this.announce(this.t('textAreaLazyFallback', { feature }));
      this.emit<WarTextAreaFeatureLoadDetail>('text-area-feature-load', {
        feature,
        status: 'error',
        error: msg,
      });
      return false;
    }
  }

  /** Returns the load status of every lazy feature module. */
  getLazyStatus(): Readonly<
    Record<WarTextAreaLazyFeature, WarTextAreaLazyFeatureStatus>
  > {
    return { ...this.lazyFeatureState };
  }

  /** Reports an error into the component error boundary without breaking the UI. */
  reportError(source: string, error: unknown): void {
    this.captureBoundaryError(source, error);
  }

  /** Clears the active error boundary state. */
  clearError(): void {
    this.boundaryErrorState = {
      ...this.boundaryErrorState,
      hasError: false,
      source: '',
      message: '',
    };
  }

  /** Attempts recovery from the current error boundary failure and re-renders. */
  async retry(): Promise<boolean> {
    const prevSource = this.boundaryErrorState.source || 'component';
    const nextRetry = this.boundaryErrorState.retryCount + 1;
    this.boundaryErrorState = {
      ...this.boundaryErrorState,
      hasError: false,
      message: '',
      retryCount: nextRetry,
    };
    this.lastPreviewRenderKey = '';
    this.syntaxCache = undefined;
    this.requestUpdate();
    await this.updateComplete;
    const recovered = !this.boundaryErrorState.hasError;
    if (recovered) {
      this.announce(this.t('textAreaBoundaryRecovered'));
    }
    this.emit<WarTextAreaRetryDetail>('text-area-retry', {
      source: prevSource,
      retryCount: nextRetry,
      recovered,
    });
    return recovered;
  }

  /** Applies one of `referenceStates` by ID for visual/a11y testing. */
  applyReferenceState(id: string): boolean {
    const spec = WAR_TEXT_AREA_REFERENCE_STATES.find((s) => s.id === id);
    if (!spec) return false;
    this.disabled = false;
    this.readOnly = false;
    this.loading = false;
    this.partial = false;
    this.invalid = false;
    this.error = '';
    this.warn = '';
    this.success = '';
    this.emptyMessage = '';
    this.invalidMessage = '';
    this.disabledReason = '';
    this.forcedColors = false;
    this.theme = 'auto';
    this.resizeMode = 'auto';
    this.removeAttribute('dir');
    this.removeAttribute('lang');
    for (const [attr, val] of Object.entries(spec.attributes)) {
      if (val === true) this.setAttribute(attr, '');
      else if (val === false) this.removeAttribute(attr);
      else this.setAttribute(attr, val);
    }
    if (spec.value !== undefined) {
      this.setValue(spec.value);
    }
    return true;
  }

  /** Returns active resource counts for memory/leak verification. */
  getResourceStats(): {
    listeners: number;
    timers: number;
    observers: number;
    cachedFormatters: number;
    activeInstances: number;
  } {
    const shared = getSharedObserverStats(this.ownerDocument);
    const timers =
      (this.asyncTimer !== undefined ? 1 : 0) +
      (this.autosaveTimer !== undefined ? 1 : 0) +
      (this.saveTimeInterval !== undefined ? 1 : 0) +
      (this.copyResetTimer !== undefined ? 1 : 0) +
      (this.announceTimer !== undefined ? 1 : 0) +
      (this.tooltipShowTimer !== undefined ? 1 : 0) +
      (this.tooltipHideTimer !== undefined ? 1 : 0) +
      (this.incrementalAnimTimer !== undefined ? 1 : 0) +
      (this.layoutSyncFrameId !== undefined ? 1 : 0);
    const observers =
      (this.resizeObserver ? 1 : 0) +
      (this.themeMutationObserver ? 1 : 0) +
      (this.unobserveSharedResize ? 1 : 0) +
      (this.unobserveSharedIntersection ? 1 : 0);
    const listeners = this.isConnected ? 3 : 0;
    return {
      listeners,
      timers,
      observers,
      cachedFormatters: shared.cachedFormatterCount,
      activeInstances: WarTextArea.instances.size,
    };
  }

  /** Returns a local-only diagnostics report with timings, warnings, and replay seed. */
  diagnostics(): WarTextAreaDiagnosticsReport {
    const perf = this.perf;
    const dataSummary = this.getLargeDataSummary();
    const warnings: string[] = [];
    if (perf.overBudgetCount > 0) {
      warnings.push(
        `Exceeded ${perf.renderBudgetMs}ms frame budget ${perf.overBudgetCount} time(s) (max ${perf.maxRenderMs}ms).`,
      );
    }
    if (dataSummary.summarized) {
      warnings.push(
        `Large data reduction active (${dataSummary.method}): ${dataSummary.hiddenChars} chars hidden.`,
      );
    }
    if (this.boundaryErrorState.hasError) {
      warnings.push(
        `Boundary error in ${this.boundaryErrorState.source}: ${this.boundaryErrorState.message}`,
      );
    }
    if (this.warnedMissingLabel) {
      warnings.push('Missing accessible label.');
    }
    return {
      perf,
      warnings,
      activeStates: this.computeActiveStates(),
      referenceStateCount: WAR_TEXT_AREA_REFERENCE_STATES.length,
      resources: this.getResourceStats(),
      errorState: this.errorState,
      dataSummary,
      eventLog: this.eventLog,
      seed: {
        value: this.value,
        locale: this.locale,
        fixedLocale: this.fixedLocale,
        pattern: this.pattern,
        timestamp: this.now(),
      },
    };
  }

  /** Replays a captured diagnostic seed locally for deterministic debugging. */
  replaySeed(seed: WarTextAreaDiagnosticSeed): boolean {
    if (!seed || typeof seed !== 'object') return false;
    if (seed.stateId) {
      this.applyReferenceState(seed.stateId);
    }
    this.locale = seed.locale ?? '';
    this.fixedLocale = seed.fixedLocale ?? '';
    this.pattern = seed.pattern ?? '';
    this.setValue(seed.value ?? '');
    return true;
  }

  /** Documented engine differences for deterministic testing. */
  static readonly engineNotes = WAR_TEXT_AREA_ENGINE_NOTES;

  private captureBoundaryError(source: string, err: unknown): void {
    const message = formatBoundaryError(err);
    this.boundaryErrorState = {
      hasError: true,
      source,
      message,
      recoverable: true,
      timestamp: this.now(),
      lastGoodValue: this.lastGoodValue,
      retryCount: this.boundaryErrorState.retryCount,
    };
    this.announce(this.t('textAreaBoundaryErrorTitle', { source }));
    this.emit<WarTextAreaErrorDetail>('text-area-error', {
      source,
      message,
      recoverable: true,
      retryCount: this.boundaryErrorState.retryCount,
      lastGoodValue: this.lastGoodValue,
    });
  }

  private triggerIncrementalAnimation(): void {
    this.incrementalAnimating = true;
    if (this.incrementalAnimTimer !== undefined) {
      clearTimeout(this.incrementalAnimTimer);
    }
    this.incrementalAnimTimer = setTimeout(() => {
      this.incrementalAnimTimer = undefined;
      this.incrementalAnimating = false;
    }, 180);
  }

  private async ensureFeatureAndRun(
    feature: WarTextAreaLazyFeature,
    action: () => void,
  ): Promise<void> {
    if (!this.lazy || this.lazyFeatureState[feature]?.status === 'loaded') {
      action();
      return;
    }
    const loaded = await this.loadFeature(feature);
    if (loaded && this.isConnected) {
      action();
    }
  }

  private testIdAttr(suffix: string): string | typeof nothing {
    if (!this.testHooks) return nothing;
    const base = this.getAttribute('data-testid')?.trim();
    return base ? `${base}-${suffix}` : nothing;
  }

  private attachResizeObservation(): void {
    this.unobserveSharedResize?.();
    this.unobserveSharedResize = undefined;
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;

    if (!this.isConnected) return;
    const mode = normalizeResizeMode(this.resizeMode);
    if (mode === 'none') return;

    const handleMeasurement = (entry?: ResizeObserverEntry): void => {
      if (!this.isConnected) return;
      const rect = entry?.contentRect;
      const width = rect
        ? Math.round(rect.width)
        : Math.round(this.getBoundingClientRect().width);
      const height = rect
        ? Math.round(rect.height)
        : Math.round(this.getBoundingClientRect().height);
      const hidden = width === 0 || height === 0;
      this.containerWidthPx = width;
      this.containerHeightPx = height;
      this.containerHidden = hidden;
      if (hidden) return;

      const { minWidthPx } = parseMinSizeConstraint(this.minSize);
      const nextTier =
        mode === 'compact'
          ? 'compact'
          : resolveContainerTier(width, minWidthPx);
      const sizeKey = `${width}x${height}:${nextTier}`;
      if (sizeKey === this.lastReportedSizeKey) return;
      this.lastReportedSizeKey = sizeKey;

      if (this.containerTierState !== nextTier) {
        this.containerTierState = nextTier;
      }
      this.emit<WarTextAreaContainerResizeDetail>(
        'text-area-container-resize',
        { width, height, tier: nextTier, hidden: false },
      );
      this.scheduleBatchedLayoutSync(['autogrow', 'scroll', 'gutter']);
    };

    if (this.sharedObservers) {
      this.unobserveSharedResize = observeSharedResize(this, handleMeasurement);
      return;
    }
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver((entries) => {
        handleMeasurement(entries[0]);
      });
      this.resizeObserver.observe(this);
    }
  }

  private attachLazyPartsObserver(): void {
    this.unobserveSharedIntersection?.();
    this.unobserveSharedIntersection = undefined;
    if (!this.isConnected || !this.lazyParts || this.partsActivated) return;
    this.unobserveSharedIntersection = observeSharedIntersection(
      this,
      (visible) => {
        if (visible && !this.partsActivated) {
          this.partsActivated = true;
          this.unobserveSharedIntersection?.();
          this.unobserveSharedIntersection = undefined;
        }
      },
    );
  }

  private scheduleBatchedLayoutSync(
    reasons: readonly ('autogrow' | 'scroll' | 'gutter')[],
  ): void {
    for (const r of reasons) this.layoutSyncPendingReasons.add(r);
    if (
      this.layoutSyncFrameId !== undefined ||
      this.layoutSyncMicrotaskPending
    ) {
      return;
    }
    this.perfTracker.batchedUpdates += 1;
    const win = this.ownerDocument.defaultView;
    if (
      win &&
      typeof win.requestAnimationFrame === 'function' &&
      !WarUITestMode.instantTransitions
    ) {
      this.layoutSyncFrameId = win.requestAnimationFrame(() => {
        this.layoutSyncFrameId = undefined;
        this.flushBatchedLayoutSync();
      });
      return;
    }
    this.layoutSyncMicrotaskPending = true;
    queueMicrotask(() => {
      this.layoutSyncMicrotaskPending = false;
      this.flushBatchedLayoutSync();
    });
  }

  private flushBatchedLayoutSync(): void {
    if (!this.isConnected) {
      this.layoutSyncPendingReasons.clear();
      return;
    }
    const reasons = new Set(this.layoutSyncPendingReasons);
    this.layoutSyncPendingReasons.clear();
    if (reasons.has('autogrow') && this.resolveEffectiveBoxConfig().autoGrow) {
      this.syncAutoGrow();
    }
    if (reasons.has('scroll')) this.syncScrollCues();
    if (reasons.has('gutter')) this.syncGutterHeights();
  }

  private cleanupResources(): void {
    WarTextArea.instances.delete(this);
    this.unobserveSharedResize?.();
    this.unobserveSharedResize = undefined;
    this.unobserveSharedIntersection?.();
    this.unobserveSharedIntersection = undefined;
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    if (this.layoutSyncFrameId !== undefined) {
      this.ownerDocument.defaultView?.cancelAnimationFrame?.(
        this.layoutSyncFrameId,
      );
      this.layoutSyncFrameId = undefined;
    }
    this.layoutSyncPendingReasons.clear();
    this.cleanupPortal();
    this.cancelAsyncValidation();
    if (this.autosaveTimer !== undefined) {
      clearTimeout(this.autosaveTimer);
      this.autosaveTimer = undefined;
    }
    if (this.saveTimeInterval !== undefined) {
      clearInterval(this.saveTimeInterval);
      this.saveTimeInterval = undefined;
    }
    if (this.copyResetTimer !== undefined) {
      clearTimeout(this.copyResetTimer);
      this.copyResetTimer = undefined;
    }
    if (this.announceTimer !== undefined) {
      clearTimeout(this.announceTimer);
      this.announceTimer = undefined;
    }
    if (this.incrementalAnimTimer !== undefined) {
      clearTimeout(this.incrementalAnimTimer);
      this.incrementalAnimTimer = undefined;
    }
    this.announceQueue = [];
    this.clearTooltipTimers();
    this.ownerDocument.removeEventListener(
      'war-text-area-tooltip-open',
      this.handleGlobalTooltipOpen,
    );
    this.removeEventListener('keydown', this.handleHostKeyDownCapture, true);
    this.removeEventListener(
      'pointerdown',
      this.handleHostPointerDownCapture,
      true,
    );
    this.motionMediaQuery?.removeEventListener?.(
      'change',
      this.handleMotionMediaChange,
    );
    this.motionMediaQuery = undefined;
    this.colorSchemeMediaQuery?.removeEventListener?.(
      'change',
      this.handleColorSchemeMediaChange,
    );
    this.colorSchemeMediaQuery = undefined;
    this.themeMutationObserver?.disconnect();
    this.themeMutationObserver = undefined;
    this.revokeCreatedObjectUrls();
    this.unbindExternalForm();
    this.gutterMirror?.remove();
    this.gutterMirror = undefined;
    this.stopDictation();
    this.stopSpeaking();
  }

  /** Sorts labels by the active locale's collation rules and `collator` options without mutating input. */
  sortLabels(labels: readonly (string | null | undefined)[]): string[] {
    return sortTextAreaLabels(labels, this.activeLocale(), this.collator);
  }

  /** Shortens a label grapheme-safely using end or bidi-safe middle truncation. */
  abbreviateLabel(
    label: string,
    maxLength = this.abbreviate ?? 0,
    middle = false,
  ): string {
    if (!maxLength || maxLength <= 0) return label;
    const locale = this.activeLocale();
    return middle
      ? truncateBidiMiddle(label, maxLength, locale)
      : abbreviateTextAreaLabel(label, maxLength, locale);
  }

  /** Normalizes native or mixed decimal digits (Arabic-Indic, Devanagari, etc.) to ASCII digits. */
  normalizeInputDigits(text = this.value): string {
    return normalizeDigits(text);
  }

  /** Generates a complete brand theme with contrast verification for `war-text-area`. */
  static createTheme(
    input: string | WarTextAreaBrandInput,
  ): WarTextAreaBrandTheme {
    return createTextAreaTheme(input);
  }

  /** Exports all `--war-text-area-*` and theme tokens as plain CSS custom properties. */
  static exportTokens(
    options: WarTextAreaExportTokensOptions = {},
  ): string {
    return exportTextAreaTokens(options);
  }

  /** Exports all tokens including this instance's resolved theme, brand, palette, and overrides. */
  exportTokens(
    options: WarTextAreaExportTokensOptions = {},
  ): string {
    const resolvedTheme = options.theme ?? this.resolvedTheme;
    return exportTextAreaTokens({
      ...options,
      theme: resolvedTheme,
      overrides: {
        ...this.getTokens(),
        ...(options.overrides ?? {}),
      },
    });
  }

  /** Theme currently inherited from the nearest `data-theme` region or `data-theme-owner`. */
  get scopedTheme(): WarTextAreaResolvedTheme | undefined {
    return this.scopedThemeState;
  }

  /** Active resolved theme (`light`, `dark`, or `high-contrast`). */
  get resolvedTheme(): WarTextAreaResolvedTheme {
    const explicit = normalizeTheme(this.theme);
    if (explicit !== 'auto') return explicit;
    if (this.scopedThemeState) return this.scopedThemeState;
    return this.systemDarkScheme ? 'dark' : 'light';
  }

  /** Active resolved density (`compact`, `comfortable`, or `spacious`), including page inheritance. */
  get resolvedDensity(): 'compact' | 'comfortable' | 'spacious' {
    if (this.densityExplicitlySet) return normalizeDensity(this.density);
    if (this.scopedDensityState) return this.scopedDensityState;
    return normalizeDensity(this.density);
  }

  /** Active reflected state tokens (`hovered`, `selected`, `focused`, `disabled`, `loading`, `empty`, etc.). */
  get activeStates(): readonly WarTextAreaStateName[] {
    return this.computeActiveStates();
  }

  /** Returns the generated brand theme for the current `brand` setting, or `null` if unset. */
  getBrandTheme(): WarTextAreaBrandTheme | null {
    if (!this.brand) return null;
    if (typeof this.brand === 'string') {
      const trimmed = this.brand.trim();
      if (!trimmed) return null;
      return createTextAreaTheme({
        color: trimmed,
        scheme: this.resolvedTheme === 'dark' ? 'dark' : 'light',
      });
    }
    return createTextAreaTheme({
      ...this.brand,
      scheme:
        this.brand.scheme ??
        (this.resolvedTheme === 'dark' ? 'dark' : 'light'),
    });
  }

  /** Returns interpolated/cycled colors for the active `palette` and `colorScale`. */
  getPaletteColors(count = 5): string[] {
    return getTextAreaPaletteColors(
      this.palette,
      normalizeColorScale(this.colorScale),
      count,
    );
  }

  /** Returns `--war-palette-*` and limit tokens for the active `palette` and `colorScale`. */
  getPaletteTokens(count = 5): Record<string, string> {
    return getTextAreaPaletteTokens(
      this.palette,
      normalizeColorScale(this.colorScale),
      count,
    );
  }

  /** Returns the combined active custom-property overrides from `brand`, `palette`, `fontScale`, and `tokens`. */
  getTokens(): Record<string, string> {
    const brandTheme = this.getBrandTheme();
    const paletteMap = this.getPaletteTokens(5);
    const fontMap = getTextAreaFontScaleTokens(this.fontScale);
    const customMap = normalizeTokenMap(this.tokens);
    return {
      ...(brandTheme?.tokens ?? {}),
      ...paletteMap,
      ...fontMap,
      ...customMap,
    };
  }

  /** Whether the current value differs from `defaultValue`. */
  get dirty(): boolean {
    return this.value !== (safeString(this.defaultValue) ?? '');
  }

  /** Whether the current value matches `defaultValue`. */
  get pristine(): boolean {
    return !this.dirty;
  }

  /** Form validity state exposed through ElementInternals. */
  get validity(): ValidityState | undefined {
    return this.internals?.validity;
  }

  /** Current validation message exposed through ElementInternals. */
  get validationMessage(): string {
    return this.internals?.validationMessage ?? '';
  }

  /** Associated `<form>` element (via ElementInternals, `form` attribute, or ancestor). */
  get form(): HTMLFormElement | null {
    if (this.internals?.form) return this.internals.form;
    const formAttr = this.getAttribute('form');
    if (formAttr) {
      const root = this.getRootNode();
      if (root instanceof Document || root instanceof ShadowRoot) {
        const el = root.getElementById(formAttr);
        if (el instanceof HTMLFormElement) return el;
      }
      const docEl = this.ownerDocument.getElementById(formAttr);
      if (docEl instanceof HTMLFormElement) return docEl;
    }
    return this.closest('form');
  }

  private get isEffectivelyDisabled(): boolean {
    return this.disabled || this.fieldsetDisabled;
  }

  /** Whether an undo step is currently available. */
  get canUndo(): boolean {
    return this.historyIndex > 0;
  }

  /** Whether a redo step is currently available. */
  get canRedo(): boolean {
    return this.historyIndex < this.historyEntries.length - 1;
  }

  /** Returns currently tracked mention/tag tokens still intact in the text. */
  getMentionTokens(): readonly WarTextAreaMentionToken[] {
    return [...this.mentionTokens];
  }

  /** Returns recently used emoji characters. */
  getRecentEmojis(): readonly string[] {
    return [...this.recentEmojis];
  }

  /** Returns documented quick formatting and interaction shortcuts. */
  getShortcutReference(): readonly WarTextAreaShortcutDoc[] {
    const docs = [...getFormattingShortcutDocs()];
    const sendMode = resolveSendOnEnter(
      this.sendOnEnter,
      this.pattern === 'chat',
    );
    if (sendMode !== 'none') {
      docs.push({
        keys:
          sendMode === 'enter'
            ? 'Enter (Shift+Enter for new line)'
            : sendMode === 'shift-enter'
              ? 'Shift+Enter'
              : sendMode === 'ctrl-enter'
                ? 'Ctrl+Enter'
                : sendMode === 'meta-enter'
                  ? 'Cmd+Enter'
                  : 'Ctrl/Cmd+Enter',
        action: this.t('textAreaSendButton'),
      });
    }
    return docs;
  }

  /** Current dictation state (`idle`, `listening`, or `error`). */
  getDictationState(): WarTextAreaDictationState {
    return this.dictationState;
  }

  /** Current read-aloud state (`idle`, `speaking`, or `error`). */
  getSpeakingState(): WarTextAreaSpeakingState {
    return this.speakingState;
  }

  private getSlottedText(name: string): string {
    const parts: string[] = [];
    for (const child of Array.from(this.children)) {
      if (child.getAttribute('slot') === name) {
        const txt = child.textContent?.trim();
        if (txt) parts.push(txt);
      }
    }
    return parts.join(' ').trim();
  }

  private hasTooltipContent(): boolean {
    return (
      Boolean(this.tooltip.trim()) ||
      this.hasTooltipSlot ||
      this.slotHasLightChild('tooltip')
    );
  }

  /** Computed accessible name from `aria-labelledby`, `label` (prop or slot), `aria-label`, or `title`. */
  get accessibleName(): string {
    const labelledbyText = resolveElementTextByIds(
      this.getRootNode(),
      this.ariaLabelledby,
      this.ownerDocument,
    );
    const labelText = this.label.trim() || this.getSlottedText('label');
    return resolveComputedAccessibleName({
      label: labelText,
      ariaLabel: this.ariaLabel,
      ariaLabelledbyText: labelledbyText,
      title: this.getAttribute('title'),
      fallback: this.t('textAreaField'),
    });
  }

  /** Computed accessible description summarising purpose, text, limits, and validation state. */
  get accessibleDescription(): string {
    const mode = normalizeCountMode(this.countMode);
    const snapshot = this.computeValidationState();
    const externalDesc = resolveElementTextByIds(
      this.getRootNode(),
      this.ariaDescribedby,
      this.ownerDocument,
    );
    return buildTextAreaDescription({
      name: this.accessibleName,
      value: this.value,
      charCount: countText(this.value, mode),
      lineCount: countLines(this.value),
      minLength: this.minLength,
      maxLength: this.maxLength,
      softLimit: this.softLimit,
      hardLimit: this.hardLimit,
      maxLines: this.maxLines,
      maxLineLength: this.maxLineLength,
      required: this.required,
      disabled: this.isEffectivelyDisabled,
      readOnly: this.readOnly,
      error: snapshot.visibleErrors[0] ?? '',
      warning: snapshot.warnings[0] ?? '',
      success: !snapshot.visibleErrors.length ? this.success.trim() : '',
      hint: this.hint.trim(),
      externalDescription: externalDesc,
    });
  }

  /** Complete keyboard binding map for the current configuration. */
  get keymap(): readonly WarTextAreaKeyBinding[] {
    const box = this.resolveEffectiveBoxConfig();
    return buildKeymap({
      historyEnabled: this.historyLimit > 0,
      findEnabled: this.findEnabled,
      shortcutsEnabled: this.shortcuts,
      tabBehavior: box.tabBehavior,
      sendMode: box.sendMode,
      resizeEnabled: normalizeResize(this.resize) !== 'none',
      emojiPicker: this.emojiPicker,
      snippetsEnabled: this.snippets.length > 0,
      fullscreenEnabled: this.fullscreen,
      hasTooltip: Boolean(this.tooltip.trim()),
      inlineEditing: this.pattern === 'inline' && this.editing,
    });
  }

  /** Formatted help text listing every active keyboard binding. */
  get keyHelp(): string {
    return this.keymap
      .map((entry) => `${entry.keys.join(' / ')}: ${entry.action} — ${entry.description}`)
      .join('. ');
  }

  /** Keyboard and button alternatives for every pointer-only interaction. */
  get keyboardAlternatives(): readonly WarTextAreaKeyboardAlternative[] {
    const box = this.resolveEffectiveBoxConfig();
    const toolbarItems = resolveToolbarItems(this.toolbar, this.toolbarPosition);
    return buildKeyboardAlternatives({
      resizeEnabled: normalizeResize(this.resize) !== 'none',
      attachable: box.attachable,
      dropText: this.dropText,
      hasTooltip: Boolean(this.tooltip.trim()),
      clearable: this.clearable,
      copyButton: box.copyButton,
      fullscreenEnabled: this.fullscreen,
      hasToolbar:
        toolbarItems.headerItems.length > 0 ||
        toolbarItems.footerItems.length > 0 ||
        this.historyControls ||
        this.emojiPicker ||
        this.snippets.length > 0 ||
        this.findEnabled,
      hasSnippets: this.snippets.length > 0,
    });
  }

  /** True when animations and transitions are disabled by `motion="reduce"`, test mode, or OS preference. */
  get isMotionReduced(): boolean {
    if (WarUITestMode.instantTransitions) return true;
    const mode = normalizeMotionMode(this.motion);
    if (mode === 'reduce') return true;
    if (mode === 'full') return false;
    return this.systemReducedMotion || this.checkSystemReducedMotion();
  }

  /** Item-level semantic state for the host and active line. */
  get itemState(): {
    name: string;
    value: string;
    role: string;
    position: number | undefined;
    size: number | undefined;
    activeLine: number;
    lineCount: number;
    disabled: boolean;
    readonly: boolean;
    invalid: boolean;
  } {
    const parsePos = (attr: string): number | undefined => {
      const raw = Number(this.getAttribute(attr));
      return Number.isInteger(raw) && raw > 0 ? raw : undefined;
    };
    const items = this.getLineItems();
    const active = items.find((it) => it.active);
    const hasMention =
      normalizeMentionTriggers(this.triggers, this.mentions.length > 0).length >
      0;
    return {
      name: this.accessibleName,
      value: this.value,
      role: hasMention ? 'combobox' : 'textbox',
      position: parsePos('aria-posinset') ?? active?.position,
      size: parsePos('aria-setsize') ?? items.length,
      activeLine: active?.lineNumber ?? 1,
      lineCount: items.length,
      disabled: this.isEffectivelyDisabled,
      readonly: this.readOnly,
      invalid: this.computeValidationState().visibleErrors.length > 0,
    };
  }

  /** Returns semantic line items (`name`, `value`, `position`, `setSize`, `level`, `state`). */
  getLineItems(): readonly WarTextAreaLineItem[] {
    const start = this.selectionStart ?? this.savedSelection?.start ?? 0;
    const activeLineIndex = computeActiveLineIndex(this.value, start);
    return buildLineItems({
      value: this.value,
      activeLineIndex,
      maxLineLength: this.maxLineLength,
      maxLines: this.maxLines,
      gutterMarkers: this.gutterMarkers,
    });
  }

  /** Moves selection/caret to the start of the 1-based `lineNumber`. */
  selectLine(lineNumber: number): boolean {
    if (!Number.isInteger(lineNumber) || lineNumber < 1) return false;
    const lines = this.value.split('\n');
    if (lineNumber > lines.length) return false;
    const offset = computeLineStartOffset(this.value, lineNumber - 1);
    this.setSelectionRange(offset, offset);
    if (this.isConnected && !this.isEffectivelyDisabled) {
      this.focusTextarea(undefined, false);
    }
    const item = this.getLineItems()[lineNumber - 1];
    if (item && this.announceLevel !== 'off') {
      this.announce(
        `${item.name} of ${item.setSize}: ${item.value || this.t('textAreaEmpty')}`,
      );
    }
    return true;
  }

  /** Returns a full readable text alternative matching the visual state and limits. */
  describe(): string {
    return this.accessibleDescription;
  }

  /** Summarises what changed since the last update in concise words and announces politely. */
  describeChanges(options: { announce?: boolean } = {}): string {
    const current = this.captureChangeSnapshot();
    const baseline = this.changeBaseline ?? current;
    const { summary, changed } = summarizeChangesOverTime(
      baseline,
      current,
      this.accessibleName,
    );
    const resolvedSummary = changed ? summary : this.t('textAreaNoChanges');
    this.changeBaseline = current;
    this.changeSummary = resolvedSummary;
    this.emit<WarTextAreaChangeSummaryDetail>('text-area-change-summary', {
      summary: resolvedSummary,
      changed,
    });
    if (options.announce !== false && this.announceLevel !== 'off') {
      this.announce(resolvedSummary);
    }
    return resolvedSummary;
  }

  /**
   * Queues a polite screen-reader announcement. Rapid bursts within 150 ms
   * are grouped into a single message. Does nothing when `announce-level="off"`.
   */
  announce(message: string): void {
    const text = message.trim().replace(/\.$/, '');
    if (!text || this.announceLevel === 'off') return;
    this.announceQueue.push(text);
    if (this.announceTimer !== undefined) {
      clearTimeout(this.announceTimer);
    }
    this.announceTimer = setTimeout(() => {
      this.flushAnnouncements();
    }, ANNOUNCE_GROUP_MS);
  }

  /** Opens the tooltip if `tooltip` text or `slot="tooltip"` is configured. */
  showTooltip(): void {
    if (!this.hasTooltipContent() || this.isEffectivelyDisabled) return;
    this.clearTooltipTimers();
    this.tooltipDismissed = false;
    this.tooltipOpen = true;
    this.ownerDocument.dispatchEvent(
      new CustomEvent('war-text-area-tooltip-open', { detail: { source: this } }),
    );
  }

  /** Dismisses the tooltip without moving focus away from the text area. */
  hideTooltip(markDismissed = true): void {
    this.clearTooltipTimers();
    if (markDismissed) this.tooltipDismissed = true;
    this.tooltipOpen = false;
  }

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    const event = new CustomEvent<T>(`war-${name}`, {
      detail,
      bubbles: true,
      composed: true,
      cancelable: options.cancelable ?? false,
    });
    if (this.testHooks && !this.destroyedState) {
      this.eventLogSeq += 1;
      this.eventLogEntries.push({
        seq: this.eventLogSeq,
        name: `war-${name}`,
        detail,
        timestamp: this.now(),
      });
      if (this.eventLogEntries.length > MAX_EVENT_LOG_ENTRIES) {
        this.eventLogEntries.shift();
      }
    }
    try {
      this.dispatchEvent(event);
    } catch {
      // Isolate throwing host event listeners like native DOM dispatchEvent.
    }
    return !event.defaultPrevented;
  }

  private now(): number {
    if (typeof this.clock === 'function') {
      try {
        const val = this.clock();
        if (typeof val === 'number' && Number.isFinite(val)) return val;
      } catch {
        // Fall back to system clock.
      }
    }
    return Date.now();
  }

  private perfNow(): number {
    if (typeof this.clock === 'function') return this.now();
    if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
      return performance.now();
    }
    return this.now();
  }

  private nextLocalId(prefix: string): string {
    this.idCounter += 1;
    return `${prefix}-${this.now()}-${this.idCounter}`;
  }

  private get textareaElement(): HTMLTextAreaElement | null {
    return this.shadowRoot?.querySelector('textarea') ?? null;
  }

  private get backdropElement(): HTMLElement | null {
    return this.shadowRoot?.querySelector('[part="backdrop"]') ?? null;
  }

  private get gutterElement(): HTMLElement | null {
    return this.shadowRoot?.querySelector('[part="gutter"]') ?? null;
  }

  private resolveEffectiveBoxConfig(): {
    autoGrow: boolean;
    rows: number;
    maxRows: number | undefined;
    isChat: boolean;
    isCode: boolean;
    isTicket: boolean;
    isEmail: boolean;
    isBio: boolean;
    isInline: boolean;
    isCommentPreview: boolean;
    lineNumbers: boolean;
    wrap: 'soft' | 'hard' | 'off';
    copyButton: boolean;
    tabBehavior: 'focus' | 'indent';
    showCount: boolean;
    attachable: boolean;
    fontFamily: string;
    maxLength: number | undefined;
    sendMode: ReturnType<typeof resolveSendOnEnter>;
  } {
    const isChat = this.pattern === 'chat';
    const isCode = this.pattern === 'code';
    const isTicket = this.pattern === 'ticket';
    const isEmail = this.pattern === 'email';
    const isBio = this.pattern === 'bio';
    const isInline = this.pattern === 'inline';
    const isCommentPreview =
      (this.pattern === 'comment' && this.preview !== false) ||
      Boolean(this.preview);
    const autoGrow = this.autoGrow || (isChat && !this.autoGrowExplicitlySet);
    const rows =
      isChat && !this.rowsExplicitlySet ? 1 : this.rows;
    const maxRows =
      isChat && !this.maxRowsExplicitlySet && this.maxRows === undefined
        ? 6
        : this.maxRows;
    const sendMode = resolveSendOnEnter(
      this.sendOnEnter,
      isChat,
    );
    const effectiveSendMode =
      isEmail && this.sendOnEnter === undefined ? 'mod-enter' : sendMode;
    const lineNumbers =
      this.lineNumbers || (isCode && !this.lineNumbersExplicitlySet);
    const wrap =
      isCode && !this.wrapExplicitlySet ? 'off' : normalizeWrap(this.wrap);
    const copyButton =
      this.copyButton || (isCode && !this.copyButtonExplicitlySet);
    const tabBehavior =
      isCode && !this.tabBehaviorExplicitlySet ? 'indent' : this.tabBehavior;
    const showCount =
      this.showCount ||
      ((isTicket || isBio) && !this.showCountExplicitlySet);
    const attachable =
      this.attachable || (isTicket && !this.attachableExplicitlySet);
    const fontFamily =
      isCode && !this.fontFamilyExplicitlySet && !this.fontFamily
        ? 'mono'
        : this.fontFamily;
    const maxLength =
      isBio &&
      !this.maxLengthExplicitlySet &&
      this.maxLength === undefined &&
      this.hardLimit === undefined &&
      this.softLimit === undefined
        ? 160
        : this.maxLength;
    return {
      autoGrow,
      rows,
      maxRows,
      isChat,
      isCode,
      isTicket,
      isEmail,
      isBio,
      isInline,
      isCommentPreview,
      lineNumbers,
      wrap,
      copyButton,
      tabBehavior,
      showCount,
      attachable,
      fontFamily,
      maxLength,
      sendMode: effectiveSendMode,
    };
  }

  private activeLocale(): string {
    const fixed = validBcp47Locale(this.fixedLocale);
    if (fixed) return fixed;
    return resolveLocale(
      validBcp47Locale(this.locale) ??
        validBcp47Locale(closestAttribute(this, 'lang', () => true, true)),
      validBcp47Locale(this.ownerDocument.documentElement.lang),
    );
  }

  private preloadCatalogFor(locale: string): void {
    if (locale === this.lastLoadedLocale) return;
    this.lastLoadedLocale = locale;
    if (catalog.has('textAreaField', locale)) return;
    void catalog.load(locale).then(() => {
      if (
        this.isConnected &&
        this.activeLocale() === locale &&
        catalog.has('textAreaField', locale)
      ) {
        this.requestUpdate();
      }
    });
  }

  private syncLocaleChange(): void {
    const nextLocale = this.activeLocale();
    this.preloadCatalogFor(nextLocale);
    if (this.lastNotifiedLocale === undefined) {
      this.lastNotifiedLocale = nextLocale;
      return;
    }
    if (nextLocale === this.lastNotifiedLocale) return;
    const previous = this.lastNotifiedLocale;
    this.lastNotifiedLocale = nextLocale;
    this.emit<WarTextAreaLocaleChangeDetail>('text-area-localechange', {
      locale: nextLocale,
      previous,
      direction: this.resolvedDirection,
    });
    if (this.announceLevel === 'verbose') {
      this.announce(this.t('textAreaLocaleChanged', { locale: nextLocale }));
    }
  }

  private resolveMessageTemplate(
    key: keyof WarTextAreaStrings,
    locale: string,
  ): { template?: Message; untranslated: boolean } {
    const msgOverride = this.messages?.[key];
    if (msgOverride !== undefined && validateMessage(msgOverride).length === 0) {
      return { template: msgOverride, untranslated: false };
    }
    const i18nOverride = this.i18n?.[key];
    if (i18nOverride !== undefined && validateMessage(i18nOverride).length === 0) {
      return { template: i18nOverride, untranslated: false };
    }
    const hasLocaleEntry = catalog.has(key, locale);
    if (!hasLocaleEntry) {
      void catalog.load(locale).then(() => {
        if (this.isConnected && catalog.has(key, locale)) this.requestUpdate();
      });
    }
    const isNonEnglish = !locale.toLowerCase().startsWith('en');
    return { untranslated: isNonEnglish && !hasLocaleEntry };
  }

  private t(
    key: keyof WarTextAreaStrings,
    values: Readonly<Record<string, string | number>> = {},
  ): string {
    const locale = this.activeLocale();
    const { template } = this.resolveMessageTemplate(key, locale);
    if (template !== undefined) {
      return formatTextAreaMessage(template, locale, values, {
        numberingSystem: this.numberingSystem,
        numberFormat: this.numberFormat,
        pluralRules: this.pluralRules,
      });
    }
    let result = catalog.format(key, locale, values);
    const numericEntries = Object.entries(values)
      .filter((entry): entry is [string, number] => typeof entry[1] === 'number')
      .sort((a, b) => String(b[1]).length - String(a[1]).length);
    for (const [, numVal] of numericEntries) {
      const formatted = this.formatNumber(numVal);
      const raw = String(numVal);
      if (formatted && formatted !== raw) {
        const escaped = raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        result = result.replace(
          new RegExp(`(?<!\\d)${escaped}(?!\\d)`, 'g'),
          formatted,
        );
      }
    }
    return result;
  }

  private tVisual(
    key: keyof WarTextAreaStrings,
    values: Readonly<Record<string, string | number>> = {},
  ): string {
    const base = this.t(key, values);
    if (!this.pseudoLocale) return base;
    const { untranslated } = this.resolveMessageTemplate(
      key,
      this.activeLocale(),
    );
    return toPseudoLocaleText(base, untranslated);
  }

  private pseudoDisplay(text: string): string {
    return this.pseudoLocale && text ? toPseudoLocaleText(text, false) : text;
  }

  private getShadowActiveElement(): Element | null {
    if (!this.hasUpdated || !this.isConnected) return null;
    try {
      return this.shadowRoot?.activeElement ?? null;
    } catch {
      return null;
    }
  }

  private resolvedAccessibleName(): string {
    return this.accessibleName;
  }

  private checkSystemReducedMotion(): boolean {
    const win = this.ownerDocument.defaultView;
    return (
      typeof win?.matchMedia === 'function' &&
      win.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  private captureChangeSnapshot(): WarTextAreaChangeSnapshot {
    return createChangeSnapshot({
      value: this.value,
      countMode: normalizeCountMode(this.countMode),
      error: this.computeValidationState().visibleErrors[0] ?? '',
      disabled: this.isEffectivelyDisabled,
      readOnly: this.readOnly,
      attachmentsCount: this.attachments.length,
    });
  }

  private flushAnnouncements(): void {
    if (this.announceTimer !== undefined) {
      clearTimeout(this.announceTimer);
      this.announceTimer = undefined;
    }
    const grouped = [...new Set(this.announceQueue)].join('. ');
    this.announceQueue = [];
    if (!grouped || this.announceLevel === 'off') return;
    if (this.isConnected) {
      this.live.announce(grouped);
    }
    this.emit<WarTextAreaAnnounceDetail>('text-area-announce', {
      message: grouped,
      level: this.announceLevel,
    });
  }

  private clearTooltipTimers(): void {
    if (this.tooltipShowTimer !== undefined) {
      clearTimeout(this.tooltipShowTimer);
      this.tooltipShowTimer = undefined;
    }
    if (this.tooltipHideTimer !== undefined) {
      clearTimeout(this.tooltipHideTimer);
      this.tooltipHideTimer = undefined;
    }
  }

  private scheduleTooltipShow(): void {
    if (!this.hasTooltipContent() || this.tooltipDismissed) return;
    this.clearTooltipTimers();
    const delay =
      typeof this.tooltipDelay === 'number' && Number.isFinite(this.tooltipDelay)
        ? Math.max(0, this.tooltipDelay)
        : 200;
    if (delay === 0) {
      this.showTooltip();
      return;
    }
    this.tooltipShowTimer = setTimeout(() => {
      this.tooltipShowTimer = undefined;
      this.showTooltip();
    }, delay);
  }

  private scheduleTooltipHide(): void {
    if (this.tooltipShowTimer !== undefined) {
      clearTimeout(this.tooltipShowTimer);
      this.tooltipShowTimer = undefined;
    }
    if (!this.tooltipOpen || this.tooltipHovered) return;
    if (this.tooltipHideTimer !== undefined) {
      clearTimeout(this.tooltipHideTimer);
    }
    this.tooltipHideTimer = setTimeout(() => {
      this.tooltipHideTimer = undefined;
      if (!this.tooltipHovered && (!this.focused || !this.showOnFocus)) {
        this.tooltipOpen = false;
      }
    }, 100);
  }

  private handleHostPointerEnter = (): void => {
    if (this.pointerDisabled) return;
    if (!this.isEffectivelyDisabled) {
      this.hovered = true;
      this.syncHostFlags();
    }
    if (!this.showOnHover || !this.hasTooltipContent()) return;
    this.tooltipDismissed = false;
    this.scheduleTooltipShow();
  };

  private handleHostPointerLeave = (): void => {
    if (this.hovered) {
      this.hovered = false;
      this.syncHostFlags();
    }
    if (this.pointerDisabled) return;
    this.tooltipDismissed = false;
    this.scheduleTooltipHide();
  };

  private handleTooltipPointerEnter = (): void => {
    if (this.pointerDisabled) return;
    this.tooltipHovered = true;
    this.clearTooltipTimers();
  };

  private handleTooltipPointerLeave = (): void => {
    this.tooltipHovered = false;
    this.scheduleTooltipHide();
  };

  private handleGlobalTooltipOpen = (event: Event): void => {
    const custom = event as CustomEvent<{ source?: unknown }>;
    if (custom.detail?.source !== this && this.tooltipOpen) {
      this.hideTooltip(false);
    }
  };

  private handleMotionMediaChange = (event: MediaQueryListEvent): void => {
    this.systemReducedMotion = event.matches;
  };

  private handleColorSchemeMediaChange = (
    event: MediaQueryListEvent,
  ): void => {
    this.systemDarkScheme = event.matches;
    this.syncDynamicStyles();
  };

  private syncScopedInheritance(): void {
    const nextTheme = resolveScopedTheme(this);
    const nextDensity = resolveScopedDensity(this);
    if (nextTheme !== this.scopedThemeState) {
      this.scopedThemeState = nextTheme;
    }
    if (nextTheme && normalizeTheme(this.theme) === 'auto') {
      this.setAttribute('scoped-theme', nextTheme);
    } else {
      this.removeAttribute('scoped-theme');
    }
    if (nextDensity !== this.scopedDensityState) {
      this.scopedDensityState = nextDensity;
    }
  }

  private getEffectiveNonce(): string {
    return (this.nonce || this.getAttribute('nonce') || '').trim();
  }

  private isStrictCspActive(): boolean {
    return this.strictCsp || Boolean(this.getEffectiveNonce());
  }

  private syncDynamicStyles(): void {
    const root = this.shadowRoot;
    if (!root) return;
    const tokenOverrides = this.getTokens();
    const tokenLines = Object.entries(tokenOverrides)
      .map(([name, val]) => `  ${name}: ${val};`)
      .join('\n');

    const rules: string[] = [];
    if (tokenLines) {
      rules.push(`:host {\n${tokenLines}\n}`);
    }
    if (this.isStrictCspActive() && this.lastCspStyleText) {
      rules.push(this.lastCspStyleText);
    }
    const cssText = rules.join('\n');
    const nonce = this.getEffectiveNonce();
    const doc = this.ownerDocument;
    const Sheet = doc?.defaultView?.CSSStyleSheet ?? globalThis.CSSStyleSheet;

    const canAdopt =
      !nonce &&
      typeof Sheet === 'function' &&
      'adoptedStyleSheets' in root;

    if (canAdopt) {
      try {
        if (!this.dynamicStyleSheet) {
          this.dynamicStyleSheet = new Sheet();
        }
        this.dynamicStyleSheet.replaceSync(cssText);
        if (!root.adoptedStyleSheets.includes(this.dynamicStyleSheet)) {
          root.adoptedStyleSheets = [
            ...root.adoptedStyleSheets,
            this.dynamicStyleSheet,
          ];
        }
        if (this.dynamicStyleElement) {
          this.dynamicStyleElement.remove();
          this.dynamicStyleElement = undefined;
        }
        return;
      } catch {
        // Fall through to <style> element fallback when adoptedStyleSheets rejects.
      }
    }

    if (this.dynamicStyleSheet && 'adoptedStyleSheets' in root) {
      root.adoptedStyleSheets = root.adoptedStyleSheets.filter(
        (s) => s !== this.dynamicStyleSheet,
      );
      this.dynamicStyleSheet = undefined;
    }

    if (!cssText) {
      if (this.dynamicStyleElement) {
        this.dynamicStyleElement.remove();
        this.dynamicStyleElement = undefined;
      }
      return;
    }

    if (!this.dynamicStyleElement && doc) {
      this.dynamicStyleElement = doc.createElement('style');
      this.dynamicStyleElement.setAttribute('data-war-text-area-dynamic', '');
      root.append(this.dynamicStyleElement);
    }
    if (this.dynamicStyleElement) {
      if (nonce) {
        this.dynamicStyleElement.nonce = nonce;
        this.dynamicStyleElement.setAttribute('nonce', nonce);
      } else {
        this.dynamicStyleElement.removeAttribute('nonce');
      }
      if (this.dynamicStyleElement.textContent !== cssText) {
        this.dynamicStyleElement.textContent = cssText;
      }
    }
  }

  private handleHostKeyDownCapture = (): void => {
    this.lastInputMethodKeyboard = true;
    if (this.focused) this.focusVisible = true;
  };

  private handleHostPointerDownCapture = (): void => {
    this.lastInputMethodKeyboard = false;
  };

  override attributeChangedCallback(
    name: string,
    oldValue: string | null,
    newValue: string | null,
  ): void {
    if (name === 'spellcheck') this.spellcheckSet = newValue !== null;
    if (name === 'autocorrect') this.autocorrectSet = newValue !== null;
    if (name === 'autocapitalize') this.autocapitalizeSet = newValue !== null;
    if (name === 'autocomplete') this.autocompleteSet = newValue !== null;
    if (name === 'rows') this.rowsExplicitlySet = newValue !== null;
    if (name === 'auto-grow') this.autoGrowExplicitlySet = newValue !== null;
    if (name === 'max-rows') this.maxRowsExplicitlySet = newValue !== null;
    if (name === 'wrap') this.wrapExplicitlySet = newValue !== null;
    if (name === 'line-numbers') this.lineNumbersExplicitlySet = newValue !== null;
    if (name === 'copy-button') this.copyButtonExplicitlySet = newValue !== null;
    if (name === 'tab-behavior') this.tabBehaviorExplicitlySet = newValue !== null;
    if (name === 'show-count') this.showCountExplicitlySet = newValue !== null;
    if (name === 'attachable') this.attachableExplicitlySet = newValue !== null;
    if (name === 'font-family') this.fontFamilyExplicitlySet = newValue !== null;
    if (name === 'max-length') this.maxLengthExplicitlySet = newValue !== null;
    if (name === 'density' && (!this.isConnected || this.hasUpdated)) {
      this.densityExplicitlySet = newValue !== null;
    }
    if (name === 'data-theme-owner' && this.isConnected) {
      this.syncScopedInheritance();
      this.attachThemeMutationObserver();
    }
    if ((name === 'theme' || name === 'nonce') && this.isConnected) {
      this.syncScopedInheritance();
      this.syncDynamicStyles();
    }
    if (name === 'form' && this.isConnected) {
      this.syncFormFallbackBinding();
    }
    super.attributeChangedCallback(name, oldValue, newValue);
  }

  override connectedCallback(): void {
    if (this.hasAttribute('density')) {
      this.densityExplicitlySet = true;
    }
    const ssrFallback = this.querySelector('textarea[data-war-ssr-fallback]');
    if (ssrFallback instanceof HTMLTextAreaElement) {
      if (this.value === '' && ssrFallback.value !== '') {
        this.value = ssrFallback.value;
      }
      ssrFallback.remove();
    }
    super.connectedCallback();
    this.destroyedState = false;
    WarTextArea.instances.add(this);
    this.lastNotifiedLocale = this.activeLocale();
    this.preloadCatalogFor(this.lastNotifiedLocale);
    if (!this.initializedDefault) {
      this.initializedDefault = true;
      const initialDefault = safeString(this.defaultValue) ?? '';
      if (this.value === '' && initialDefault !== '') {
        this.value = initialDefault;
      }
      this.committedValue = this.value;
      this.historyEntries = [
        {
          value: this.value,
          selectionStart: 0,
          selectionEnd: 0,
          timestamp: this.now(),
          groupKind: 'discrete',
        },
      ];
      this.historyIndex = 0;
    }
    this.loadEmojiPreferences();
    this.selectedEncoding = this.defaultEncoding;
    this.selectedLineEnding = this.defaultLineEnding;
    this.loadRecentValues();
    this.syncSaveTimeTicker();
    if (!this.draftRestoreChecked && (this.draftKey || this.draftStorage)) {
      void this.checkAndRestoreDraft();
    }
    this.syncFormValue();
    this.syncHostFlags();
    this.syncFormFallbackBinding();
    this.disposables.add(
      watchLocale(this, () => {
        this.syncLocaleChange();
        this.requestUpdate();
      }),
    );

    this.ownerDocument.addEventListener(
      'war-text-area-tooltip-open',
      this.handleGlobalTooltipOpen,
    );
    this.addEventListener('keydown', this.handleHostKeyDownCapture, true);
    this.addEventListener(
      'pointerdown',
      this.handleHostPointerDownCapture,
      true,
    );
    const win = this.ownerDocument.defaultView;
    if (typeof win?.matchMedia === 'function') {
      this.motionMediaQuery = win.matchMedia('(prefers-reduced-motion: reduce)');
      this.systemReducedMotion = this.motionMediaQuery.matches;
      this.motionMediaQuery.addEventListener?.(
        'change',
        this.handleMotionMediaChange,
      );
      this.colorSchemeMediaQuery = win.matchMedia('(prefers-color-scheme: dark)');
      this.systemDarkScheme = this.colorSchemeMediaQuery.matches;
      this.colorSchemeMediaQuery.addEventListener?.(
        'change',
        this.handleColorSchemeMediaChange,
      );
    }
    this.syncScopedInheritance();
    this.attachThemeMutationObserver();
    this.syncDynamicStyles();

    this.attachResizeObservation();
    this.attachLazyPartsObserver();

    const fonts = this.ownerDocument.fonts as FontFaceSet | undefined;
    if (fonts) {
      void fonts.ready.then(() => {
        if (!this.isConnected) return;
        this.scheduleBatchedLayoutSync(['autogrow', 'scroll', 'gutter']);
      });
    }
  }

  override disconnectedCallback(): void {
    const activeShadowEl = this.getShadowActiveElement();
    this.hadFocusOnDisconnect =
      this.focused ||
      Boolean(activeShadowEl) ||
      this.ownerDocument.activeElement === this;
    const restoreTarget = this.previouslyFocusedElement;
    this.cleanupResources();
    super.disconnectedCallback();
    if (this.hadFocusOnDisconnect && restoreTarget) {
      queueMicrotask(() => {
        if (!this.isConnected && restoreTarget.isConnected) {
          restoreTarget.focus();
        }
      });
    }
  }

  override firstUpdated(): void {
    const textarea = this.textareaElement;
    if (textarea) {
      textarea.value = this.value;
      if (this.selectionStart !== undefined || this.selectionEnd !== undefined) {
        this.applySelectionToElement(
          this.selectionStart ?? 0,
          this.selectionEnd ?? this.selectionStart ?? 0,
        );
      }
    }
    if (this.resolveEffectiveBoxConfig().autoGrow) this.syncAutoGrow();
    this.syncScrollCues();
    this.syncGutterHeights();
    this.syncFormValidity(this.computeValidationState());
    if (this.pendingFocus && !this.disabled) {
      const opts = this.pendingFocus;
      this.pendingFocus = undefined;
      this.focusTextarea(opts, true);
    } else if (this.autofocus && !this.disabled) {
      this.focusTextarea(undefined, false);
    }
  }

  override willUpdate(changed: PropertyValues<this>): void {
    this.renderStartTimeMs = this.perfNow();
    if (changed.has('value')) {
      const sanitized = sanitizeTextAreaValueInput(this.value);
      if (typeof this.value !== 'string') {
        this.value = sanitized.value;
      }
      this.invalidDataReasonState = sanitized.invalidReason;
    }
    if (changed.has('maxPoints') && this.maxPoints !== undefined) {
      const checked = sanitizeNumericConstraint(this.maxPoints);
      if (checked.invalidReason) {
        this.invalidDataReasonState = checked.invalidReason;
        this.maxPoints = undefined;
      } else {
        this.maxPoints = checked.value;
      }
    }
    if (changed.has('renderBudget')) {
      this.renderBudget = normalizeRenderBudget(this.renderBudget);
    }
    if (changed.has('sampling')) {
      this.sampling = normalizeSamplingMode(this.sampling);
    }
    if (changed.has('resizeMode')) {
      this.resizeMode = normalizeResizeMode(this.resizeMode);
      if (this.resizeMode === 'compact') {
        this.containerTierState = 'compact';
      } else if (this.isConnected) {
        this.attachResizeObservation();
      }
    }
    if (changed.has('sharedObservers') && this.isConnected) {
      this.attachResizeObservation();
      this.attachLazyPartsObserver();
    }
    if (changed.has('lazyParts') && this.isConnected) {
      this.attachLazyPartsObserver();
    }
    if (changed.has('fixedLocale')) {
      this.preloadCatalogFor(this.activeLocale());
    }
    if (changed.has('bidi')) {
      this.bidi = normalizeBidi(this.bidi);
    }
    if (changed.has('unitSystem') && this.unitSystem !== undefined) {
      this.unitSystem = normalizeUnitSystem(this.unitSystem);
    }
    if (changed.has('writingMode')) {
      this.writingMode = normalizeWritingMode(this.writingMode);
    }
    if (changed.has('messageFormat') && this.messageFormat != null) {
      if (validateMessage(this.messageFormat).length > 0) {
        this.messageFormat = undefined;
      }
    }
    if (changed.has('abbreviate') && typeof this.abbreviate === 'string') {
      this.abbreviate = parseLocalizedNumber(this.abbreviate);
    }
    if (changed.has('maxLength') && typeof this.maxLength === 'string') {
      this.maxLength = parseLocalizedNumber(this.maxLength);
    }
    if (changed.has('minLength') && typeof this.minLength === 'string') {
      this.minLength = parseLocalizedNumber(this.minLength);
    }
    if (changed.has('locale')) {
      this.preloadCatalogFor(this.activeLocale());
    }
    if (changed.has('announceLevel')) {
      this.announceLevel = normalizeAnnounceLevel(this.announceLevel);
      if (this.announceLevel === 'off') {
        if (this.announceTimer !== undefined) {
          clearTimeout(this.announceTimer);
          this.announceTimer = undefined;
        }
        this.announceQueue = [];
      }
    }
    if (changed.has('textAlternative')) {
      this.textAlternative = normalizeTextAlternativeMode(this.textAlternative);
    }
    if (changed.has('motion')) {
      this.motion = normalizeMotionMode(this.motion);
    }
    if (changed.has('theme')) {
      this.theme = normalizeTheme(this.theme);
      this.syncScopedInheritance();
    }
    if (changed.has('colorScale')) {
      this.colorScale = normalizeColorScale(this.colorScale);
    }
    if (changed.has('density') && this.hasUpdated) {
      this.densityExplicitlySet = true;
    }
    if (changed.has('value') && this.value.length === 0) {
      this.hasSelection = false;
    }
    if (changed.has('pointerDisabled') && this.pointerDisabled) {
      this.activePointerDrag = undefined;
      this.tooltipHovered = false;
      if (!this.focused) this.tooltipOpen = false;
    }
    if (changed.has('tooltip') && !this.hasTooltipContent()) {
      this.tooltipOpen = false;
    }
    const activeShadowEl = this.getShadowActiveElement();
    this.lastFocusedPopupId = activeShadowEl
      ? activeShadowEl.closest('[part="emoji-picker"]')
        ? 'emoji'
        : activeShadowEl.closest('[part="snippets-menu"]')
          ? 'snippets'
          : activeShadowEl.closest('[part="find-bar"]')
            ? 'find'
            : activeShadowEl.closest('[part="versions-panel"]')
              ? 'versions'
              : activeShadowEl.closest('[part="recent-values-menu"]')
                ? 'recent'
                : activeShadowEl.closest('[part="annotations"]')
                  ? 'annotation'
                  : null
      : null;

    const textarea = this.textareaElement;
    if (textarea && activeShadowEl === textarea && !this.savedSelection) {
      this.savedSelection = {
        start: textarea.selectionStart,
        end: textarea.selectionEnd,
      };
    }
    if (this.hasUpdated) {
      if (changed.has('spellcheck')) this.spellcheckSet = true;
      if (changed.has('autocorrect')) this.autocorrectSet = true;
      if (changed.has('autocapitalize')) this.autocapitalizeSet = true;
      if (changed.has('autocomplete')) this.autocompleteSet = true;
      if (changed.has('rows')) this.rowsExplicitlySet = true;
      if (changed.has('autoGrow')) this.autoGrowExplicitlySet = true;
      if (changed.has('maxRows')) this.maxRowsExplicitlySet = true;
      if (changed.has('wrap')) this.wrapExplicitlySet = true;
      if (changed.has('lineNumbers')) this.lineNumbersExplicitlySet = true;
      if (changed.has('copyButton')) this.copyButtonExplicitlySet = true;
      if (changed.has('tabBehavior')) this.tabBehaviorExplicitlySet = true;
      if (changed.has('showCount')) this.showCountExplicitlySet = true;
      if (changed.has('attachable')) this.attachableExplicitlySet = true;
      if (changed.has('fontFamily')) this.fontFamilyExplicitlySet = true;
      if (changed.has('maxLength')) this.maxLengthExplicitlySet = true;
    }
    if (changed.has('translations')) {
      this.internalTranslations = { ...this.translations };
      const langItems = normalizeLanguageItems(this.languages);
      const activeLang = this.resolveActiveLanguageCode(langItems);
      if (activeLang && this.internalTranslations[activeLang] !== undefined) {
        this.pendingInternalValue = this.internalTranslations[activeLang];
        this.value = this.internalTranslations[activeLang]!;
      }
    }
    if (changed.has('languages') || changed.has('activeLanguage')) {
      const langItems = normalizeLanguageItems(this.languages);
      const activeLang = this.resolveActiveLanguageCode(langItems);
      if (activeLang) {
        if (
          this.internalTranslations[activeLang] === undefined &&
          this.value.length > 0 &&
          Object.keys(this.internalTranslations).length === 0
        ) {
          this.internalTranslations = {
            ...this.internalTranslations,
            [activeLang]: this.value,
          };
        } else if (
          changed.has('activeLanguage') &&
          this.internalTranslations[activeLang] !== undefined &&
          this.value !== this.internalTranslations[activeLang]
        ) {
          const nextVal = this.internalTranslations[activeLang];
          this.pendingInternalValue = nextVal;
          this.value = nextVal;
        }
      }
    }
    if (changed.has('codeMode') || changed.has('fontFamily')) {
      const isCode =
        this.codeMode ||
        this.fontFamily === 'mono' ||
        this.fontFamily === 'monospace';
      if (!this.spellcheckSet) this.spellcheck = !isCode;
      if (!this.autocorrectSet) this.autocorrect = !isCode;
      if (!this.autocapitalizeSet) {
        this.autocapitalize = isCode ? 'off' : 'sentences';
      }
      if (!this.autocompleteSet) {
        this.autocomplete = isCode ? 'off' : '';
      }
    }
    if (
      changed.has('value') &&
      this.hasUpdated &&
      this.deferExternalUpdates &&
      !this.controlled &&
      this.pendingInternalValue !== this.value &&
      (this.focused || this.isComposing)
    ) {
      const prevVal = changed.get('value');
      if (typeof prevVal === 'string' && prevVal !== this.value) {
        this.pendingExternalValue = this.value;
        this.pendingInternalValue = prevVal;
        this.value = prevVal;
        const notice = this.t('textAreaExternalUpdateDeferred');
        this.transientNotice = notice;
        this.announce(notice);
      }
    }
    if (changed.has('value') && this.hasUpdated) {
      if (this.pendingInternalValue === this.value) {
        this.pendingInternalValue = undefined;
      } else {
        const previousVal = this.committedValue;
        this.pendingInternalValue = undefined;
        this.applyProgrammaticHistoryRule(this.value);
        this.mentionTokens = reconcileMentionTokens(this.mentionTokens, this.value);
        this.annotations = reconcileAnnotations(
          this.annotations,
          previousVal,
          this.value,
        );
        this.committedValue = this.value;
        if (this.findOpen && this.findQuery) {
          this.refreshFindMatches(false);
        }
        this.emitMentionsIfChanged();
      }
    }
    if (changed.has('remoteChange') && this.remoteChange) {
      this.applyRemoteChange(this.remoteChange);
    }
    if (changed.has('saveState') || changed.has('savedAt')) {
      if (this.saveState === 'saved' && this.savedAt === undefined) {
        this.internalSavedAt = this.now();
      }
      this.syncSaveTimeTicker();
      this.announceSaveStateIfChanged();
    }
    if (changed.has('defaultEncoding')) {
      this.selectedEncoding = this.defaultEncoding;
    }
    if (changed.has('defaultLineEnding')) {
      this.selectedLineEnding = this.defaultLineEnding;
    }
    if (
      (changed.has('draftKey') || changed.has('draftStorage')) &&
      !this.draftRestoreChecked &&
      (this.draftKey || this.draftStorage)
    ) {
      void this.checkAndRestoreDraft();
    }
    if (
      changed.has('recentValues') ||
      changed.has('name') ||
      changed.has('sensitive')
    ) {
      this.loadRecentValues();
    }
    if (changed.has('historyLimit')) {
      this.trimHistoryToLimit();
    }
    if (changed.has('mentions') || changed.has('triggers')) {
      if (this.mentionOpen && this.activeMention) {
        this.refreshActiveMentionItems();
      }
      if (this.hasUpdated) {
        this.emitMentionsIfChanged();
      }
    }
    if (
      changed.has('value') ||
      changed.has('disabled') ||
      changed.has('submitAs') ||
      changed.has('name') ||
      changed.has('rating') ||
      changed.has('selectedTags') ||
      changed.has('translations') ||
      changed.has('pattern')
    ) {
      this.syncFormValue();
    }
    if (changed.has('asyncValidator') && !this.asyncValidator) {
      this.cancelAsyncValidation();
    }
  }

  override updated(changed: PropertyValues<this>): void {
    const textarea = this.textareaElement;
    if (textarea) {
      if (textarea.value !== this.value && !this.isComposing) {
        textarea.value = this.value;
      }

      if (changed.has('selectionStart') || changed.has('selectionEnd')) {
        if (
          this.selectionStart !== undefined ||
          this.selectionEnd !== undefined
        ) {
          this.applySelectionToElement(
            this.selectionStart ?? 0,
            this.selectionEnd ?? this.selectionStart ?? 0,
          );
        }
      } else if (
        this.savedSelection &&
        this.shadowRoot?.activeElement === textarea
      ) {
        this.applySelectionToElement(
          this.savedSelection.start,
          this.savedSelection.end,
        );
      }
    }
    this.savedSelection = undefined;
    this.syncBackdropScroll();

    const box = this.resolveEffectiveBoxConfig();
    if (
      changed.has('value') ||
      changed.has('autoGrow') ||
      changed.has('pattern') ||
      changed.has('rows') ||
      changed.has('minRows') ||
      changed.has('maxRows') ||
      changed.has('fontFamily') ||
      changed.has('fontSize') ||
      changed.has('lineHeight') ||
      changed.has('size') ||
      changed.has('density') ||
      changed.has('cols')
    ) {
      if (box.autoGrow) {
        this.syncAutoGrow();
      } else if ((changed.has('autoGrow') || changed.has('pattern')) && textarea) {
        this.autoGrowHeightPx = undefined;
        this.autoGrowOverflowY = undefined;
        textarea.style.height = '';
        textarea.style.overflowY = '';
      }
    }

    this.syncScrollCues();
    if (
      box.lineNumbers &&
      (changed.has('value') ||
        changed.has('lineNumbers') ||
        changed.has('pattern') ||
        changed.has('wrap') ||
        changed.has('fontFamily') ||
        changed.has('fontSize') ||
        changed.has('lineHeight') ||
        changed.has('size') ||
        changed.has('density') ||
        changed.has('fullscreenOpen'))
    ) {
      this.syncGutterHeights();
    }

    if (this.inlinePendingFocusTextarea && this.editing && textarea) {
      this.inlinePendingFocusTextarea = false;
      queueMicrotask(() => {
        if (!this.isConnected || !this.editing) return;
        const ta = this.textareaElement;
        if (!ta) return;
        ta.focus();
        const end = this.value.length;
        ta.setSelectionRange(end, end);
      });
    }

    this.syncCommentPreviewDom(box.isCommentPreview);
    this.syncPatternChangeNotifications(changed);

    const hasMissingLabel =
      !this.label.trim() &&
      !this.hasLabelSlot &&
      !this.slotHasLightChild('label') &&
      !(this.ariaLabel?.trim() ?? '') &&
      !(this.ariaLabelledby?.trim() ?? '') &&
      !(this.getAttribute('title')?.trim() ?? '');
    if (hasMissingLabel && !this.warnedMissingLabel) {
      this.warnedMissingLabel = true;
      devWarn(
        'war-text-area',
        'missing accessible label; provide label, aria-label, or aria-labelledby.',
        isDevMode() || WarTextArea.development,
      );
    } else if (!hasMissingLabel) {
      this.warnedMissingLabel = false;
    }

    if (!this.changeBaseline) {
      this.changeBaseline = this.captureChangeSnapshot();
    }

    const nextLineCount = countLines(this.value);
    if (
      this.hasUpdated &&
      changed.has('value') &&
      this.announceLevel === 'verbose' &&
      this.lastAnnouncedLineCount !== undefined &&
      nextLineCount !== this.lastAnnouncedLineCount
    ) {
      this.announce(this.t('textAreaLinesCount', { count: nextLineCount }));
    }
    this.lastAnnouncedLineCount = nextLineCount;

    if (
      (changed.has('disabled') ||
        changed.has('fieldsetDisabled' as keyof WarTextArea)) &&
      this.isEffectivelyDisabled
    ) {
      this.focused = false;
      this.focusVisible = false;
      this.tooltipOpen = false;
    }

    if (
      this.lastFocusedPopupId &&
      !this.getShadowActiveElement() &&
      !this.isEffectivelyDisabled &&
      this.isConnected
    ) {
      this.lastFocusedPopupId = null;
      this.focusTextarea(undefined, false);
    }
    this.lastFocusedPopupId = null;

    const validation = this.computeValidationState();
    this.syncHostFlags(validation);
    this.syncFormValidity(validation);
    this.emitValidationIfChanged(validation);
    this.announceValidationChanges(validation);
    this.syncDynamicStyles();
    this.syncPortal();
    this.syncLocaleChange();

    if (!this.boundaryErrorState.hasError) {
      this.lastGoodValue = this.value;
    }

    const elapsedMs = Math.max(0, this.perfNow() - this.renderStartTimeMs);
    const budgetMs = normalizeRenderBudget(this.renderBudget);
    const withinBudget = recordRenderSample(
      this.perfTracker,
      elapsedMs,
      budgetMs,
    );
    if (!withinBudget) {
      this.perfTracker.yieldedFrames += 1;
      this.emit<WarTextAreaPerfDetail>('text-area-perf', {
        metrics: this.perf,
        overBudget: true,
      });
    }
  }

  private cleanupPortal(): void {
    if (this.portalShadow) {
      render(nothing, this.portalShadow);
    }
    if (this.portalHost) {
      this.portalHost.remove();
    }
    this.portalHost = null;
    this.portalShadow = null;
  }

  private syncPortal(): void {
    if (!this.isConnected || !this.container) {
      this.cleanupPortal();
      return;
    }
    const target = resolvePortalContainer(this.container, this.ownerDocument);
    if (!target) {
      this.cleanupPortal();
      return;
    }
    const mentionTpl = this.renderMentionList();
    const emojiTpl = this.renderEmojiPicker();
    const snippetsTpl = this.renderSnippetsMenu();
    const tooltipTpl =
      this.tooltipOpen && this.hasTooltipContent()
        ? html`<div
            part="tooltip"
            id=${this.tooltipId}
            role="tooltip"
            class="tooltip"
            @pointerenter=${this.handleTooltipPointerEnter}
            @pointerleave=${this.handleTooltipPointerLeave}
          >
            ${this.tooltip}
          </div>`
        : nothing;
    const hasPopup =
      mentionTpl !== nothing ||
      emojiTpl !== nothing ||
      snippetsTpl !== nothing ||
      tooltipTpl !== nothing;
    if (!hasPopup) {
      this.cleanupPortal();
      return;
    }
    if (!this.portalHost || !this.portalShadow) {
      const host = this.ownerDocument.createElement('div');
      host.setAttribute(
        'data-war-text-area-portal',
        String(this.portalInstanceId),
      );
      host.setAttribute('data-tag-prefix', this.resolvedTagPrefix);
      host.setAttribute('role', 'region');
      host.setAttribute('aria-label', this.t('textAreaPortalLabel'));
      if (this.theme && this.theme !== 'auto') {
        host.setAttribute('data-theme', this.theme);
      }
      const shadow = host.attachShadow({ mode: 'open' });
      this.portalHost = host;
      this.portalShadow = shadow;
    } else {
      this.portalHost.setAttribute('data-tag-prefix', this.resolvedTagPrefix);
      this.portalHost.setAttribute('aria-label', this.t('textAreaPortalLabel'));
      if (this.theme && this.theme !== 'auto') {
        this.portalHost.setAttribute('data-theme', this.theme);
      } else {
        this.portalHost.removeAttribute('data-theme');
      }
    }
    if (this.portalHost.parentNode !== target) {
      target.append(this.portalHost);
    }
    const baseCss = WarTextArea.styles
      .map((s) => ('cssText' in s ? s.cssText : ''))
      .join('\n');
    const tokenOverrides = this.getTokens();
    const tokenLines = Object.entries(tokenOverrides)
      .map(([name, val]) => `${name}: ${val};`)
      .join(' ');
    const nonce = this.getEffectiveNonce();
    render(
      html`<style nonce=${nonce || nothing}>
          :host { display: block; ${tokenLines} }
          ${baseCss}
        </style>
        <div class="portal-content" dir=${this.resolvedDirection}>
          ${mentionTpl}${emojiTpl}${snippetsTpl}${tooltipTpl}
        </div>`,
      this.portalShadow,
    );
  }

  private attachThemeMutationObserver(): void {
    this.themeMutationObserver?.disconnect();
    this.themeMutationObserver = undefined;
    if (typeof MutationObserver === 'undefined' || !this.isConnected) return;
    const observer = new MutationObserver(() => {
      this.syncScopedInheritance();
      this.syncDynamicStyles();
    });
    const opts: MutationObserverInit = {
      attributes: true,
      attributeFilter: [
        'data-theme',
        'data-war-theme',
        'data-density',
        'data-war-density',
        'data-theme-owner',
      ],
    };
    const ownerId = this.getAttribute('data-theme-owner')?.trim();
    if (ownerId) {
      const owner = this.ownerDocument?.getElementById(ownerId);
      if (owner) observer.observe(owner, opts);
    }
    observer.observe(this, opts);
    const root = this.getRootNode();
    let cursor: Node | null =
      this.parentNode ?? (root instanceof ShadowRoot ? root.host : null);
    while (cursor) {
      if (cursor instanceof Element) {
        observer.observe(cursor, opts);
      }
      if (cursor.parentNode) {
        cursor = cursor.parentNode;
      } else {
        const nextRoot = cursor.getRootNode();
        cursor = nextRoot instanceof ShadowRoot ? nextRoot.host : null;
      }
    }
    this.themeMutationObserver = observer;
  }

  /** Native form reset callback. */
  formResetCallback(): void {
    this.reset();
  }

  /** Native form disabled callback (e.g. `<fieldset disabled>`). */
  formDisabledCallback(disabled: boolean): void {
    this.fieldsetDisabled = disabled;
    this.syncFormValue();
  }

  /** Native form state restore callback (autofill & history navigation). */
  formStateRestoreCallback(
    state: string | File | FormData | null,
    mode?: 'restore' | 'autocomplete',
  ): void {
    void mode;
    if (typeof state === 'string') {
      this.setValue(state);
      return;
    }
    if (state instanceof FormData) {
      const entries = this.name ? state.getAll(this.name) : [];
      const text = entries
        .filter((entry): entry is string => typeof entry === 'string')
        .join('\n');
      if (text || entries.length > 0) {
        this.setValue(text);
      }
      return;
    }
    if (state instanceof File && typeof state.text === 'function') {
      void state.text().then((txt) => {
        if (this.isConnected) this.setValue(txt);
      });
    }
  }

  /** Checks validity against all validation rules without showing UI feedback. */
  checkValidity(): boolean {
    const snapshot = this.computeValidationState();
    this.syncFormValidity(snapshot);
    if (!snapshot.valid) {
      this.emitInvalidEvent(snapshot, 'check');
    }
    return snapshot.valid;
  }

  /** Checks validity, reveals error messages immediately, and focuses if invalid unless canceled. */
  reportValidity(): boolean {
    this.reported = true;
    const snapshot = this.computeValidationState();
    this.syncFormValidity(snapshot);
    this.announceValidationChanges(snapshot);
    if (!snapshot.valid) {
      const allowed = this.emitInvalidEvent(snapshot, 'report');
      if (allowed && !this.disabled) {
        this.focusTextarea(undefined, false);
      }
    }
    return snapshot.valid;
  }

  /**
   * Restores `value` to `defaultValue`, clears `touched` and `reported`,
   * cancels pending async checks, raises one change event when the value
   * changes, and announces the reset to assistive technology.
   */
  reset(): void {
    const next = safeString(this.defaultValue) ?? '';
    const previous = this.value;
    const changed = next !== previous;

    const resetAllowed = this.emit<WarTextAreaResetDetail>(
      'text-area-reset',
      {
        value: next,
        previousValue: previous,
      },
      { cancelable: true },
    );
    if (!resetAllowed) return;

    this.cancelAsyncValidation();
    this.touched = false;
    this.reported = false;
    this.transientNotice = '';
    this.lastLimitState = 'ok';
    this.lastAnnouncedError = '';
    this.lastAnnouncedWarning = '';
    this.mentionTokens = [];
    this.activeMention = undefined;
    this.mentionResults = [];
    this.mentionOpen = false;
    this.activePlaceholders = [];
    this.activePlaceholderIndex = -1;
    this.pendingTypographyRevert = undefined;
    this.emailGuardError = '';
    this.rating = 0;
    this.selectedTags = [];
    this.previewMode = 'write';
    this.internalTranslations = {};
    this.lastSmsKey = '';
    this.lastNoteKey = '';
    this.lastReviewKey = '';
    if (this.pattern === 'inline') {
      this.editing = false;
      this.inlineOriginalValue = next;
    }
    this.pendingInternalValue = next;
    this.value = next;
    this.committedValue = next;
    this.historyEntries = [
      {
        value: next,
        selectionStart: 0,
        selectionEnd: 0,
        timestamp: this.now(),
        groupKind: 'discrete',
      },
    ];
    this.historyIndex = 0;

    const textarea = this.textareaElement;
    if (textarea) textarea.value = next;
    this.syncFormValue();
    this.syncHostFlags();
    if (this.resolveEffectiveBoxConfig().autoGrow) this.syncAutoGrow();
    this.emitMentionsIfChanged();

    if (changed) {
      const detail: WarTextAreaChangeDetail = {
        value: next,
        previousValue: previous,
        programmatic: true,
        source: 'reset',
      };
      this.emit<WarTextAreaChangeDetail>('text-area-change', detail);
      this.emitWarChange(detail);
    }

    this.announce(this.t('textAreaReset'));
  }

  /**
   * Sets the value programmatically. Non-string inputs are ignored safely.
   * Events emitted from this method carry `programmatic: true`.
   */
  setValue(nextValue: string): void {
    const valid = safeString(nextValue);
    if (valid === undefined) return;
    const previous = this.value;

    if (this.controlled) {
      const allowed = this.emit<WarTextAreaInputDetail>(
        'text-area-input',
        {
          value: valid,
          previousValue: previous,
          programmatic: true,
          source: 'programmatic',
        },
        { cancelable: true },
      );
      if (allowed && valid !== previous) {
        this.emitWarChange({
          value: valid,
          previousValue: previous,
          programmatic: true,
          source: 'programmatic',
        });
      }
      return;
    }

    this.pendingInternalValue = valid;
    this.value = valid;
    const allowed = this.emit<WarTextAreaInputDetail>(
      'text-area-input',
      {
        value: valid,
        previousValue: previous,
        programmatic: true,
        source: 'programmatic',
      },
      { cancelable: true },
    );

    if (!allowed) {
      this.pendingInternalValue = previous;
      this.value = previous;
      const textarea = this.textareaElement;
      if (textarea) textarea.value = previous;
      this.syncFormValue();
      this.syncHostFlags();
      return;
    }

    this.transientNotice = '';
    this.pendingTypographyRevert = undefined;
    this.activePlaceholders = [];
    this.activePlaceholderIndex = -1;
    this.committedValue = valid;
    this.applyProgrammaticHistoryRule(valid);
    this.mentionTokens = reconcileMentionTokens(this.mentionTokens, valid);
    this.annotations = reconcileAnnotations(this.annotations, previous, valid);
    if (this.findOpen && this.findQuery) {
      this.refreshFindMatches(false);
    }

    const textarea = this.textareaElement;
    if (textarea) textarea.value = valid;
    this.syncFormValue();
    this.syncHostFlags();
    if (this.resolveEffectiveBoxConfig().autoGrow) this.syncAutoGrow();
    if (this.asyncValidator) this.scheduleAsyncValidation(valid);
    this.emitMentionsIfChanged();

    if (valid !== previous) {
      const detail: WarTextAreaChangeDetail = {
        value: valid,
        previousValue: previous,
        programmatic: true,
        source: 'programmatic',
      };
      this.emit<WarTextAreaChangeDetail>('text-area-change', detail);
      this.emitWarChange(detail);
    }
  }

  private emitWarChange(detail: WarTextAreaChangeDetail): void {
    this.lastWarChangeValue = detail.value;
    this.emit<WarTextAreaChangeDetail>('change', detail);
  }

  /** Focuses the inner textarea safely; announces programmatic focus. */
  override focus(options?: FocusOptions): void {
    if (!this.isConnected || this.disabled) return;
    const active = this.ownerDocument.activeElement;
    if (active instanceof HTMLElement && active !== this) {
      this.previouslyFocusedElement = active;
    }
    if (!this.textareaElement) {
      this.pendingFocus = options ?? {};
      return;
    }
    this.focusTextarea(options, true);
  }

  /** Selects all text in the textarea. */
  select(): void {
    if (!this.isConnected || this.disabled) return;
    const length = this.value.length;
    this.setSelectionRange(0, length);
  }

  /** Sets the caret or selection range safely, clamping to `[0, value.length]`. */
  setSelectionRange(
    start: number,
    end: number,
    direction?: 'forward' | 'backward' | 'none',
  ): void {
    const length = this.value.length;
    const clampedStart = clampSelectionIndex(start, length);
    const clampedEnd = Math.max(clampedStart, clampSelectionIndex(end, length));
    this.selectionStart = clampedStart;
    this.selectionEnd = clampedEnd;
    this.savedSelection = { start: clampedStart, end: clampedEnd };
    this.applySelectionToElement(clampedStart, clampedEnd, direction);
    this.reportSelection(clampedStart, clampedEnd);
  }

  /** Scrolls the inner textarea to the given offsets safely. */
  scrollToPosition(top: number, left = 0): void {
    if (!this.isConnected) return;
    const textarea = this.textareaElement;
    if (!textarea) return;
    if (Number.isFinite(top)) textarea.scrollTop = Math.max(0, top);
    if (Number.isFinite(left)) textarea.scrollLeft = Math.max(0, left);
    this.syncBackdropScroll();
  }

  /** Reverts to the previous edit in the undo history stack. */
  undo(): boolean {
    if (this.disabled || this.readOnly || !this.canUndo) return false;
    this.historyIndex -= 1;
    const entry = this.historyEntries[this.historyIndex];
    if (!entry) return false;
    this.applyHistoryEntry(entry, 'undo');
    return true;
  }

  /** Reapplies a previously undone edit from the history stack. */
  redo(): boolean {
    if (this.disabled || this.readOnly || !this.canRedo) return false;
    this.historyIndex += 1;
    const entry = this.historyEntries[this.historyIndex];
    if (!entry) return false;
    this.applyHistoryEntry(entry, 'redo');
    return true;
  }

  /** Opens the find and replace bar and optionally focuses its search input. */
  openFind(focusInput = true): void {
    this.findOpen = true;
    this.emojiPickerOpen = false;
    this.snippetsMenuOpen = false;
    if (this.findQuery) {
      this.refreshFindMatches(false);
    }
    if (focusInput) {
      void this.updateComplete.then(() => {
        const input = this.shadowRoot?.querySelector<HTMLInputElement>(
          '[part="find-input"]',
        );
        input?.focus();
        input?.select();
      });
    }
  }

  /** Closes the find and replace bar and clears find highlights. */
  closeFind(): void {
    if (!this.findOpen) return;
    this.findOpen = false;
    this.findMatches = [];
    this.findCurrentIndex = -1;
    this.focusTextarea(undefined, false);
  }

  /** Searches inside the text, highlights matches, and returns match summary. */
  find(
    query?: string,
    options?: WarTextAreaFindOptions,
  ): WarTextAreaFindResult {
    if (query !== undefined) {
      this.findQuery = query;
      this.findOpen = true;
    }
    if (options) {
      if (options.caseSensitive !== undefined) {
        this.findCaseSensitive = options.caseSensitive;
      }
      if (options.wholeWord !== undefined) {
        this.findWholeWord = options.wholeWord;
      }
      if (options.regex !== undefined) {
        this.findRegex = options.regex;
      }
    }
    return this.refreshFindMatches(true);
  }

  /** Moves to the next search match. */
  findNext(): WarTextAreaFindResult {
    if (this.findMatches.length === 0) {
      return this.refreshFindMatches(true);
    }
    this.findCurrentIndex =
      (this.findCurrentIndex + 1) % this.findMatches.length;
    return this.reportCurrentFindResult(true);
  }

  /** Moves to the previous search match. */
  findPrevious(): WarTextAreaFindResult {
    if (this.findMatches.length === 0) {
      return this.refreshFindMatches(true);
    }
    this.findCurrentIndex =
      (this.findCurrentIndex - 1 + this.findMatches.length) %
      this.findMatches.length;
    return this.reportCurrentFindResult(true);
  }

  /** Replaces the currently active match and advances to the next one. */
  replaceNext(replacement?: string): boolean {
    if (this.disabled || this.readOnly) return false;
    if (replacement !== undefined) this.findReplaceText = replacement;
    if (!this.findQuery || this.findMatches.length === 0) return false;
    const index = Math.max(0, this.findCurrentIndex);
    const match = this.findMatches[index];
    if (!match) return false;

    const nextText =
      this.value.slice(0, match.start) +
      this.findReplaceText +
      this.value.slice(match.end);
    const caret = match.start + this.findReplaceText.length;

    this.commitEditedValue(nextText, caret, caret, 'find-replace', {
      groupKind: 'discrete',
    });
    this.emit<WarTextAreaReplaceDetail>('text-area-replace', {
      query: this.findQuery,
      replacement: this.findReplaceText,
      count: 1,
    });
    this.announce(this.t('textAreaReplacedCount', { count: 1 }));
    this.refreshFindMatches(false);
    return true;
  }

  /** Replaces all matches of `query` with `replacement` and returns replacement count. */
  replaceAll(
    query?: string,
    replacement?: string,
    options?: WarTextAreaFindOptions,
  ): number {
    if (this.disabled || this.readOnly) return 0;
    const targetQuery = query ?? this.findQuery;
    const targetReplacement = replacement ?? this.findReplaceText;
    if (query !== undefined) this.findQuery = query;
    if (replacement !== undefined) this.findReplaceText = replacement;
    if (options) {
      if (options.caseSensitive !== undefined) {
        this.findCaseSensitive = options.caseSensitive;
      }
      if (options.wholeWord !== undefined) {
        this.findWholeWord = options.wholeWord;
      }
      if (options.regex !== undefined) {
        this.findRegex = options.regex;
      }
    }
    if (!targetQuery) return 0;

    const result = replaceAllTextMatches(
      this.value,
      targetQuery,
      targetReplacement,
      {
        caseSensitive: this.findCaseSensitive,
        wholeWord: this.findWholeWord,
        regex: this.findRegex,
      },
    );
    if (result.count === 0) return 0;

    const caret = Math.min(result.text.length, this.selectionEnd ?? result.text.length);
    this.commitEditedValue(result.text, caret, caret, 'find-replace', {
      groupKind: 'discrete',
    });
    this.emit<WarTextAreaReplaceDetail>('text-area-replace', {
      query: targetQuery,
      replacement: targetReplacement,
      count: result.count,
    });
    this.announce(
      this.t('textAreaReplacedCount', { count: result.count }),
    );
    this.refreshFindMatches(false);
    return result.count;
  }

  /** Inserts a snippet by ID or object at the current selection and activates placeholders. */
  insertSnippet(snippetOrId: string | WarTextAreaSnippet): boolean {
    if (this.disabled || this.readOnly) return false;
    const snippet =
      typeof snippetOrId === 'string'
        ? this.snippets.find((item) => item.id === snippetOrId)
        : snippetOrId;
    if (!snippet) return false;

    const range = this.getActiveSelectionRange();
    this.insertExpandedSnippet(snippet, range.start, range.end);
    return true;
  }

  /** Reads the field text (or provided text) aloud via browser speech synthesis when supported. */
  speak(text?: string): boolean {
    const synth = this.getSpeechSynthesis();
    const UtteranceCtor = this.getSpeechSynthesisUtteranceCtor();
    const target = (text ?? this.value).trim();
    if (!synth || !UtteranceCtor) {
      this.speakingState = 'error';
      this.speechStatusMessage = this.t('textAreaSpeakError');
      this.emit<WarTextAreaSpeakDetail>('text-area-speak', {
        state: 'error',
      });
      return false;
    }
    if (!target) {
      this.stopSpeaking();
      return false;
    }

    try {
      synth.cancel();
      const utterance = new UtteranceCtor(target);
      utterance.lang = this.activeLocale();
      utterance.onstart = () => {
        this.speakingState = 'speaking';
        this.speechStatusMessage = this.t('textAreaSpeakSpeaking');
        this.emit<WarTextAreaSpeakDetail>('text-area-speak', {
          state: 'speaking',
        });
      };
      utterance.onend = () => {
        this.speakingState = 'idle';
        if (this.dictationState === 'idle') this.speechStatusMessage = '';
        this.emit<WarTextAreaSpeakDetail>('text-area-speak', {
          state: 'idle',
        });
      };
      utterance.onerror = () => {
        this.speakingState = 'error';
        this.speechStatusMessage = this.t('textAreaSpeakError');
        this.emit<WarTextAreaSpeakDetail>('text-area-speak', {
          state: 'error',
        });
      };
      this.speakingState = 'speaking';
      this.speechStatusMessage = this.t('textAreaSpeakSpeaking');
      synth.speak(utterance);
      this.emit<WarTextAreaSpeakDetail>('text-area-speak', {
        state: 'speaking',
      });
      return true;
    } catch {
      this.speakingState = 'error';
      this.speechStatusMessage = this.t('textAreaSpeakError');
      return false;
    }
  }

  /** Stops active speech synthesis playback. */
  stopSpeaking(): void {
    const synth = this.getSpeechSynthesis();
    if (synth) {
      try {
        synth.cancel();
      } catch {
        // Ignore cancellation errors in mocked environments.
      }
    }
    if (this.speakingState !== 'idle') {
      this.speakingState = 'idle';
      if (this.dictationState === 'idle') this.speechStatusMessage = '';
      this.emit<WarTextAreaSpeakDetail>('text-area-speak', { state: 'idle' });
    }
  }

  /** Starts browser speech recognition dictation when supported. */
  startDictation(): boolean {
    if (this.disabled || this.readOnly) return false;
    const RecognitionCtor = this.getSpeechRecognitionCtor();
    if (!RecognitionCtor) {
      this.dictationState = 'error';
      this.speechStatusMessage = this.t('textAreaDictationError');
      this.emit<WarTextAreaDictationDetail>('text-area-dictation', {
        state: 'error',
        error: 'unsupported',
      });
      return false;
    }

    this.stopDictation();

    try {
      const recognition = new RecognitionCtor();
      recognition.lang = this.activeLocale();
      recognition.interimResults = false;
      recognition.continuous = false;

      recognition.onstart = () => {
        this.dictationState = 'listening';
        this.speechStatusMessage = this.t('textAreaDictationListening');
        this.emit<WarTextAreaDictationDetail>('text-area-dictation', {
          state: 'listening',
        });
      };

      recognition.onresult = (event: {
        results?: ArrayLike<ArrayLike<{ transcript?: string }>>;
      }) => {
        const chunks: string[] = [];
        const results = event.results;
        if (results) {
          for (let i = 0; i < results.length; i += 1) {
            const item = results[i]?.[0]?.transcript?.trim();
            if (item) chunks.push(item);
          }
        }
        const transcript = chunks.join(' ').trim();
        if (transcript) {
          const range = this.getActiveSelectionRange();
          const before = this.value.slice(0, range.start);
          const after = this.value.slice(range.end);
          const spacer = before && !/\s$/.test(before) ? ' ' : '';
          const inserted = `${spacer}${transcript}`;
          const nextValue = `${before}${inserted}${after}`;
          const caret = before.length + inserted.length;
          this.commitEditedValue(nextValue, caret, caret, 'dictation', {
            groupKind: 'discrete',
          });
          this.emit<WarTextAreaDictationDetail>('text-area-dictation', {
            state: this.dictationState,
            transcript,
          });
        }
      };

      recognition.onerror = (event: { error?: string }) => {
        const code = event.error ?? 'unknown';
        const messageKey =
          code === 'not-allowed' || code === 'service-not-allowed'
            ? 'textAreaDictationPermissionDenied'
            : code === 'no-speech'
              ? 'textAreaDictationNoSpeech'
              : code === 'audio-capture'
                ? 'textAreaDictationNoMic'
                : 'textAreaDictationError';
        const message = this.t(messageKey);
        this.dictationState = 'error';
        this.speechStatusMessage = message;
        this.activeRecognition = undefined;
        this.announce(message);
        this.emit<WarTextAreaDictationDetail>('text-area-dictation', {
          state: 'error',
          error: code,
        });
      };

      recognition.onend = () => {
        this.activeRecognition = undefined;
        if (this.dictationState === 'listening') {
          this.dictationState = 'idle';
          this.speechStatusMessage = '';
          this.emit<WarTextAreaDictationDetail>('text-area-dictation', {
            state: 'idle',
          });
        }
      };

      this.activeRecognition = recognition;
      this.dictationState = 'listening';
      this.speechStatusMessage = this.t('textAreaDictationListening');
      recognition.start();
      this.emit<WarTextAreaDictationDetail>('text-area-dictation', {
        state: 'listening',
      });
      return true;
    } catch {
      this.dictationState = 'error';
      this.speechStatusMessage = this.t('textAreaDictationError');
      this.activeRecognition = undefined;
      return false;
    }
  }

  /** Stops active speech recognition dictation. */
  stopDictation(): void {
    if (this.activeRecognition) {
      try {
        this.activeRecognition.stop?.();
      } catch {
        try {
          this.activeRecognition.abort?.();
        } catch {
          // Ignore cleanup errors.
        }
      }
      this.activeRecognition = undefined;
    }
    if (this.dictationState === 'listening') {
      this.dictationState = 'idle';
      this.speechStatusMessage = '';
      this.emit<WarTextAreaDictationDetail>('text-area-dictation', {
        state: 'idle',
      });
    }
  }

  /** Toggles dictation between listening and idle. */
  toggleDictation(): boolean {
    if (this.dictationState === 'listening') {
      this.stopDictation();
      return false;
    }
    return this.startDictation();
  }

  /** Clears the current text value when editable and non-empty. */
  clear(): boolean {
    if (this.disabled || this.readOnly || this.value.length === 0) return false;
    const previousValue = this.value;
    const allowed = this.emit<WarTextAreaClearDetail>(
      'text-area-clear',
      { previousValue },
      { cancelable: true },
    );
    if (!allowed) return false;
    this.commitEditedValue('', 0, 0, 'clear', { groupKind: 'discrete' });
    this.announce(this.t('textAreaCleared'));
    this.focusTextarea(undefined, false);
    return true;
  }

  /** Copies the current text value to the clipboard and shows feedback. */
  async copy(): Promise<boolean> {
    if (this.disabled || this.value.length === 0) return false;
    const text = this.value;
    let copied = false;
    let errMsg: string | undefined;

    try {
      const clipboard = this.ownerDocument.defaultView?.navigator?.clipboard;
      if (clipboard && typeof clipboard.writeText === 'function') {
        await clipboard.writeText(text);
        copied = true;
      } else if (typeof this.ownerDocument.execCommand === 'function') {
        const ta = this.textareaElement;
        if (ta) {
          const prevStart = ta.selectionStart;
          const prevEnd = ta.selectionEnd;
          ta.focus();
          ta.select();
          copied = this.ownerDocument.execCommand('copy');
          this.applySelectionToElement(prevStart, prevEnd);
        }
      }
    } catch (err) {
      errMsg = err instanceof Error ? err.message : String(err);
      copied = false;
    }

    if (this.copyResetTimer !== undefined) {
      clearTimeout(this.copyResetTimer);
    }
    this.copyState = copied ? 'copied' : 'error';
    this.copyResetTimer = setTimeout(() => {
      this.copyResetTimer = undefined;
      this.copyState = 'idle';
    }, 2000);

    this.announce(
      this.t(copied ? 'textAreaCopied' : 'textAreaCopyFailed'),
    );
    this.emit<WarTextAreaCopyDetail>('text-area-copy', {
      value: text,
      success: copied,
      ...(errMsg ? { error: errMsg } : {}),
    });
    return copied;
  }

  /** Opens the expanded fullscreen focus editor dialog. */
  openFullscreen(): void {
    if (this.disabled || this.fullscreenOpen) return;
    const active = this.shadowRoot?.activeElement;
    const fsBtn = this.shadowRoot?.querySelector('[part="fullscreen-button"]');
    this.fullscreenReturnTarget =
      active && fsBtn && active === fsBtn ? 'button' : 'textarea';
    this.fullscreenOpen = true;
    this.emit<WarTextAreaFullscreenDetail>('text-area-fullscreen', {
      open: true,
    });
    void this.updateComplete.then(() => {
      if (this.isConnected && this.fullscreenOpen) {
        this.focusTextarea(undefined, false);
        this.syncGutterHeights();
      }
    });
  }

  /** Closes the expanded fullscreen editor dialog and restores focus. */
  closeFullscreen(): void {
    if (!this.fullscreenOpen) return;
    const returnTarget = this.fullscreenReturnTarget;
    this.fullscreenReturnTarget = null;
    this.fullscreenOpen = false;
    this.emit<WarTextAreaFullscreenDetail>('text-area-fullscreen', {
      open: false,
    });
    void this.updateComplete.then(() => {
      if (!this.isConnected) return;
      if (returnTarget === 'button') {
        const fsBtn = this.shadowRoot?.querySelector<HTMLButtonElement>(
          '[part="fullscreen-button"]',
        );
        if (fsBtn) {
          fsBtn.focus();
          return;
        }
      }
      this.focusTextarea(undefined, false);
    });
  }

  /** Toggles fullscreen editor mode and returns the new open state. */
  toggleFullscreen(): boolean {
    if (this.fullscreenOpen) {
      this.closeFullscreen();
      return false;
    }
    this.openFullscreen();
    return this.fullscreenOpen;
  }

  /** Appends attachments (enforcing `maxFiles`, `maxImages`, `maxFileSize`, `acceptFiles`) and emits `war-text-area-attachments-change`. */
  addAttachments(
    files:
      | FileList
      | readonly {
          id?: string;
          name: string;
          size: number;
          type?: string;
          file?: File;
          previewUrl?: string;
          alt?: string;
          status?: 'pending' | 'uploading' | 'uploaded' | 'error';
          error?: string;
          inlineMarker?: string;
        }[],
  ): void {
    const list = Array.from(files as Iterable<File | WarTextAreaAttachment>);
    if (list.length === 0) return;

    const maxFilesLim = normalizePositiveLimit(this.maxFiles);
    const maxImagesLim = normalizePositiveLimit(this.maxImages);
    const maxSizeLim = normalizeNonNegativeLimit(this.maxFileSize);
    const acceptRule = this.acceptFiles.trim();

    const added: WarTextAreaAttachment[] = [];
    let currentTotal = this.attachments.length;
    let currentImages = this.attachments.filter((a) =>
      Boolean(a.type?.startsWith('image/')),
    ).length;

    for (let idx = 0; idx < list.length; idx += 1) {
      const raw = list[idx]!;
      const isFile = typeof File !== 'undefined' && raw instanceof File;
      const attName = raw.name;
      const attSize = raw.size;
      const attType = raw.type;
      const rawFile = isFile ? raw : (raw as WarTextAreaAttachment).file;
      const isImg = Boolean(attType?.startsWith('image/'));

      if (maxFilesLim !== undefined && currentTotal >= maxFilesLim) {
        const msg = this.t('textAreaAttachmentsLimitReached', {
          max: maxFilesLim,
        });
        this.transientNotice = msg;
        this.announce(msg);
        this.emit<WarTextAreaAttachmentErrorDetail>(
          'text-area-attachment-error',
          {
            reason: 'max-files',
            fileName: attName,
            size: attSize,
            limit: maxFilesLim,
            message: msg,
          },
        );
        continue;
      }

      if (isImg && maxImagesLim !== undefined && currentImages >= maxImagesLim) {
        const msg = this.t('textAreaAttachmentsLimitReached', {
          max: maxImagesLim,
        });
        this.transientNotice = msg;
        this.announce(msg);
        this.emit<WarTextAreaAttachmentErrorDetail>(
          'text-area-attachment-error',
          {
            reason: 'max-files',
            fileName: attName,
            size: attSize,
            limit: maxImagesLim,
            message: msg,
          },
        );
        continue;
      }

      if (
        acceptRule &&
        !isAcceptedDropFile(
          rawFile ?? { name: attName, type: attType ?? '' },
          acceptRule,
        )
      ) {
        const msg = this.t('textAreaAttachmentUnsupportedType');
        this.transientNotice = msg;
        this.announce(msg);
        this.emit<WarTextAreaAttachmentErrorDetail>(
          'text-area-attachment-error',
          {
            reason: 'unsupported-type',
            fileName: attName,
            size: attSize,
            message: msg,
          },
        );
        continue;
      }

      if (maxSizeLim !== undefined && attSize > maxSizeLim) {
        const msg = this.t('textAreaAttachmentTooLarge', {
          max: formatByteSize(maxSizeLim),
        });
        this.transientNotice = msg;
        this.announce(msg);
        this.emit<WarTextAreaAttachmentErrorDetail>(
          'text-area-attachment-error',
          {
            reason: 'too-large',
            fileName: attName,
            size: attSize,
            limit: maxSizeLim,
            message: msg,
          },
        );
        continue;
      }

      const obj = isFile ? undefined : (raw as WarTextAreaAttachment);
      let previewUrl = obj?.previewUrl;
      if (
        !previewUrl &&
        isImg &&
        rawFile &&
        typeof URL !== 'undefined' &&
        typeof URL.createObjectURL === 'function'
      ) {
        try {
          previewUrl = URL.createObjectURL(rawFile);
          this.createdObjectUrls.add(previewUrl);
        } catch {
          // Ignore object URL errors in restricted test environments.
        }
      }

      const id = obj?.id ?? `att-${this.now()}-${idx}-${attName}`;
      const nextAtt: WarTextAreaAttachment = {
        id,
        name: attName,
        size: attSize,
        type: attType,
        file: rawFile,
        ...(previewUrl ? { previewUrl } : {}),
        ...(obj?.alt !== undefined
          ? { alt: obj.alt }
          : isImg
            ? { alt: attName }
            : {}),
        ...(obj?.status
          ? { status: obj.status }
          : this.uploadHandler
            ? { status: 'uploading' as const }
            : {}),
        ...(obj?.error ? { error: obj.error } : {}),
        ...(obj?.inlineMarker ? { inlineMarker: obj.inlineMarker } : {}),
      };
      added.push(nextAtt);
      currentTotal += 1;
      if (isImg) currentImages += 1;
    }

    if (added.length === 0) return;

    this.attachments = [...this.attachments, ...added];
    this.emit<WarTextAreaAttachmentsChangeDetail>(
      'text-area-attachments-change',
      { attachments: [...this.attachments] },
    );

    if (this.uploadHandler) {
      for (const att of added) {
        void this.runAttachmentUpload(att);
      }
    }
  }

  private async runAttachmentUpload(att: WarTextAreaAttachment): Promise<void> {
    if (!this.uploadHandler) return;
    try {
      const res = await this.uploadHandler(att);
      this.attachments = this.attachments.map((item) =>
        item.id === att.id
          ? {
              ...item,
              status: res?.status ?? 'uploaded',
              ...(res?.previewUrl ? { previewUrl: res.previewUrl } : {}),
              ...(res?.error ? { error: res.error } : {}),
            }
          : item,
      );
      this.emit<WarTextAreaAttachmentsChangeDetail>(
        'text-area-attachments-change',
        { attachments: [...this.attachments] },
      );
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : this.t('textAreaAttachmentUploadFailed');
      this.attachments = this.attachments.map((item) =>
        item.id === att.id ? { ...item, status: 'error', error: msg } : item,
      );
      this.announce(msg);
      this.emit<WarTextAreaAttachmentErrorDetail>(
        'text-area-attachment-error',
        {
          reason: 'upload-failed',
          fileName: att.name,
          size: att.size,
          message: msg,
        },
      );
      this.emit<WarTextAreaAttachmentsChangeDetail>(
        'text-area-attachments-change',
        { attachments: [...this.attachments] },
      );
    }
  }

  /** Updates alternative text for an image attachment (and syncs inline marker if any). */
  setAttachmentAlt(id: string, alt: string): boolean {
    const idx = this.attachments.findIndex((item) => item.id === id);
    if (idx === -1) return false;
    const prev = this.attachments[idx]!;
    const cleanAlt = alt.trim();
    const updatedMarker = prev.inlineMarker
      ? prev.inlineMarker.replace(/^!\[[^\]]*\]/, `![${cleanAlt || prev.name}]`)
      : undefined;

    this.attachments = this.attachments.map((item) =>
      item.id === id
        ? {
            ...item,
            alt: cleanAlt,
            ...(updatedMarker ? { inlineMarker: updatedMarker } : {}),
          }
        : item,
    );

    if (
      prev.inlineMarker &&
      updatedMarker &&
      this.value.includes(prev.inlineMarker)
    ) {
      const nextVal = this.value.replace(prev.inlineMarker, updatedMarker);
      this.commitEditedValue(nextVal, nextVal.length, nextVal.length, 'programmatic', {
        groupKind: 'discrete',
      });
    }

    this.editingAltAttachmentId = null;
    this.altDraftText = '';
    this.announce(this.t('textAreaAttachmentAltSaved'));
    this.emit<WarTextAreaAttachmentsChangeDetail>(
      'text-area-attachments-change',
      { attachments: [...this.attachments] },
    );
    return true;
  }

  /** Removes a pending attachment by ID and revokes any generated preview URL. */
  removeAttachment(id: string): void {
    const target = this.attachments.find((item) => item.id === id);
    if (!target) return;
    if (target.previewUrl && this.createdObjectUrls.has(target.previewUrl)) {
      try {
        URL.revokeObjectURL(target.previewUrl);
      } catch {
        // Ignore cleanup errors.
      }
      this.createdObjectUrls.delete(target.previewUrl);
    }
    this.attachments = this.attachments.filter((item) => item.id !== id);
    if (this.editingAltAttachmentId === id) {
      this.editingAltAttachmentId = null;
      this.altDraftText = '';
    }
    this.emit<WarTextAreaAttachmentsChangeDetail>(
      'text-area-attachments-change',
      { attachments: [...this.attachments] },
    );
  }

  /** Clears all pending attachments and revokes generated preview URLs. */
  clearAttachments(): void {
    if (this.attachments.length === 0) return;
    this.revokeCreatedObjectUrls();
    this.attachments = [];
    this.editingAltAttachmentId = null;
    this.altDraftText = '';
    this.emit<WarTextAreaAttachmentsChangeDetail>(
      'text-area-attachments-change',
      { attachments: [] },
    );
  }

  /** Saves the current text as a local draft immediately. */
  async saveDraft(): Promise<boolean> {
    const key = this.resolvedDraftStorageKey();
    const savedAt = this.now();
    if (!key && !this.draftStorage) {
      return false;
    }
    if (this.sensitive) {
      return false;
    }
    this.internalSaveState = 'saving';
    const payload = JSON.stringify({ value: this.value, updatedAt: savedAt });
    try {
      if (this.draftStorage) {
        await this.draftStorage.setItem(key || 'default', payload);
      } else {
        const storage = this.ownerDocument.defaultView?.localStorage;
        if (!storage) throw new Error('Storage unavailable');
        storage.setItem(key, payload);
      }
      this.internalSavedAt = savedAt;
      this.internalSaveState = 'saved';
      this.syncSaveTimeTicker();
      this.emit<WarTextAreaDraftSaveDetail>('text-area-draft-save', {
        key: this.draftKey || key,
        value: this.value,
        savedAt,
        success: true,
      });
      return true;
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : this.t('textAreaDraftSaveFailed');
      this.internalSaveState = 'error';
      this.syncSaveTimeTicker();
      this.announce(this.t('textAreaDraftSaveFailed'));
      this.emit<WarTextAreaDraftSaveDetail>('text-area-draft-save', {
        key: this.draftKey || key,
        value: this.value,
        savedAt,
        success: false,
        error: msg,
      });
      return false;
    }
  }

  /** Restores a stored or conflicting draft into the editor and announces once. */
  async restoreDraft(): Promise<boolean> {
    if (this.draftConflictRecord) {
      const record = this.draftConflictRecord;
      this.draftConflictRecord = undefined;
      this.draftBannerState = 'restored';
      this.internalSavedAt = record.updatedAt;
      this.setValue(record.value);
      this.announce(this.t('textAreaDraftRestored'));
      this.emit<WarTextAreaDraftRestoreDetail>('text-area-draft-restore', {
        key: this.draftKey || this.resolvedDraftStorageKey(),
        value: record.value,
        savedAt: record.updatedAt,
        conflict: true,
      });
      return true;
    }
    const record = await this.readStoredDraft();
    if (!record) return false;
    this.draftBannerState = 'restored';
    this.internalSavedAt = record.updatedAt;
    this.setValue(record.value);
    this.announce(this.t('textAreaDraftRestored'));
    this.emit<WarTextAreaDraftRestoreDetail>('text-area-draft-restore', {
      key: this.draftKey || this.resolvedDraftStorageKey(),
      value: record.value,
      savedAt: record.updatedAt,
      conflict: false,
    });
    return true;
  }

  /** Clears any stored draft from local/custom storage and dismisses the draft bar. */
  async clearDraft(): Promise<void> {
    const key = this.resolvedDraftStorageKey();
    this.draftBannerState = 'none';
    this.draftConflictRecord = undefined;
    if (this.autosaveTimer !== undefined) {
      clearTimeout(this.autosaveTimer);
      this.autosaveTimer = undefined;
    }
    try {
      if (this.draftStorage) {
        await this.draftStorage.removeItem(key || 'default');
      } else if (key) {
        this.ownerDocument.defaultView?.localStorage?.removeItem(key);
      }
    } catch {
      // Ignore storage errors in private mode.
    }
    if (this.saveState === 'idle') {
      this.internalSaveState = 'idle';
      this.internalSavedAt = undefined;
      this.syncSaveTimeTicker();
    }
    this.announce(this.t('textAreaDraftCleared'));
    this.emit<WarTextAreaDraftClearDetail>('text-area-draft-clear', {
      key: this.draftKey || key,
    });
  }

  /** Adds a comment/annotation on the current selection or provided range. */
  addAnnotation(input: {
    start?: number;
    end?: number;
    body: string;
    author?: string;
    id?: string;
  }): WarTextAreaAnnotation | undefined {
    const body = input.body.trim();
    if (!body) return undefined;
    const activeRange = this.getActiveSelectionRange();
    const rawStart = input.start ?? activeRange.start;
    const rawEnd = input.end ?? activeRange.end;
    const start = clampSelectionIndex(rawStart, this.value.length);
    const end = Math.max(start, clampSelectionIndex(rawEnd, this.value.length));
    const quote = this.value.slice(start, end);
    const annotation: WarTextAreaAnnotation = {
      id: input.id ?? `ann-${this.now()}-${this.annotations.length + 1}`,
      start,
      end,
      quote,
      author: input.author,
      body,
      createdAt: this.now(),
      resolved: false,
      replies: [],
    };
    this.annotations = [...this.annotations, annotation];
    this.activeAnnotationId = annotation.id;
    this.annotationComposerOpen = false;
    this.annotationComposerText = '';
    this.announce(this.t('textAreaAnnotationAdded'));
    this.emit<WarTextAreaAnnotationsChangeDetail>(
      'text-area-annotations-change',
      { annotations: [...this.annotations] },
    );
    return annotation;
  }

  /** Adds a reply to an existing annotation thread. */
  replyToAnnotation(
    id: string,
    body: string,
    author?: string,
  ): WarTextAreaAnnotationReply | undefined {
    const clean = body.trim();
    if (!clean) return undefined;
    const target = this.annotations.find((item) => item.id === id);
    if (!target) return undefined;
    const reply: WarTextAreaAnnotationReply = {
      id: `reply-${this.now()}-${(target.replies?.length ?? 0) + 1}`,
      author,
      body: clean,
      createdAt: this.now(),
    };
    this.annotations = this.annotations.map((item) =>
      item.id === id
        ? { ...item, replies: [...(item.replies ?? []), reply] }
        : item,
    );
    this.annotationReplyText = '';
    this.emit<WarTextAreaAnnotationReplyDetail>('text-area-annotation-reply', {
      annotationId: id,
      reply,
      annotations: [...this.annotations],
    });
    this.emit<WarTextAreaAnnotationsChangeDetail>(
      'text-area-annotations-change',
      { annotations: [...this.annotations] },
    );
    return reply;
  }

  /** Marks an annotation thread resolved or reopened. */
  resolveAnnotation(id: string, resolved = true): boolean {
    const exists = this.annotations.some((item) => item.id === id);
    if (!exists) return false;
    this.annotations = this.annotations.map((item) =>
      item.id === id ? { ...item, resolved } : item,
    );
    this.emit<WarTextAreaAnnotationsChangeDetail>(
      'text-area-annotations-change',
      { annotations: [...this.annotations] },
    );
    return true;
  }

  /** Opens or closes an annotation thread by ID. */
  openAnnotation(id: string | null): void {
    this.activeAnnotationId = id;
    if (id) {
      const found = this.annotations.find((item) => item.id === id);
      if (found) {
        this.emit<WarTextAreaAnnotationSelectDetail>(
          'text-area-annotation-select',
          { annotation: found },
        );
      }
    }
  }

  /** Saves a revision snapshot locally, enforcing `maxVersions`. */
  saveVersion(label?: string, author?: string): WarTextAreaVersion {
    const version: WarTextAreaVersion = {
      id: `ver-${this.now()}-${this.versions.length + 1}`,
      value: this.value,
      ...(label ? { label } : {}),
      ...(author ? { author } : {}),
      timestamp: this.now(),
    };
    const limit = normalizePositiveLimit(this.maxVersions) ?? DEFAULT_MAX_VERSIONS;
    this.versions = trimVersionsToLimit([...this.versions, version], limit);
    this.selectedVersionId = version.id;
    this.emit<WarTextAreaVersionSaveDetail>('text-area-version-save', {
      version,
      versions: [...this.versions],
    });
    return version;
  }

  /** Computes a local diff between two versions or raw text strings. */
  diff(
    fromValueOrVersionId?: string,
    toValueOrVersionId?: string,
  ): WarTextAreaDiffResult {
    const resolveInput = (input: string | undefined, fallback: string): string => {
      if (input === undefined) return fallback;
      const found = this.versions.find((v) => v.id === input);
      return found ? found.value : input;
    };
    const latest = this.versions.at(-1)?.value ?? '';
    const fromText = resolveInput(fromValueOrVersionId, latest);
    const toText = resolveInput(toValueOrVersionId, this.value);
    const result = computeTextDiff(fromText, toText);
    return {
      ...result,
      summary: this.t('textAreaDiffSummary', {
        added: result.addedCount,
        removed: result.removedCount,
      }),
    };
  }

  /** Restores a previously saved revision version by ID. */
  restoreVersion(versionId: string): boolean {
    const target = this.versions.find((v) => v.id === versionId);
    if (!target) return false;
    const previousValue = this.value;
    if (!this.controlled) {
      this.commitEditedValue(
        target.value,
        target.value.length,
        target.value.length,
        'programmatic',
        { groupKind: 'discrete' },
      );
    } else {
      this.setValue(target.value);
    }
    this.announce(this.t('textAreaVersionRestored'));
    this.emit<WarTextAreaVersionRestoreDetail>('text-area-version-restore', {
      version: target,
      previousValue,
    });
    return true;
  }

  /** Opens the revision history and diff panel. */
  openVersions(): void {
    this.versionsOpen = true;
    if (!this.selectedVersionId && this.versions.length > 0) {
      this.selectedVersionId = this.versions.at(-1)!.id;
    }
  }

  /** Closes the revision history and diff panel. */
  closeVersions(): void {
    this.versionsOpen = false;
  }

  /** Applies a remote collaborator edit while keeping the local caret stable. */
  applyRemoteChange(change: WarTextAreaRemoteChange): boolean {
    if (!change || typeof change !== 'object') return false;
    const previous = this.value;
    const ta = this.textareaElement;
    const curStart = ta ? ta.selectionStart : (this.selectionStart ?? previous.length);
    const curEnd = ta ? ta.selectionEnd : (this.selectionEnd ?? curStart);

    const applied = applyRemoteEditToText(previous, curStart, curEnd, change);
    this.pendingInternalValue = applied.value;
    this.value = applied.value;
    this.committedValue = applied.value;
    this.selectionStart = applied.selectionStart;
    this.selectionEnd = applied.selectionEnd;
    this.savedSelection = {
      start: applied.selectionStart,
      end: applied.selectionEnd,
    };
    this.mentionTokens = reconcileMentionTokens(
      this.mentionTokens,
      applied.value,
    );
    this.annotations = reconcileAnnotations(
      this.annotations,
      previous,
      applied.value,
    );

    if (ta) {
      ta.value = applied.value;
      this.applySelectionToElement(applied.selectionStart, applied.selectionEnd);
    }
    this.syncFormValue();
    this.syncHostFlags();
    if (this.resolveEffectiveBoxConfig().autoGrow) this.syncAutoGrow();
    this.emitMentionsIfChanged();

    const now = this.now();
    if (now - this.lastRemoteAnnounceAt > 1200) {
      this.lastRemoteAnnounceAt = now;
      this.announce(
        change.author
          ? this.t('textAreaRemoteEditedBy', { author: change.author })
          : this.t('textAreaRemoteUpdated'),
      );
    }

    this.emit<WarTextAreaRemoteChangeDetail>('text-area-remote-change', {
      change,
      value: applied.value,
      previousValue: previous,
      selectionStart: applied.selectionStart,
      selectionEnd: applied.selectionEnd,
    });
    return true;
  }

  /** Resolves all mentions present in the text into stable IDs and display metadata. */
  resolveMentions(): readonly WarTextAreaResolvedMention[] {
    const activeTriggers = normalizeMentionTriggers(
      this.triggers,
      this.mentions.length > 0,
    );
    return resolveMentionsFromText(
      this.value,
      this.mentionTokens,
      this.mentions,
      activeTriggers,
    );
  }

  /** Returns unique stable IDs of mentions currently present in the text. */
  getMentionIds(): readonly string[] {
    return this.resolveMentions().map((m) => m.id);
  }

  /** Invokes the host-supplied transform/translate hook and opens a preview with undo support. */
  async runTransform(options?: {
    action?: string;
    targetLanguage?: string;
  }): Promise<boolean> {
    if (!this.transform || this.disabled || this.readOnly) return false;
    const reqId = ++this.transformRequestId;
    const range = this.getActiveSelectionRange();
    this.transformLoading = true;
    this.transformError = '';
    this.transformPreview = undefined;

    try {
      const result = await this.transform({
        text: this.value,
        selectionStart: range.start,
        selectionEnd: range.end,
        selectedText: this.value.slice(range.start, range.end),
        action: options?.action,
        targetLanguage: options?.targetLanguage,
      });
      if (reqId !== this.transformRequestId) return false;
      const normalized =
        typeof result === 'string' ? { text: result } : result;
      this.transformLoading = false;
      this.transformPreview = {
        action: options?.action,
        originalText: this.value,
        text: normalized.text,
        summary: normalized.summary,
        language: normalized.language,
      };
      this.emit<WarTextAreaTransformDetail>('text-area-transform', {
        action: options?.action,
        originalText: this.value,
        transformedText: normalized.text,
        applied: false,
      });
      return true;
    } catch (err) {
      if (reqId !== this.transformRequestId) return false;
      const msg =
        err instanceof Error && err.message
          ? err.message
          : this.t('textAreaTransformError');
      this.transformLoading = false;
      this.transformError = msg;
      this.announce(msg);
      this.emit<WarTextAreaTransformDetail>('text-area-transform', {
        action: options?.action,
        originalText: this.value,
        applied: false,
        error: msg,
      });
      return false;
    }
  }

  /** Applies the active transform preview text and supports undo via `undo()`. */
  applyTransformPreview(): boolean {
    if (!this.transformPreview || this.disabled || this.readOnly) return false;
    const preview = this.transformPreview;
    this.transformPreview = undefined;
    this.transformError = '';
    this.canUndoTransform = true;
    this.commitEditedValue(
      preview.text,
      preview.text.length,
      preview.text.length,
      'programmatic',
      { groupKind: 'discrete' },
    );
    this.announce(this.t('textAreaTransformApplied'));
    this.emit<WarTextAreaTransformDetail>('text-area-transform', {
      action: preview.action,
      originalText: preview.originalText,
      transformedText: preview.text,
      applied: true,
    });
    return true;
  }

  /** Discards the active transform preview without altering text. */
  discardTransformPreview(): void {
    this.transformRequestId += 1;
    this.transformLoading = false;
    this.transformPreview = undefined;
    this.transformError = '';
  }

  /** Imports text from a local File with encoding and line-ending options, warning on large files. */
  async importFile(
    file: File,
    options?: {
      encoding?: WarTextAreaFileEncoding;
      lineEnding?: WarTextAreaLineEnding | 'preserve';
      mode?: 'replace' | 'insert';
    },
  ): Promise<{ ok: boolean; text?: string; warning?: string; error?: string }> {
    if (!file || this.disabled || this.readOnly) {
      return { ok: false, error: this.t('textAreaImportError') };
    }
    const encoding = options?.encoding ?? this.selectedEncoding ?? this.defaultEncoding;
    const lineEnding = options?.lineEnding ?? this.selectedLineEnding ?? 'lf';
    const warnLimit =
      normalizePositiveLimit(this.importLargeFileWarnBytes) ??
      DEFAULT_LARGE_IMPORT_WARN_BYTES;

    try {
      let decoded: string;
      if (typeof file.arrayBuffer === 'function') {
        const buffer = await file.arrayBuffer();
        decoded = decodeTextBytes(buffer, encoding);
      } else if (typeof file.text === 'function') {
        decoded = (await file.text()).replace(/^\uFEFF/, '');
      } else {
        decoded = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () =>
            resolve(
              reader.result instanceof ArrayBuffer
                ? decodeTextBytes(reader.result, encoding)
                : typeof reader.result === 'string'
                  ? reader.result.replace(/^\uFEFF/, '')
                  : '',
            );
          reader.onerror = () =>
            reject(reader.error ?? new Error('File read failed'));
          reader.readAsArrayBuffer(file);
        });
      }

      const normalized = normalizeLineEndings(decoded, lineEnding);
      const warning =
        file.size > warnLimit
          ? this.t('textAreaImportLargeWarning', {
              size: formatByteSize(file.size),
            })
          : undefined;

      if (options?.mode === 'insert') {
        const range = this.getActiveSelectionRange();
        const nextVal =
          this.value.slice(0, range.start) +
          normalized +
          this.value.slice(range.end);
        const caret = range.start + normalized.length;
        this.commitEditedValue(nextVal, caret, caret, 'programmatic', {
          groupKind: 'discrete',
          notice: warning,
        });
      } else {
        this.setValue(normalized);
        if (warning) this.transientNotice = warning;
      }

      const announcement =
        warning || this.t('textAreaImportSuccess', { name: file.name });
      this.announce(announcement);
      this.emit<WarTextAreaImportDetail>('text-area-import', {
        fileName: file.name,
        size: file.size,
        encoding,
        lineEnding,
        ...(warning ? { warning } : {}),
      });
      return { ok: true, text: normalized, ...(warning ? { warning } : {}) };
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : this.t('textAreaImportError');
      this.transientNotice = msg;
      this.announce(msg);
      return { ok: false, error: msg };
    }
  }

  /** Exports current text as a local file download with encoding and line-ending options. */
  exportFile(options?: {
    fileName?: string;
    encoding?: WarTextAreaFileEncoding;
    lineEnding?: WarTextAreaLineEnding;
    mimeType?: string;
  }): {
    ok: boolean;
    fileName: string;
    encoding: WarTextAreaFileEncoding;
    lineEnding: WarTextAreaLineEnding;
    size: number;
    content: string;
    error?: string;
  } {
    const encoding =
      options?.encoding ?? this.selectedEncoding ?? this.defaultEncoding;
    const lineEnding =
      options?.lineEnding ?? this.selectedLineEnding ?? this.defaultLineEnding;
    const fileName =
      options?.fileName?.trim() ||
      `${this.name?.trim() || 'notes'}.txt`;
    const content = normalizeLineEndings(this.value, lineEnding);
    const bytes = encodeTextBytes(content, encoding);
    const mimeType = options?.mimeType || `text/plain;charset=${encoding}`;

    try {
      if (
        typeof Blob !== 'undefined' &&
        typeof URL !== 'undefined' &&
        typeof URL.createObjectURL === 'function'
      ) {
        const blob = new Blob([bytes as unknown as BlobPart], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const anchor = this.ownerDocument.createElement('a');
        anchor.href = url;
        anchor.download = fileName;
        anchor.style.display = 'none';
        this.ownerDocument.body.append(anchor);
        anchor.click();
        anchor.remove();
        if (typeof URL.revokeObjectURL === 'function') {
          URL.revokeObjectURL(url);
        }
      }
      this.announce(this.t('textAreaExportSuccess', { name: fileName }));
      this.emit<WarTextAreaExportDetail>('text-area-export', {
        fileName,
        encoding,
        lineEnding,
        size: bytes.byteLength,
      });
      return {
        ok: true,
        fileName,
        encoding,
        lineEnding,
        size: bytes.byteLength,
        content,
      };
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : this.t('textAreaExportError');
      this.announce(msg);
      return {
        ok: false,
        fileName,
        encoding,
        lineEnding,
        size: bytes.byteLength,
        content,
        error: msg,
      };
    }
  }

  /** Returns the current per-field list of recent values. */
  getRecentValues(): readonly string[] {
    if (typeof this.recentValues === 'object' && this.recentValues !== null) {
      return [...this.recentValues];
    }
    if (this.recentValues === true) {
      return [...this.storedRecentValues];
    }
    return [];
  }

  /** Saves a value into the per-field recent values list when enabled and not sensitive. */
  saveRecentValue(value = this.value): void {
    if (this.recentValues !== true || this.sensitive) return;
    if (this.autocomplete === 'off') return;
    const limit =
      normalizePositiveLimit(this.maxRecentValues) ?? DEFAULT_MAX_RECENT_VALUES;
    const next = pushRecentValue(this.storedRecentValues, value, limit);
    this.storedRecentValues = next;
    const key = this.resolvedRecentValuesKey();
    if (!key) return;
    try {
      this.ownerDocument.defaultView?.localStorage?.setItem(
        key,
        JSON.stringify(next),
      );
    } catch {
      // Ignore storage failures in private mode.
    }
  }

  /** Clears per-field recent values from local storage and state. */
  clearRecentValues(): void {
    const key = this.resolvedRecentValuesKey();
    this.storedRecentValues = [];
    this.recentValuesOpen = false;
    try {
      if (key) {
        this.ownerDocument.defaultView?.localStorage?.removeItem(key);
      }
    } catch {
      // Ignore storage errors safely.
    }
    this.announce(this.t('textAreaRecentValuesCleared'));
    this.emit<WarTextAreaRecentClearDetail>('text-area-recent-clear', {
      key: this.name || this.draftKey || 'default',
    });
  }

  /** Opens the per-field recent values menu. */
  openRecentValuesMenu(): void {
    if (this.recentValues === false) return;
    this.recentValuesOpen = true;
  }

  /** Closes the per-field recent values menu. */
  closeRecentValuesMenu(): void {
    this.recentValuesOpen = false;
  }

  /** Returns the documented lifecycle event order for user edits and validation. */
  getEventOrderReference(): readonly string[] {
    return [
      'war-text-area-focus',
      'war-text-area-input',
      'war-text-area-select',
      'war-text-area-change',
      'war-text-area-blur',
      'war-text-area-validate',
      'war-text-area-invalid',
    ];
  }

  /** Emits a chat or email send event and clears the draft when `clearOnSend` is enabled. */
  send(
    trigger: 'enter' | 'shortcut' | 'button' | 'method' = 'method',
  ): boolean {
    if (this.isEffectivelyDisabled || this.readOnly) return false;
    if (this.pattern === 'email' && this.sendGuard) {
      const bodyOnly = extractEmailBodyWithoutSignature(
        this.value,
        this.signature,
      );
      if (!bodyOnly) {
        const msg = this.t('textAreaEmailEmptyGuard');
        this.emailGuardError = msg;
        this.reported = true;
        this.announce(msg);
        this.emit<WarTextAreaSendBlockedDetail>('text-area-send-blocked', {
          reason: 'empty-body',
          message: msg,
        });
        this.focusTextarea(undefined, false);
        return false;
      }
      this.emailGuardError = '';
    }
    const trimmed = this.value.trim();
    if (!trimmed && this.attachments.length === 0) return false;

    const currentAttachments = [...this.attachments];
    const payloadValue =
      this.pattern === 'email' ? this.getEmailBody() : this.value;
    const allowed = this.emit<WarTextAreaSendDetail>(
      'text-area-send',
      {
        value: payloadValue,
        attachments: currentAttachments,
        trigger,
      },
      { cancelable: true },
    );

    if (!allowed) return false;
    this.announce(this.t('textAreaChatSent'));
    if (this.clearOnSend && !this.controlled) {
      this.commitEditedValue('', 0, 0, 'clear', { groupKind: 'discrete' });
      this.committedValue = '';
      if (this.attachments.length > 0) {
        this.clearAttachments();
      }
    }
    return true;
  }

  private focusTextarea(
    options: FocusOptions | undefined,
    announce: boolean,
  ): void {
    const textarea = this.textareaElement;
    if (!textarea || this.disabled) return;
    const wasAlreadyFocused = this.shadowRoot?.activeElement === textarea;
    this.focusVisible = true;
    textarea.focus(options);
    if (announce && !wasAlreadyFocused) {
      this.announce(
        this.t('textAreaFocused', {
          label: this.resolvedAccessibleName(),
        }),
      );
    }
  }

  private applySelectionToElement(
    start: number,
    end: number,
    direction?: 'forward' | 'backward' | 'none',
  ): void {
    const textarea = this.textareaElement;
    if (!textarea) return;
    const length = textarea.value.length;
    const s = clampSelectionIndex(start, length);
    const e = Math.max(s, clampSelectionIndex(end, length));
    try {
      textarea.setSelectionRange(s, e, direction);
    } catch {
      // Some environments disallow setSelectionRange on detached elements.
    }
  }

  private reportSelection(start: number, end: number): void {
    const nextHasSelection = start !== end && this.value.length > 0;
    if (nextHasSelection !== this.hasSelection) {
      this.hasSelection = nextHasSelection;
      this.syncHostFlags();
    }
    if (
      this.lastReportedSelection?.start === start &&
      this.lastReportedSelection?.end === end
    ) {
      return;
    }
    this.lastReportedSelection = { start, end };
    this.selectionStart = start;
    this.selectionEnd = end;
    this.emit<WarTextAreaSelectDetail>('text-area-select', {
      selectionStart: start,
      selectionEnd: end,
      selectedText: this.value.slice(start, end),
    });
  }

  private syncFormFallbackBinding(): void {
    this.unbindExternalForm();
    if (this.internals?.form) return;
    const target = this.form;
    if (!target) return;
    this.boundExternalForm = target;
    target.addEventListener('formdata', this.handleExternalFormData);
    target.addEventListener('reset', this.handleExternalFormReset);
  }

  private unbindExternalForm(): void {
    if (!this.boundExternalForm) return;
    this.boundExternalForm.removeEventListener(
      'formdata',
      this.handleExternalFormData,
    );
    this.boundExternalForm.removeEventListener(
      'reset',
      this.handleExternalFormReset,
    );
    this.boundExternalForm = null;
  }

  private handleExternalFormData = (event: FormDataEvent): void => {
    if (this.isEffectivelyDisabled || !this.name) return;
    const payload = this.buildFormSubmissionValue();
    if (payload === null) return;
    if (payload instanceof FormData) {
      for (const [k, v] of payload.entries()) {
        event.formData.append(k, v);
      }
    } else {
      event.formData.set(this.name, payload);
    }
  };

  private handleExternalFormReset = (): void => {
    this.reset();
  };

  private buildFormSubmissionValue(): string | File | FormData | null {
    if (this.isEffectivelyDisabled) return null;
    const mode = normalizeSubmitAs(this.submitAs);
    switch (mode) {
      case 'trimmed':
        return this.value.trim();
      case 'json':
        return JSON.stringify(this.getStructuredValue());
      case 'lines': {
        if (!this.name) return this.value;
        const fd = new FormData();
        const lines =
          this.value === '' ? [] : this.value.replace(/\r\n?/g, '\n').split('\n');
        for (const line of lines) {
          fd.append(this.name, line);
        }
        return fd;
      }
      case 'file':
        return new File([this.value], `${this.name || 'text'}.txt`, {
          type: 'text/plain',
        });
      case 'text':
      default:
        return this.value;
    }
  }

  private syncFormValue(): void {
    if (!this.internals) return;
    this.internals.setFormValue(this.buildFormSubmissionValue());
  }

  /** Returns the current payload submitted to a parent or associated form. */
  getFormValue(): string | File | FormData | null {
    return this.buildFormSubmissionValue();
  }

  private computeActiveStates(
    snapshot?: ValidationSnapshot,
  ): WarTextAreaStateName[] {
    const validation = snapshot ?? this.computeValidationState();
    const active: WarTextAreaStateName[] = [];
    if (this.hovered && !this.isEffectivelyDisabled) active.push('hovered');
    if (this.hasSelection && this.value.length > 0) active.push('selected');
    if (this.focused) active.push('focused');
    if (this.focusVisible && this.focused) active.push('focus-visible');
    if (this.isEffectivelyDisabled) active.push('disabled');
    if (this.readOnly) active.push('readonly');
    if (this.loading) {
      active.push('loading');
    } else if (
      this.validating ||
      this.transformLoading ||
      this.effectiveSaveState() === 'saving'
    ) {
      active.push('loading');
    }
    if (this.value.length === 0) active.push('empty');
    if (
      validation.visibleErrors.length > 0 ||
      this.invalid ||
      Boolean(this.invalidDataReasonState) ||
      this.boundaryErrorState.hasError
    ) {
      active.push('invalid');
    }
    if (validation.warnings.length > 0) active.push('warning');
    if (validation.visibleErrors.length === 0 && this.success.trim()) {
      active.push('success');
    }
    if (this.dirty) active.push('dirty');
    if (this.pristine) active.push('pristine');
    if (this.touched) active.push('touched');
    if (this.fullscreenOpen) active.push('fullscreen');
    if (this.dragActive) active.push('drag-over');
    return active;
  }

  private syncHostFlags(snapshot?: ValidationSnapshot): void {
    const active = this.computeActiveStates(snapshot);
    const activeSet = new Set<string>(active);
    this.toggleAttribute('data-dirty', this.dirty);
    this.toggleAttribute('data-pristine', this.pristine);
    this.toggleAttribute('data-touched', this.touched);
    this.toggleAttribute('data-boundary-error', this.boundaryErrorState.hasError);
    this.toggleAttribute('data-paused', this.paused);
    const effectiveTier =
      normalizeResizeMode(this.resizeMode) === 'compact'
        ? 'compact'
        : this.containerTierState;
    this.setAttribute('data-layout-tier', effectiveTier);
    this.setAttribute('data-state', active.join(' '));
    const states = this.internals?.states;
    if (!states) return;
    try {
      for (const entry of textAreaStates) {
        if (activeSet.has(entry.name)) states.add(entry.name);
        else states.delete(entry.name);
      }
    } catch {
      // Some environments do not support CustomStateSet mutations.
    }
  }

  private syncFormValidity(snapshot: ValidationSnapshot): void {
    if (!this.internals) return;
    if (this.isEffectivelyDisabled) {
      this.internals.setValidity({});
      return;
    }
    const anchor = this.textareaElement ?? undefined;
    if (snapshot.valid) {
      this.internals.setValidity({});
      return;
    }
    const message =
      snapshot.ruleErrors[0] ?? this.t('textAreaPatternMismatch');
    this.internals.setValidity(
      {
        valueMissing: snapshot.valueMissing,
        tooShort: snapshot.tooShort,
        tooLong: snapshot.tooLong,
        patternMismatch: snapshot.patternMismatch,
        customError: snapshot.customError,
      },
      message,
      anchor,
    );
  }

  private computeValidationState(): ValidationSnapshot {
    const locale = this.activeLocale();
    const mode = normalizeCountMode(this.countMode);
    const charCount = countText(this.value, mode, locale);
    const wordCount = this.showWords ? countWords(this.value, locale) : 0;
    const lineCount =
      this.showLines || this.maxLines !== undefined
        ? countLines(this.value)
        : 0;

    const box = this.resolveEffectiveBoxConfig();
    const softLim = normalizeNonNegativeLimit(this.softLimit);
    const hardLim =
      normalizeNonNegativeLimit(this.hardLimit) ??
      normalizeNonNegativeLimit(box.maxLength);
    const minLen = normalizeNonNegativeLimit(this.minLength);
    const maxLinesLim = normalizePositiveLimit(this.maxLines);
    const maxLineLenLim = normalizePositiveLimit(this.maxLineLength);
    const lineMode = normalizeLineLimitMode(this.lineLimitMode);
    const threshold = normalizeWarnThreshold(this.warnThreshold);

    const ruleErrors: string[] = [];
    const warnings: string[] = [];
    const highlights: {
      start: number;
      end: number;
      kind: WarTextAreaHighlightKind;
    }[] = [];

    let valueMissing = false;
    let tooShort = false;
    let tooLong = false;
    let patternMismatch = false;
    let customError = false;

    const externalError = this.error.trim();
    if (externalError) {
      ruleErrors.push(externalError);
      customError = true;
    }

    if (this.emailGuardError) {
      ruleErrors.push(this.emailGuardError);
      customError = true;
    }

    if (this.required && this.value.trim().length === 0) {
      valueMissing = true;
      ruleErrors.push(this.t('textAreaRequired'));
    } else if (
      minLen !== undefined &&
      minLen > 0 &&
      this.value.length > 0 &&
      (this.value.trim().length === 0 || charCount < minLen)
    ) {
      tooShort = true;
      const effectiveCount =
        this.value.trim().length === 0 ? 0 : charCount;
      ruleErrors.push(
        this.t('textAreaMinLength', { min: minLen, count: effectiveCount }),
      );
    }

    if (hardLim !== undefined && charCount > hardLim) {
      tooLong = true;
      ruleErrors.push(this.t('textAreaLimitReached', { max: hardLim }));
    }

    if (maxLinesLim !== undefined || maxLineLenLim !== undefined) {
      const lineCheck = checkLineLimits(
        this.value,
        maxLinesLim,
        maxLineLenLim,
        mode,
        locale,
      );
      if (lineCheck.exceededLines && maxLinesLim !== undefined) {
        const msg = this.t('textAreaMaxLinesExceeded', {
          max: maxLinesLim,
          count: lineCheck.lineCount,
        });
        if (lineMode === 'flag') {
          customError = true;
          ruleErrors.push(msg);
        }
      }
      if (
        lineCheck.firstOverlongLine !== undefined &&
        maxLineLenLim !== undefined
      ) {
        const msg = this.t('textAreaMaxLineLengthExceeded', {
          line: lineCheck.firstOverlongLine,
          max: maxLineLenLim,
        });
        if (lineMode === 'flag') {
          customError = true;
          ruleErrors.push(msg);
        }
      }
    }

    if (
      this.pattern &&
      !isBuiltinPattern(this.pattern) &&
      this.value.length > 0 &&
      !testPatternAttribute(this.value, this.pattern)
    ) {
      patternMismatch = true;
      ruleErrors.push(
        this.patternMessage.trim() || this.t('textAreaPatternMismatch'),
      );
    }

    if (Array.isArray(this.validators) && this.validators.length > 0) {
      try {
        const evaluated = evaluateValidatorList(
          this.value,
          this.validators,
          this.t('textAreaPatternMismatch'),
        );
        if (evaluated.messages.length > 0) {
          customError = true;
          ruleErrors.push(...evaluated.messages);
        }
        for (const range of evaluated.highlights) {
          highlights.push({ ...range, kind: 'error' });
        }
      } catch (err) {
        this.captureBoundaryError('validators', err);
      }
    }

    const blockTerms = normalizeBlocklist(this.blocklist);
    if (blockTerms.length > 0 && !this.sanitizeBlocklist) {
      const matches = findBlocklistMatches(this.value, blockTerms, locale);
      if (matches.length > 0) {
        customError = true;
        ruleErrors.push(
          this.blocklistMessage.trim() ||
            this.t('textAreaBlocklistFlagged', { count: matches.length }),
        );
        for (const match of matches) {
          highlights.push({
            start: match.start,
            end: match.end,
            kind: 'blocklist',
          });
        }
      }
    }

    if (this.asyncResult && !this.asyncResult.valid) {
      customError = true;
      ruleErrors.push(
        this.asyncResult.message?.trim() || this.t('textAreaPatternMismatch'),
      );
      for (const range of this.asyncResult.highlights ?? []) {
        highlights.push({ ...range, kind: 'error' });
      }
    }

    // Warnings & soft checks (never block validity)
    if (this.warn.trim()) {
      warnings.push(this.warn.trim());
    }

    const overSoftLimit = softLim !== undefined && charCount > softLim;
    if (overSoftLimit && softLim !== undefined) {
      warnings.push(
        this.t('textAreaSoftLimitExceeded', {
          over: charCount - softLim,
          count: charCount,
          max: softLim,
        }),
      );
      const { splitIndex } = sliceTextByUnits(
        this.value,
        softLim,
        mode,
        locale,
      );
      if (splitIndex < this.value.length) {
        highlights.push({
          start: splitIndex,
          end: this.value.length,
          kind: 'overflow',
        });
      }
    }

    if (Array.isArray(this.warnRules) && this.warnRules.length > 0) {
      try {
        const evaluatedWarns = evaluateValidatorList(
          this.value,
          this.warnRules,
          '',
        );
        for (let i = 0; i < evaluatedWarns.messages.length; i += 1) {
          const msg = evaluatedWarns.messages[i]!;
          const sug = evaluatedWarns.suggestions[i];
          warnings.push(sug ? `${msg} ${sug}` : msg);
        }
      } catch (err) {
        this.captureBoundaryError('warnRules', err);
      }
    }

    if (this.transientNotice) {
      warnings.push(this.transientNotice);
    }

    if (this.findOpen && this.findQuery && this.findMatches.length > 0) {
      const capped = this.findMatches.slice(0, 200);
      for (let i = 0; i < capped.length; i += 1) {
        const match = capped[i]!;
        highlights.push({
          start: match.start,
          end: match.end,
          kind: i === this.findCurrentIndex ? 'find-current' : 'find',
        });
      }
    }

    const timing = normalizeValidateOn(this.validateOn);
    const shouldShowRuleErrors =
      timing === 'always' ||
      this.reported ||
      (timing === 'blur' && this.touched) ||
      (timing === 'input' && (this.dirty || this.touched));

    const visibleErrors: string[] = [];
    if (externalError) visibleErrors.push(externalError);
    if (this.asyncResult && !this.asyncResult.valid) {
      const asyncMsg =
        this.asyncResult.message?.trim() || this.t('textAreaPatternMismatch');
      if (!visibleErrors.includes(asyncMsg)) visibleErrors.push(asyncMsg);
    }
    if (shouldShowRuleErrors) {
      for (const err of ruleErrors) {
        if (!visibleErrors.includes(err)) visibleErrors.push(err);
      }
    }

    const activeLimit = softLim ?? hardLim;
    const remainingToLimit =
      activeLimit !== undefined ? activeLimit - charCount : undefined;
    const atHardLimit = hardLim !== undefined && charCount >= hardLim;
    const nearLimit =
      activeLimit !== undefined &&
      activeLimit > 0 &&
      charCount >= Math.ceil(activeLimit * threshold) &&
      charCount <= activeLimit &&
      !overSoftLimit;

    return {
      charCount,
      wordCount,
      lineCount,
      ruleErrors,
      visibleErrors,
      warnings,
      highlights,
      valueMissing,
      tooShort,
      tooLong,
      patternMismatch,
      customError,
      valid: ruleErrors.length === 0,
      nearLimit,
      atHardLimit,
      overSoftLimit,
      remainingToLimit,
      activeLimit,
    };
  }

  private emitValidationIfChanged(snapshot: ValidationSnapshot): void {
    const key = JSON.stringify([
      snapshot.valid,
      snapshot.visibleErrors,
      snapshot.warnings,
      this.dirty,
      this.touched,
      this.validating,
    ]);
    if (key === this.lastValidateKey) return;
    this.lastValidateKey = key;
    this.emit<WarTextAreaValidateDetail>('text-area-validate', {
      valid: snapshot.valid,
      errors: snapshot.visibleErrors,
      warnings: snapshot.warnings,
      dirty: this.dirty,
      touched: this.touched,
      pristine: this.pristine,
      validating: this.validating,
    });
  }

  private announceValidationChanges(snapshot: ValidationSnapshot): void {
    if (!this.isConnected) return;

    const nextLimitState: 'ok' | 'near' | 'at' | 'over' = snapshot.overSoftLimit
      ? 'over'
      : snapshot.atHardLimit
        ? 'at'
        : snapshot.nearLimit
          ? 'near'
          : 'ok';

    if (
      nextLimitState !== this.lastLimitState &&
      snapshot.activeLimit !== undefined
    ) {
      this.lastLimitState = nextLimitState;
      if (nextLimitState === 'over' && this.softLimit !== undefined) {
        this.announce(
          this.t('textAreaSoftLimitExceeded', {
            over: snapshot.charCount - this.softLimit,
            count: snapshot.charCount,
            max: this.softLimit,
          }),
        );
      } else if (nextLimitState === 'at') {
        this.announce(
          this.t('textAreaLimitReached', { max: snapshot.activeLimit }),
        );
      } else if (
        nextLimitState === 'near' &&
        snapshot.remainingToLimit !== undefined
      ) {
        this.announce(
          this.t('textAreaLimitNear', {
            remaining: Math.max(0, snapshot.remainingToLimit),
            max: snapshot.activeLimit,
          }),
        );
      }
    }

    const currentError = snapshot.visibleErrors[0] ?? '';
    if (currentError && currentError !== this.lastAnnouncedError) {
      this.lastAnnouncedError = currentError;
      this.announce(currentError);
    } else if (!currentError) {
      this.lastAnnouncedError = '';
    }

    const currentWarning = snapshot.warnings[0] ?? '';
    if (currentWarning && currentWarning !== this.lastAnnouncedWarning) {
      this.lastAnnouncedWarning = currentWarning;
      if (!currentError) this.announce(currentWarning);
    } else if (!currentWarning) {
      this.lastAnnouncedWarning = '';
    }
  }

  private scheduleAsyncValidation(targetValue: string): void {
    this.cancelAsyncValidation();
    const validator = this.asyncValidator;
    if (!validator) return;

    const reqId = ++this.asyncRequestId;
    const delay =
      typeof this.debounce === 'number' && Number.isFinite(this.debounce)
        ? Math.max(0, this.debounce)
        : DEFAULT_DEBOUNCE_MS;

    this.asyncTimer = setTimeout(() => {
      this.asyncTimer = undefined;
      if (!this.isConnected || reqId !== this.asyncRequestId) return;
      const activeValidator = this.asyncValidator;
      if (!activeValidator) return;

      const controller = new AbortController();
      this.asyncController = controller;
      this.validating = true;
      this.announce(this.t('textAreaValidating'));

      void Promise.resolve(activeValidator(targetValue, controller.signal))
        .then((outcome) => {
          if (
            !this.isConnected ||
            reqId !== this.asyncRequestId ||
            controller.signal.aborted
          ) {
            return;
          }
          if (outcome === true || outcome === null || outcome === undefined) {
            this.asyncResult = { valid: true };
          } else if (outcome === false) {
            this.asyncResult = {
              valid: false,
              message: this.t('textAreaPatternMismatch'),
            };
          } else if (typeof outcome === 'string') {
            this.asyncResult = outcome.trim()
              ? { valid: false, message: outcome }
              : { valid: true };
          } else {
            this.asyncResult = outcome;
          }
          this.validating = false;
        })
        .catch((err: unknown) => {
          if (
            !this.isConnected ||
            reqId !== this.asyncRequestId ||
            controller.signal.aborted
          ) {
            return;
          }
          if (err instanceof DOMException && err.name === 'AbortError') return;
          this.asyncResult = {
            valid: false,
            message: this.t('textAreaValidationFailed'),
          };
          this.validating = false;
        });
    }, delay);
  }

  private cancelAsyncValidation(): void {
    this.asyncRequestId += 1;
    if (this.asyncTimer !== undefined) {
      clearTimeout(this.asyncTimer);
      this.asyncTimer = undefined;
    }
    if (this.asyncController) {
      this.asyncController.abort();
      this.asyncController = undefined;
    }
    this.validating = false;
    this.asyncResult = undefined;
  }

  private syncBackdropScroll(): void {
    const textarea = this.textareaElement;
    if (!textarea) return;
    const backdrop = this.backdropElement;
    if (backdrop) {
      backdrop.scrollTop = textarea.scrollTop;
      backdrop.scrollLeft = textarea.scrollLeft;
    }
    const cursorLayer = this.shadowRoot?.querySelector<HTMLElement>(
      '[part="remote-cursors"]',
    );
    if (cursorLayer) {
      cursorLayer.scrollTop = textarea.scrollTop;
      cursorLayer.scrollLeft = textarea.scrollLeft;
    }
    const gutter = this.gutterElement;
    if (gutter) {
      gutter.scrollTop = textarea.scrollTop;
    }
  }

  private syncScrollCues(): void {
    const textarea = this.textareaElement;
    const wrapper = this.shadowRoot?.querySelector<HTMLElement>(
      '[part="textarea-wrapper"]',
    );
    if (!textarea || !wrapper) return;
    const mode = normalizeScrollbar(this.scrollbar);
    if (mode === 'native' || mode === 'hidden') {
      wrapper.classList.remove('can-scroll-top', 'can-scroll-bottom');
      return;
    }
    this.perfTracker.layoutReadCount += 1;
    const maxScroll = textarea.scrollHeight - textarea.clientHeight;
    const scrollTop = textarea.scrollTop;
    const canTop = scrollTop > 1;
    const canBottom = maxScroll > 1 && scrollTop < maxScroll - 1;
    wrapper.classList.toggle('can-scroll-top', canTop);
    wrapper.classList.toggle('can-scroll-bottom', canBottom);
  }

  private syncGutterHeights(): void {
    if (!this.lineNumbers) return;
    const textarea = this.textareaElement;
    const gutter = this.gutterElement;
    if (!textarea || !gutter) return;
    const rows = Array.from(
      gutter.querySelectorAll<HTMLElement>('.gutter-line'),
    );
    if (rows.length === 0) return;

    const wrapMode = normalizeWrap(this.wrap);
    this.perfTracker.layoutReadCount += 1;
    const taWidth = textarea.clientWidth;
    if (wrapMode === 'off' || taWidth <= 0) {
      for (const row of rows) row.style.blockSize = '';
      return;
    }

    const view = this.ownerDocument.defaultView;
    const computed = view ? view.getComputedStyle(textarea) : undefined;
    const padLeft = computed ? Number.parseFloat(computed.paddingLeft) || 0 : 0;
    const padRight = computed ? Number.parseFloat(computed.paddingRight) || 0 : 0;
    const innerWidth = taWidth - padLeft - padRight;
    if (innerWidth <= 0) {
      for (const row of rows) row.style.blockSize = '';
      return;
    }

    if (!this.gutterMirror) {
      const mirror = this.ownerDocument.createElement('div');
      mirror.setAttribute('aria-hidden', 'true');
      mirror.style.position = 'fixed';
      mirror.style.insetBlockStart = '-9999px';
      mirror.style.insetInlineStart = '-9999px';
      mirror.style.visibility = 'hidden';
      mirror.style.pointerEvents = 'none';
      mirror.style.whiteSpace = 'pre-wrap';
      mirror.style.overflowWrap = 'anywhere';
      mirror.style.wordBreak = 'break-word';
      mirror.style.boxSizing = 'content-box';
      this.shadowRoot?.append(mirror);
      this.gutterMirror = mirror;
    }

    const mirror = this.gutterMirror;
    mirror.style.inlineSize = `${innerWidth}px`;
    mirror.style.fontFamily = computed?.fontFamily || resolveFontFamily(this.fontFamily);
    mirror.style.fontSize = computed?.fontSize || resolveFontSize(this.fontSize || this.size);
    mirror.style.lineHeight = computed?.lineHeight || resolveLineHeight(this.lineHeight);

    const summary = this.getLargeDataSummary();
    const rawLines = summary.summarized
      ? summary.previewText.split(/\r\n|\r|\n/)
      : this.value
        ? this.value.split(/\r\n|\r|\n/)
        : [''];
    const lines = rawLines.slice(0, rows.length);
    mirror.textContent = '';
    const probes: HTMLElement[] = [];
    for (const line of lines) {
      const div = this.ownerDocument.createElement('div');
      div.textContent = line || '\u200b';
      mirror.append(div);
      probes.push(div);
    }

    const measuredHeights: number[] = [];
    for (let i = 0; i < rows.length; i += 1) {
      measuredHeights.push(probes[i]?.getBoundingClientRect().height ?? 0);
    }
    this.perfTracker.layoutReadCount += 1;
    for (let i = 0; i < rows.length; i += 1) {
      const h = measuredHeights[i] ?? 0;
      rows[i]!.style.blockSize = h > 0 ? `${h}px` : '';
    }
  }

  private getSyntaxHighlightData(): {
    active: boolean;
    spans: ReturnType<typeof collectSyntaxHighlightSpans>['spans'];
  } {
    const summary = this.getLargeDataSummary();
    if (summary.summarized && summary.totalChars > DEFAULT_LARGE_DATA_THRESHOLD) {
      return { active: false, spans: [] };
    }
    const targetText = summary.summarized ? summary.previewText : this.value;
    if (
      this.syntaxCache &&
      this.syntaxCache.text === targetText &&
      this.syntaxCache.highlight === this.highlight
    ) {
      return {
        active: this.syntaxCache.active,
        spans: this.syntaxCache.spans,
      };
    }
    try {
      const result = collectSyntaxHighlightSpans(targetText, this.highlight);
      this.syntaxCache = {
        text: targetText,
        highlight: this.highlight,
        active: result.active,
        spans: result.spans,
      };
      return result;
    } catch (err) {
      this.captureBoundaryError('highlight', err);
      return { active: false, spans: [] };
    }
  }

  private syncAutoGrow(): void {
    const textarea = this.textareaElement;
    const box = this.resolveEffectiveBoxConfig();
    if (!textarea || !box.autoGrow) return;

    const visibleRows = resolveVisibleRows(box.rows, this.minRows);
    const maxRows = resolveMaxRows(visibleRows, box.maxRows);

    const view = this.ownerDocument.defaultView;
    const computed = view ? view.getComputedStyle(textarea) : undefined;
    const rawLineHeight = computed?.lineHeight ?? '';
    const rawFontSize = computed?.fontSize ?? '';
    const fontSizePx =
      rawFontSize.endsWith('px') && Number.parseFloat(rawFontSize) > 0
        ? Number.parseFloat(rawFontSize)
        : 16;
    const lineHeightPx =
      rawLineHeight.endsWith('px') && Number.parseFloat(rawLineHeight) > 0
        ? Number.parseFloat(rawLineHeight)
        : Number.parseFloat(rawLineHeight) > 0
          ? Number.parseFloat(rawLineHeight) * fontSizePx
          : fontSizePx * 1.5;
    const padTop = computed
      ? Number.parseFloat(computed.paddingTop) || 0
      : 8;
    const padBottom = computed
      ? Number.parseFloat(computed.paddingBottom) || 0
      : 8;
    const verticalPadding = padTop + padBottom;

    const minHeightPx = Math.ceil(visibleRows * lineHeightPx + verticalPadding);
    const maxHeightPx =
      maxRows !== undefined
        ? Math.ceil(maxRows * lineHeightPx + verticalPadding)
        : undefined;

    const scrollX = view?.scrollX ?? 0;
    const scrollY = view?.scrollY ?? 0;
    const strictCsp = this.isStrictCspActive();

    if (!strictCsp) {
      textarea.style.height = 'auto';
    }
    this.perfTracker.layoutReadCount += 1;
    const contentHeight = Math.max(textarea.scrollHeight, minHeightPx);
    const nextHeight =
      maxHeightPx !== undefined
        ? Math.min(contentHeight, maxHeightPx)
        : contentHeight;
    const nextOverflowY: 'auto' | 'hidden' =
      maxHeightPx !== undefined && contentHeight > maxHeightPx
        ? 'auto'
        : 'hidden';

    this.autoGrowHeightPx = nextHeight;
    this.autoGrowOverflowY = nextOverflowY;

    if (strictCsp) {
      textarea.style.removeProperty('height');
      textarea.style.removeProperty('overflow-y');
      this.syncDynamicStyles();
    } else {
      textarea.style.height = `${nextHeight}px`;
      textarea.style.overflowY = nextOverflowY;
    }

    if (view && (view.scrollX !== scrollX || view.scrollY !== scrollY)) {
      view.scrollTo(scrollX, scrollY);
    }
  }

  private handleCompositionStart = (): void => {
    this.isComposing = true;
  };

  private handleCompositionEnd = (event: CompositionEvent): void => {
    this.isComposing = false;
    const textarea = event.target as HTMLTextAreaElement;
    this.processUserInput(textarea);
  };

  private handleInput = (event: Event): void => {
    const textarea = event.target as HTMLTextAreaElement;
    if (this.isComposing) return;
    this.processUserInput(textarea);
  };

  private handleTextareaScroll = (): void => {
    this.syncBackdropScroll();
    this.syncScrollCues();
  };

  private getActiveSelectionRange(): { start: number; end: number } {
    const textarea = this.textareaElement;
    if (textarea) {
      return {
        start: clampSelectionIndex(textarea.selectionStart, this.value.length),
        end: clampSelectionIndex(textarea.selectionEnd, this.value.length),
      };
    }
    const start = clampSelectionIndex(
      this.selectionStart ?? this.value.length,
      this.value.length,
    );
    const end = clampSelectionIndex(
      this.selectionEnd ?? start,
      this.value.length,
    );
    return { start, end: Math.max(start, end) };
  }

  private trimHistoryToLimit(): void {
    const limit = normalizeHistoryLimit(this.historyLimit);
    if (limit === 0) {
      const current = this.historyEntries[this.historyIndex] ?? {
        value: this.value,
        selectionStart: 0,
        selectionEnd: 0,
        timestamp: this.now(),
        groupKind: 'discrete' as const,
      };
      this.historyEntries = [current];
      this.historyIndex = 0;
      return;
    }
    const maxEntries = limit + 1;
    if (this.historyEntries.length > maxEntries) {
      const drop = this.historyEntries.length - maxEntries;
      this.historyEntries = this.historyEntries.slice(drop);
      this.historyIndex = Math.max(0, this.historyIndex - drop);
    }
  }

  private recordHistoryStep(
    value: string,
    selectionStart: number,
    selectionEnd: number,
    groupKind: 'insert' | 'delete' | 'discrete',
  ): void {
    const limit = normalizeHistoryLimit(this.historyLimit);
    const now = this.now();
    if (limit === 0) {
      this.historyEntries = [
        { value, selectionStart, selectionEnd, timestamp: now, groupKind: 'discrete' },
      ];
      this.historyIndex = 0;
      return;
    }

    if (this.historyIndex < this.historyEntries.length - 1) {
      this.historyEntries = this.historyEntries.slice(0, this.historyIndex + 1);
    }

    const prev = this.historyEntries[this.historyIndex];
    if (prev && prev.value === value) {
      this.historyEntries[this.historyIndex] = {
        ...prev,
        selectionStart,
        selectionEnd,
      };
      return;
    }

    const insertedLen = Math.abs(value.length - (prev?.value.length ?? 0));
    const prevEndedWithSpace =
      prev !== undefined &&
      prev.selectionEnd > 0 &&
      /\s/.test(prev.value.slice(prev.selectionEnd - 1, prev.selectionEnd));
    const coalesce =
      groupKind !== 'discrete' &&
      prev !== undefined &&
      prev.groupKind === groupKind &&
      now - prev.timestamp <= 600 &&
      insertedLen === 1 &&
      (groupKind === 'insert'
        ? !prevEndedWithSpace &&
          !/\s/.test(value.slice(Math.max(0, selectionEnd - 1), selectionEnd)) &&
          selectionEnd === prev.selectionEnd + 1
        : selectionEnd === prev.selectionStart - 1 ||
          selectionEnd === prev.selectionStart);

    if (coalesce) {
      this.historyEntries[this.historyIndex] = {
        value,
        selectionStart,
        selectionEnd,
        timestamp: now,
        groupKind,
      };
    } else {
      this.historyEntries.push({
        value,
        selectionStart,
        selectionEnd,
        timestamp: now,
        groupKind,
      });
      this.historyIndex = this.historyEntries.length - 1;
      this.trimHistoryToLimit();
    }
  }

  private applyProgrammaticHistoryRule(nextValue: string): void {
    const rule = normalizeHistoryProgrammatic(this.historyProgrammatic);
    if (rule === 'reset') {
      this.historyEntries = [
        {
          value: nextValue,
          selectionStart: nextValue.length,
          selectionEnd: nextValue.length,
          timestamp: this.now(),
          groupKind: 'discrete',
        },
      ];
      this.historyIndex = 0;
      return;
    }
    if (rule === 'preserve') {
      if (this.historyEntries.length === 0) {
        this.historyEntries = [
          {
            value: nextValue,
            selectionStart: nextValue.length,
            selectionEnd: nextValue.length,
            timestamp: this.now(),
            groupKind: 'discrete',
          },
        ];
        this.historyIndex = 0;
      } else {
        this.historyEntries[this.historyIndex] = {
          value: nextValue,
          selectionStart: nextValue.length,
          selectionEnd: nextValue.length,
          timestamp: this.now(),
          groupKind: 'discrete',
        };
      }
      return;
    }
    this.recordHistoryStep(
      nextValue,
      nextValue.length,
      nextValue.length,
      'discrete',
    );
  }

  private applyHistoryEntry(
    entry: WarTextAreaHistoryEntry,
    action: 'undo' | 'redo',
  ): void {
    const previous = this.value;
    this.pendingTypographyRevert = undefined;
    this.activePlaceholders = [];
    this.activePlaceholderIndex = -1;
    this.pendingInternalValue = entry.value;
    this.value = entry.value;
    this.transientNotice = '';
    this.mentionTokens = reconcileMentionTokens(this.mentionTokens, entry.value);
    if (this.findOpen && this.findQuery) {
      this.refreshFindMatches(false);
    }

    const textarea = this.textareaElement;
    if (textarea) textarea.value = entry.value;
    const s = clampSelectionIndex(entry.selectionStart, entry.value.length);
    const e = clampSelectionIndex(entry.selectionEnd, entry.value.length);
    this.savedSelection = { start: s, end: e };
    this.applySelectionToElement(s, e);
    this.selectionStart = s;
    this.selectionEnd = e;
    this.syncFormValue();
    this.syncHostFlags();
    if (this.resolveEffectiveBoxConfig().autoGrow) this.syncAutoGrow();
    if (this.asyncValidator) this.scheduleAsyncValidation(entry.value);

    this.emit<WarTextAreaInputDetail>(
      'text-area-input',
      {
        value: entry.value,
        previousValue: previous,
        programmatic: false,
        source: action,
      },
      { cancelable: true },
    );
    this.emit<WarTextAreaHistoryDetail>('text-area-history', {
      action,
      value: entry.value,
      canUndo: this.canUndo,
      canRedo: this.canRedo,
    });
    this.announce(
      this.t(action === 'undo' ? 'textAreaUndone' : 'textAreaRedone'),
    );
  }

  private commitEditedValue(
    rawNext: string,
    rawStart: number,
    rawEnd: number,
    source: WarTextAreaEventSource,
    options: {
      groupKind?: 'insert' | 'delete' | 'discrete';
      notice?: string;
      skipEnforce?: boolean;
    } = {},
  ): { applied: boolean; value: string; caretStart: number; caretEnd: number } {
    const locale = this.activeLocale();
    const mode = normalizeCountMode(this.countMode);
    let proposed = rawNext;
    const previous = this.value;
    let caretStart = rawStart;
    let caretEnd = rawEnd;
    let notice = options.notice ?? '';

    if (!options.skipEnforce) {
      const maxLinesLim = normalizePositiveLimit(this.maxLines);
      const maxLineLenLim = normalizePositiveLimit(this.maxLineLength);
      if (
        normalizeLineLimitMode(this.lineLimitMode) === 'block' &&
        (maxLinesLim !== undefined || maxLineLenLim !== undefined)
      ) {
        const enforced = enforceLineLimitsOnText(
          proposed,
          maxLinesLim,
          maxLineLenLim,
          mode,
          locale,
        );
        if (enforced.linesTruncated && maxLinesLim !== undefined) {
          proposed = enforced.text;
          notice = this.t('textAreaMaxLines', { max: maxLinesLim });
        } else if (enforced.lineLengthTruncated && maxLineLenLim !== undefined) {
          proposed = enforced.text;
          notice = this.t('textAreaMaxLineLength', { max: maxLineLenLim });
        }
      }

      const blockTerms = normalizeBlocklist(this.blocklist);
      if (this.sanitizeBlocklist && blockTerms.length > 0) {
        const matches = findBlocklistMatches(proposed, blockTerms, locale);
        if (matches.length > 0) {
          proposed = sanitizeBlocklistMatches(proposed, matches);
          let removedBeforeStart = 0;
          let removedBeforeEnd = 0;
          for (const m of matches) {
            if (m.end <= caretStart) removedBeforeStart += m.end - m.start;
            else if (m.start < caretStart)
              removedBeforeStart += caretStart - m.start;
            if (m.end <= caretEnd) removedBeforeEnd += m.end - m.start;
            else if (m.start < caretEnd) removedBeforeEnd += caretEnd - m.start;
          }
          caretStart = Math.max(0, caretStart - removedBeforeStart);
          caretEnd = Math.max(caretStart, caretEnd - removedBeforeEnd);
          notice = this.t('textAreaBlocklistRemoved', { count: matches.length });
        }
      }

      const effectiveHardLimit =
        normalizeNonNegativeLimit(this.hardLimit) ??
        normalizeNonNegativeLimit(this.resolveEffectiveBoxConfig().maxLength);
      if (
        effectiveHardLimit !== undefined &&
        countText(proposed, mode, locale) > effectiveHardLimit
      ) {
        proposed = sliceTextByUnits(
          proposed,
          effectiveHardLimit,
          mode,
          locale,
        ).sliced;
        caretStart = clampSelectionIndex(caretStart, proposed.length);
        caretEnd = clampSelectionIndex(caretEnd, proposed.length);
        this.announce(
          this.t('textAreaLimitReached', { max: effectiveHardLimit }),
        );
      }
    }

    caretStart = clampSelectionIndex(caretStart, proposed.length);
    caretEnd = clampSelectionIndex(caretEnd, proposed.length);

    if (this.controlled) {
      const allowed = this.emit<WarTextAreaInputDetail>(
        'text-area-input',
        {
          value: proposed,
          previousValue: previous,
          programmatic: source === 'programmatic',
          source,
        },
        { cancelable: true },
      );
      if (allowed && proposed !== previous) {
        this.emitWarChange({
          value: proposed,
          previousValue: previous,
          programmatic: source === 'programmatic',
          source,
        });
      }

      const textarea = this.textareaElement;
      if (textarea) {
        if (this.value === proposed) {
          if (textarea.value !== proposed) textarea.value = proposed;
          this.savedSelection = { start: caretStart, end: caretEnd };
          this.applySelectionToElement(caretStart, caretEnd);
        } else {
          textarea.value = this.value;
          const cs = clampSelectionIndex(caretStart, this.value.length);
          const ce = clampSelectionIndex(caretEnd, this.value.length);
          this.savedSelection = { start: cs, end: ce };
          this.applySelectionToElement(cs, ce);
        }
      }
      if (this.resolveEffectiveBoxConfig().autoGrow) this.syncAutoGrow();
      return { applied: this.value === proposed, value: this.value, caretStart, caretEnd };
    }

    this.pendingInternalValue = proposed;
    this.value = proposed;
    const allowed = this.emit<WarTextAreaInputDetail>(
      'text-area-input',
      {
        value: proposed,
        previousValue: previous,
        programmatic: source === 'programmatic',
        source,
      },
      { cancelable: true },
    );

    if (!allowed) {
      this.pendingInternalValue = previous;
      this.value = previous;
      const textarea = this.textareaElement;
      if (textarea && textarea.value !== previous) {
        textarea.value = previous;
      }
      const prevStart = clampSelectionIndex(
        this.selectionStart ?? previous.length,
        previous.length,
      );
      const prevEnd = clampSelectionIndex(
        this.selectionEnd ?? prevStart,
        previous.length,
      );
      this.savedSelection = { start: prevStart, end: prevEnd };
      this.applySelectionToElement(prevStart, prevEnd);
      this.syncFormValue();
      this.syncHostFlags();
      return { applied: false, value: previous, caretStart: prevStart, caretEnd: prevEnd };
    }

    this.transientNotice = notice;
    if (this.emailGuardError) {
      const bodyOnly = extractEmailBodyWithoutSignature(
        proposed,
        this.signature,
      );
      if (bodyOnly) this.emailGuardError = '';
    }
    this.syncActiveLanguageTranslation(proposed);
    this.selectionStart = caretStart;
    this.selectionEnd = caretEnd;
    this.recordHistoryStep(
      proposed,
      caretStart,
      caretEnd,
      options.groupKind ?? 'discrete',
    );
    this.mentionTokens = reconcileMentionTokens(this.mentionTokens, proposed);
    this.annotations = reconcileAnnotations(this.annotations, previous, proposed);

    const textarea = this.textareaElement;
    if (textarea && textarea.value !== proposed) {
      textarea.value = proposed;
    }
    this.savedSelection = { start: caretStart, end: caretEnd };
    this.applySelectionToElement(caretStart, caretEnd);
    this.syncFormValue();
    this.syncHostFlags();
    if (this.resolveEffectiveBoxConfig().autoGrow) this.syncAutoGrow();
    if (this.asyncValidator) this.scheduleAsyncValidation(proposed);
    if (this.findOpen && this.findQuery) {
      this.refreshFindMatches(false);
    }
    this.scheduleAutosave();
    this.emitMentionsIfChanged();
    if (proposed !== previous) {
      this.emitWarChange({
        value: proposed,
        previousValue: previous,
        programmatic: source === 'programmatic',
        source,
      });
    }

    return { applied: true, value: proposed, caretStart, caretEnd };
  }

  private updateMentionState(caret: number): void {
    const activeTriggers = normalizeMentionTriggers(
      this.triggers,
      this.mentions.length > 0,
    );
    if (activeTriggers.length === 0) {
      this.activeMention = undefined;
      this.mentionResults = [];
      this.mentionOpen = false;
      return;
    }

    const match = detectMentionTrigger(this.value, caret, activeTriggers);
    if (!match) {
      this.activeMention = undefined;
      this.mentionResults = [];
      this.mentionOpen = false;
      this.lastMentionQueryKey = '';
      return;
    }

    this.activeMention = match;
    const queryKey = `${match.triggerConfig.trigger}:${match.query}`;
    if (queryKey !== this.lastMentionQueryKey) {
      this.lastMentionQueryKey = queryKey;
      this.emit<WarTextAreaMentionQueryDetail>('text-area-mention-query', {
        trigger: match.triggerConfig.trigger,
        query: match.query,
      });
    }
    this.refreshActiveMentionItems();
  }

  private refreshActiveMentionItems(): void {
    const match = this.activeMention;
    if (!match) {
      this.mentionResults = [];
      this.mentionOpen = false;
      return;
    }
    const pool = match.triggerConfig.items ?? this.mentions;
    const filtered = filterMentionItems(
      pool,
      match.query,
      match.triggerConfig.trigger,
    );
    const wasOpen = this.mentionOpen;
    const prevCount = this.mentionResults.length;
    this.mentionResults = filtered;
    this.mentionOpen = filtered.length > 0;
    this.mentionActiveIndex =
      filtered.length > 0
        ? Math.max(0, Math.min(this.mentionActiveIndex, filtered.length - 1))
        : 0;
    if (filtered.length > 0 && (!wasOpen || prevCount !== filtered.length)) {
      this.announce(
        this.t('textAreaSuggestionsAvailable', { count: filtered.length }),
      );
    }
  }

  private selectMentionItem(item: WarTextAreaMentionItem): void {
    const match = this.activeMention;
    if (!match || this.disabled || this.readOnly) return;
    const trigger = match.triggerConfig.trigger;
    const rawToken = item.value ?? item.label;
    const tokenCore = rawToken.startsWith(trigger)
      ? rawToken
      : `${trigger}${rawToken}`;
    const insertedText = `${tokenCore} `;
    const nextValue =
      this.value.slice(0, match.startIndex) +
      insertedText +
      this.value.slice(match.endIndex);
    const caret = match.startIndex + insertedText.length;

    const token: WarTextAreaMentionToken = {
      id: item.id,
      label: item.label,
      trigger,
      text: tokenCore,
      start: match.startIndex,
      end: match.startIndex + tokenCore.length,
      data: item.data,
    };

    this.activeMention = undefined;
    this.mentionResults = [];
    this.mentionOpen = false;
    this.lastMentionQueryKey = '';
    this.mentionTokens = [...this.mentionTokens, token];

    this.commitEditedValue(nextValue, caret, caret, 'mention', {
      groupKind: 'discrete',
    });

    this.emit<WarTextAreaMentionSelectDetail>('text-area-mention-select', {
      trigger,
      item,
      insertedText: tokenCore,
      start: token.start,
      end: token.end,
      data: item.data ?? { id: item.id, label: item.label },
    });
    this.announce(
      this.t('textAreaMentionInserted', { label: item.label }),
    );
    this.focusTextarea(undefined, false);
  }

  private loadEmojiPreferences(): void {
    try {
      const storage = this.ownerDocument.defaultView?.localStorage;
      if (!storage) return;
      const savedRecents = storage.getItem('war-ta-emoji-recents');
      if (savedRecents) {
        const parsed: unknown = JSON.parse(savedRecents);
        if (Array.isArray(parsed)) {
          this.recentEmojis = parsed
            .filter((item): item is string => typeof item === 'string')
            .slice(0, MAX_EMOJI_RECENTS);
        }
      }
      const savedTone = storage.getItem('war-ta-emoji-skin-tone');
      if (savedTone !== null && !this.hasAttribute('emoji-skin-tone')) {
        const num = Number.parseInt(savedTone, 10);
        if (Number.isFinite(num) && num >= 0 && num < EMOJI_SKIN_TONES.length) {
          this.emojiSkinTone = num;
        }
      }
    } catch {
      // Ignore storage access failures in private browsing or restricted contexts.
    }
  }

  private saveEmojiPreferences(): void {
    try {
      const storage = this.ownerDocument.defaultView?.localStorage;
      if (!storage) return;
      storage.setItem(
        'war-ta-emoji-recents',
        JSON.stringify(this.recentEmojis.slice(0, MAX_EMOJI_RECENTS)),
      );
      storage.setItem('war-ta-emoji-skin-tone', String(this.emojiSkinTone));
    } catch {
      // Ignore storage errors safely.
    }
  }

  private recordRecentEmoji(char: string): void {
    this.recentEmojis = [
      char,
      ...this.recentEmojis.filter((item) => item !== char),
    ].slice(0, MAX_EMOJI_RECENTS);
    this.saveEmojiPreferences();
  }

  private insertEmojiCharacter(
    char: string,
    name: string,
    shortcode: string,
  ): void {
    if (this.disabled || this.readOnly) return;
    const range = this.getActiveSelectionRange();
    const nextValue =
      this.value.slice(0, range.start) + char + this.value.slice(range.end);
    const caret = range.start + char.length;
    this.recordRecentEmoji(char);
    this.emojiPickerOpen = false;
    this.commitEditedValue(nextValue, caret, caret, 'emoji', {
      groupKind: 'discrete',
    });
    this.emit<WarTextAreaEmojiSelectDetail>('text-area-emoji-select', {
      emoji: char,
      name,
      shortcode,
    });
    this.announce(this.t('textAreaEmojiInserted', { name }));
    this.focusTextarea(undefined, false);
  }

  private insertExpandedSnippet(
    snippet: WarTextAreaSnippet,
    replaceStart: number,
    replaceEnd: number,
  ): void {
    const expanded = expandSnippetBody(snippet.body, replaceStart);
    const nextValue =
      this.value.slice(0, replaceStart) +
      expanded.text +
      this.value.slice(replaceEnd);

    this.snippetsMenuOpen = false;
    this.activePlaceholders = expanded.placeholders;
    this.activePlaceholderIndex = expanded.placeholders.length > 0 ? 0 : -1;

    const firstPh = expanded.placeholders[0];
    const selStart = firstPh ? firstPh.start : replaceStart + expanded.text.length;
    const selEnd = firstPh ? firstPh.end : selStart;

    this.commitEditedValue(nextValue, selStart, selEnd, 'snippet', {
      groupKind: 'discrete',
    });
    this.emit<WarTextAreaSnippetInsertDetail>('text-area-snippet-insert', {
      snippet,
      placeholderCount: expanded.placeholders.length,
    });
    this.announce(
      this.t('textAreaSnippetInserted', { label: snippet.label }),
    );
    this.focusTextarea(undefined, false);
  }

  private navigatePlaceholder(direction: 1 | -1): boolean {
    if (this.activePlaceholders.length === 0) return false;
    const nextIdx = this.activePlaceholderIndex + direction;
    if (nextIdx >= this.activePlaceholders.length) {
      const last = this.activePlaceholders.at(-1);
      const endPos = clampSelectionIndex(
        last ? last.end : this.value.length,
        this.value.length,
      );
      this.activePlaceholders = [];
      this.activePlaceholderIndex = -1;
      this.setSelectionRange(endPos, endPos);
      return true;
    }
    if (nextIdx < 0) {
      this.activePlaceholderIndex = 0;
    } else {
      this.activePlaceholderIndex = nextIdx;
    }
    const ph = this.activePlaceholders[this.activePlaceholderIndex];
    if (!ph) return false;
    this.setSelectionRange(ph.start, ph.end);
    return true;
  }

  private refreshFindMatches(announce: boolean): WarTextAreaFindResult {
    this.findMatches = this.findQuery
      ? findTextMatches(this.value, this.findQuery, {
          caseSensitive: this.findCaseSensitive,
          wholeWord: this.findWholeWord,
          regex: this.findRegex,
        })
      : [];
    if (this.findMatches.length === 0) {
      this.findCurrentIndex = -1;
    } else if (
      this.findCurrentIndex < 0 ||
      this.findCurrentIndex >= this.findMatches.length
    ) {
      this.findCurrentIndex = 0;
    }
    return this.reportCurrentFindResult(announce);
  }

  private reportCurrentFindResult(announce: boolean): WarTextAreaFindResult {
    const result: WarTextAreaFindResult = {
      query: this.findQuery,
      count: this.findMatches.length,
      currentIndex: this.findCurrentIndex,
      matches: this.findMatches,
    };
    this.emit<WarTextAreaFindDetail>('text-area-find', {
      query: this.findQuery,
      count: result.count,
      currentIndex: result.currentIndex,
    });
    if (announce && this.findQuery) {
      this.announce(
        result.count > 0
          ? this.t('textAreaFindCount', {
              current: result.currentIndex + 1,
              total: result.count,
            })
          : this.t('textAreaFindNoMatches'),
      );
    }
    return result;
  }

  private getSpeechRecognitionCtor():
    | (new () => {
        lang: string;
        interimResults: boolean;
        continuous: boolean;
        onstart: (() => void) | null;
        onresult:
          | ((event: {
              results?: ArrayLike<ArrayLike<{ transcript?: string }>>;
            }) => void)
          | null;
        onerror: ((event: { error?: string }) => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
        abort: () => void;
      })
    | undefined {
    const view = (this.ownerDocument.defaultView ?? globalThis) as unknown as {
      SpeechRecognition?: unknown;
      webkitSpeechRecognition?: unknown;
    };
    const ctor = view.SpeechRecognition ?? view.webkitSpeechRecognition;
    return typeof ctor === 'function'
      ? (ctor as ReturnType<WarTextArea['getSpeechRecognitionCtor']>)
      : undefined;
  }

  private getSpeechSynthesis():
    | { speak: (u: unknown) => void; cancel: () => void }
    | undefined {
    const view = (this.ownerDocument.defaultView ?? globalThis) as unknown as {
      speechSynthesis?: { speak?: (u: unknown) => void; cancel?: () => void };
    };
    if (
      view.speechSynthesis &&
      typeof view.speechSynthesis.speak === 'function' &&
      typeof view.speechSynthesis.cancel === 'function'
    ) {
      return view.speechSynthesis as {
        speak: (u: unknown) => void;
        cancel: () => void;
      };
    }
    return undefined;
  }

  private getSpeechSynthesisUtteranceCtor():
    | (new (text: string) => {
        lang: string;
        onstart: (() => void) | null;
        onend: (() => void) | null;
        onerror: (() => void) | null;
      })
    | undefined {
    const view = (this.ownerDocument.defaultView ?? globalThis) as unknown as {
      SpeechSynthesisUtterance?: unknown;
    };
    return typeof view.SpeechSynthesisUtterance === 'function'
      ? (view.SpeechSynthesisUtterance as ReturnType<
          WarTextArea['getSpeechSynthesisUtteranceCtor']
        >)
      : undefined;
  }

  private processUserInput(textarea: HTMLTextAreaElement): void {
    const locale = this.activeLocale();
    let proposed = textarea.value;
    const previous = this.value;
    let caretStart = textarea.selectionStart;
    let caretEnd = textarea.selectionEnd;
    let source: WarTextAreaEventSource = 'user';
    let groupKind: 'insert' | 'delete' | 'discrete' =
      proposed.length < previous.length ? 'delete' : 'insert';

    this.pendingTypographyRevert = undefined;

    // Smart quotes and typographic replacements
    if (this.typography && caretStart === caretEnd) {
      const typoLocale = this.typographyLocale || locale;
      const typo = applySmartTypography(
        previous,
        proposed,
        caretStart,
        typoLocale,
      );
      if (typo) {
        proposed = typo.text;
        caretStart = typo.caret;
        caretEnd = typo.caret;
        this.pendingTypographyRevert = typo;
        source = 'typography';
        groupKind = 'discrete';
      }
    }

    // Emoji shortcode replacement (:name:)
    if (this.emojiPicker && caretStart === caretEnd) {
      const replaced = replaceShortcodeAtCaret(
        proposed,
        caretStart,
        this.emojiSkinTone,
      );
      if (replaced) {
        proposed = replaced.text;
        caretStart = replaced.caret;
        caretEnd = replaced.caret;
        this.recordRecentEmoji(replaced.inserted);
        source = 'emoji';
        groupKind = 'discrete';
        this.emit<WarTextAreaEmojiSelectDetail>('text-area-emoji-select', {
          emoji: replaced.inserted,
          name: replaced.entry.name,
          shortcode: replaced.entry.shortcodes[0] ?? '',
        });
      }
    }

    // Adjust active snippet placeholders if user edits inside current placeholder
    if (this.activePlaceholders.length > 0 && this.activePlaceholderIndex >= 0) {
      const delta = proposed.length - previous.length;
      const currentPh = this.activePlaceholders[this.activePlaceholderIndex];
      if (
        currentPh &&
        caretStart >= currentPh.start &&
        caretStart <= currentPh.end + Math.max(0, delta)
      ) {
        this.activePlaceholders = this.activePlaceholders.map((ph, idx) => {
          if (idx === this.activePlaceholderIndex) {
            return { ...ph, end: Math.max(ph.start, ph.end + delta) };
          }
          if (idx > this.activePlaceholderIndex) {
            return { ...ph, start: ph.start + delta, end: ph.end + delta };
          }
          return ph;
        });
      } else {
        this.activePlaceholders = [];
        this.activePlaceholderIndex = -1;
      }
    }

    const result = this.commitEditedValue(proposed, caretStart, caretEnd, source, {
      groupKind,
    });
    this.updateMentionState(result.caretEnd);
  }

  private handleTextareaKeyDown = (event: KeyboardEvent): void => {
    if (this.isComposing || event.isComposing || event.keyCode === 229) {
      this.emit<WarTextAreaKeydownDetail>('text-area-keydown', {
        key: event.key,
        code: event.code,
        action: null,
        ctrlKey: event.ctrlKey,
        altKey: event.altKey,
        shiftKey: event.shiftKey,
        metaKey: event.metaKey,
        repeat: event.repeat,
        isComposing: true,
        prevented: false,
      });
      return;
    }
    const textarea = event.target as HTMLTextAreaElement;
    const mod = event.ctrlKey || event.metaKey;
    const emitKey = (action: string | null, prevented: boolean): void => {
      this.emit<WarTextAreaKeydownDetail>('text-area-keydown', {
        key: event.key,
        code: event.code,
        action,
        ctrlKey: event.ctrlKey,
        altKey: event.altKey,
        shiftKey: event.shiftKey,
        metaKey: event.metaKey,
        repeat: event.repeat,
        isComposing: false,
        prevented,
      });
    };

    // 0. Tooltip keyboard toggle & dismiss (F1 / Alt+H / Escape)
    if (
      this.hasTooltipContent() &&
      !event.repeat &&
      (event.key === 'F1' || (event.altKey && event.key.toLowerCase() === 'h'))
    ) {
      event.preventDefault();
      if (this.tooltipOpen) this.hideTooltip(true);
      else this.showTooltip();
      emitKey('tooltip', true);
      return;
    }
    if (event.key === 'Escape' && this.tooltipOpen) {
      event.preventDefault();
      this.hideTooltip(true);
      emitKey('dismiss', true);
      return;
    }

    // 1. Undo / Redo keyboard shortcuts
    if (mod && !event.altKey && event.key.toLowerCase() === 'z') {
      event.preventDefault();
      if (event.shiftKey) this.redo();
      else this.undo();
      emitKey(event.shiftKey ? 'redo' : 'undo', true);
      return;
    }
    if (event.ctrlKey && !event.metaKey && !event.altKey && event.key.toLowerCase() === 'y') {
      event.preventDefault();
      this.redo();
      emitKey('redo', true);
      return;
    }

    // 2. Find shortcut when findEnabled
    if (this.findEnabled && mod && !event.altKey && event.key.toLowerCase() === 'f') {
      event.preventDefault();
      if (!event.repeat) this.openFind(true);
      emitKey('find', true);
      return;
    }
    if (this.findEnabled && mod && !event.altKey && event.key.toLowerCase() === 'h') {
      event.preventDefault();
      if (!event.repeat) this.openFind(true);
      emitKey('find', true);
      return;
    }

    // 3. Mentions listbox keyboard navigation
    if (this.mentionOpen && this.mentionResults.length > 0) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        this.mentionActiveIndex =
          (this.mentionActiveIndex + 1) % this.mentionResults.length;
        return;
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        this.mentionActiveIndex =
          (this.mentionActiveIndex - 1 + this.mentionResults.length) %
          this.mentionResults.length;
        return;
      }
      if (event.key === 'Enter' || event.key === 'Tab') {
        event.preventDefault();
        const selected = this.mentionResults[this.mentionActiveIndex];
        if (selected) this.selectMentionItem(selected);
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        this.mentionOpen = false;
        this.mentionResults = [];
        this.activeMention = undefined;
        return;
      }
    }

    if (this.disabled || this.readOnly) return;

    // 4. First-keypress Backspace revert for smart typography
    if (
      event.key === 'Backspace' &&
      !mod &&
      !event.altKey &&
      this.pendingTypographyRevert
    ) {
      const rev = this.pendingTypographyRevert;
      const expectedEnd = rev.start + rev.replaced.length;
      if (
        textarea.selectionStart === expectedEnd &&
        textarea.selectionEnd === expectedEnd &&
        this.value.slice(rev.start, expectedEnd) === rev.replaced
      ) {
        event.preventDefault();
        this.pendingTypographyRevert = undefined;
        const nextText =
          this.value.slice(0, rev.start) +
          rev.original +
          this.value.slice(expectedEnd);
        const caret = rev.start + rev.original.length;
        this.commitEditedValue(nextText, caret, caret, 'typography', {
          groupKind: 'discrete',
        });
        return;
      }
      this.pendingTypographyRevert = undefined;
    }

    // 5. Snippet placeholder navigation and inline shortcut expansion
    if (this.activePlaceholders.length > 0) {
      if (event.key === 'Tab') {
        event.preventDefault();
        this.navigatePlaceholder(event.shiftKey ? -1 : 1);
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        this.activePlaceholders = [];
        this.activePlaceholderIndex = -1;
        return;
      }
    }

    if (this.snippets.length > 0) {
      // Key-combo shortcut on snippet (e.g. Alt+1, Ctrl+Shift+1)
      const comboMatch = this.snippets.find((sn) => {
        const sc = sn.shortcut?.trim();
        if (!sc || !/^(?:ctrl|alt|meta|shift)\+/i.test(sc)) return false;
        const parts = sc.toLowerCase().split('+');
        const keyPart = parts.at(-1);
        if (!keyPart || event.key.toLowerCase() !== keyPart) return false;
        return (
          parts.includes('ctrl') === event.ctrlKey &&
          parts.includes('alt') === event.altKey &&
          parts.includes('meta') === event.metaKey &&
          parts.includes('shift') === event.shiftKey
        );
      });
      if (comboMatch) {
        event.preventDefault();
        this.insertExpandedSnippet(
          comboMatch,
          textarea.selectionStart,
          textarea.selectionEnd,
        );
        return;
      }

      // Inline shortcut expansion (e.g. /reply + Tab or Space)
      if (
        !mod &&
        !event.altKey &&
        (event.key === 'Tab' || event.key === ' ') &&
        textarea.selectionStart === textarea.selectionEnd
      ) {
        const inlineMatch = matchSnippetShortcut(
          this.value,
          textarea.selectionStart,
          this.snippets,
        );
        if (inlineMatch) {
          event.preventDefault();
          this.insertExpandedSnippet(
            inlineMatch.snippet,
            inlineMatch.start,
            inlineMatch.end,
          );
          return;
        }
      }
    }

    // 5a. Inline edit Escape / Mod+Enter
    if (this.pattern === 'inline' && this.editing) {
      if (event.key === 'Escape') {
        event.preventDefault();
        this.cancelInlineEdit();
        return;
      }
      if (mod && event.key === 'Enter') {
        event.preventDefault();
        this.saveInlineEdit();
        return;
      }
    }

    // 5b. Chat / sendOnEnter submission
    const box = this.resolveEffectiveBoxConfig();
    if (matchesSendKey(event, box.sendMode)) {
      event.preventDefault();
      this.send(box.sendMode === 'enter' ? 'enter' : 'shortcut');
      return;
    }

    // 6. Tab behavior (`focus` vs `indent`) with Escape to leave
    if (normalizeTabBehavior(box.tabBehavior) === 'indent') {
      if (event.key === 'Escape' && !this.tabEscaped) {
        event.preventDefault();
        this.tabEscaped = true;
        this.announce(this.t('textAreaTabEscapedHint'));
        return;
      }
      if (event.key === 'Tab' && !this.tabEscaped) {
        event.preventDefault();
        const indented = indentSelectedLines(
          this.value,
          textarea.selectionStart,
          textarea.selectionEnd,
          '\t',
          event.shiftKey,
        );
        this.commitEditedValue(
          indented.text,
          indented.selectionStart,
          indented.selectionEnd,
          'shortcut',
          { groupKind: 'discrete' },
        );
        return;
      }
    }

    // 7. Quick formatting shortcuts (optional)
    if (this.shortcuts && mod && !event.altKey) {
      const lower = event.key.toLowerCase();
      let wrapped:
        | { text: string; selectionStart: number; selectionEnd: number }
        | undefined;
      if (lower === 'b' && !event.shiftKey) {
        wrapped = applyWrapShortcut(
          this.value,
          textarea.selectionStart,
          textarea.selectionEnd,
          '**',
          '**',
        );
      } else if (lower === 'i' && !event.shiftKey) {
        wrapped = applyWrapShortcut(
          this.value,
          textarea.selectionStart,
          textarea.selectionEnd,
          '*',
          '*',
        );
      } else if ((lower === 'e' || event.key === '`') && !event.shiftKey) {
        wrapped = applyWrapShortcut(
          this.value,
          textarea.selectionStart,
          textarea.selectionEnd,
          '`',
          '`',
        );
      } else if (lower === 's' && event.shiftKey) {
        wrapped = applyWrapShortcut(
          this.value,
          textarea.selectionStart,
          textarea.selectionEnd,
          '~~',
          '~~',
        );
      } else if (lower === 'k' && !event.shiftKey) {
        const s = textarea.selectionStart;
        const e = textarea.selectionEnd;
        const selected = this.value.slice(s, e) || 'link';
        const nextText = `${this.value.slice(0, s)}[${selected}](url)${this.value.slice(e)}`;
        const urlStart = s + selected.length + 3;
        wrapped = {
          text: nextText,
          selectionStart: urlStart,
          selectionEnd: urlStart + 3,
        };
      } else if (event.key === ']' || event.key === '[') {
        wrapped = indentSelectedLines(
          this.value,
          textarea.selectionStart,
          textarea.selectionEnd,
          '  ',
          event.key === '[',
        );
      }
      if (wrapped) {
        event.preventDefault();
        this.commitEditedValue(
          wrapped.text,
          wrapped.selectionStart,
          wrapped.selectionEnd,
          'shortcut',
          { groupKind: 'discrete' },
        );
        return;
      }
    }

    // 8. List continuation on Enter
    if (
      (this.continueLists || this.shortcuts) &&
      event.key === 'Enter' &&
      !mod &&
      !event.altKey &&
      !event.shiftKey
    ) {
      const continued = continueListOnEnter(
        this.value,
        textarea.selectionStart,
        textarea.selectionEnd,
      );
      if (continued) {
        event.preventDefault();
        this.commitEditedValue(
          continued.text,
          continued.caret,
          continued.caret,
          'shortcut',
          { groupKind: 'discrete' },
        );
        emitKey('list-continue', true);
        return;
      }
    }

    if (event.key === 'Tab') {
      emitKey('focus-next', false);
    } else if (mod && event.key.toLowerCase() === 'a') {
      emitKey('select', false);
    } else if (event.shiftKey && event.key.startsWith('Arrow')) {
      emitKey('select', false);
    } else if (event.key.length === 1 || event.key === 'Enter' || event.key === 'Backspace' || event.key === 'Delete') {
      emitKey('type', false);
    } else {
      emitKey(null, false);
    }
  };

  private handlePaste = (event: ClipboardEvent): void => {
    if (this.disabled || this.readOnly) {
      event.preventDefault();
      return;
    }

    if (this.pasteImages && event.clipboardData) {
      const imageFiles = this.collectClipboardImages(event.clipboardData);
      if (imageFiles.length > 0) {
        event.preventDefault();
        void this.processPastedImages(imageFiles);
        return;
      }
    }

    if (!this.pasteRules) return;
    const raw = event.clipboardData?.getData('text/plain');
    if (typeof raw !== 'string' || raw.length === 0) return;

    event.preventDefault();
    const cleaned = cleanPastedText(raw, this.pasteRules);
    const range = this.getActiveSelectionRange();
    const nextText =
      this.value.slice(0, range.start) +
      cleaned.text +
      this.value.slice(range.end);
    const caret = range.start + cleaned.text.length;

    const notice = cleaned.changed
      ? cleaned.truncated
        ? this.t('textAreaPasteTruncated')
        : this.pasteRules.notice || this.t('textAreaPasteCleaned')
      : '';

    this.commitEditedValue(nextText, caret, caret, 'paste', {
      groupKind: 'discrete',
      notice,
    });
    if (notice) {
      this.announce(notice);
    }
    this.emit<WarTextAreaPasteDetail>('text-area-paste', {
      rawLength: raw.length,
      cleanedLength: cleaned.text.length,
      changed: cleaned.changed,
      truncated: cleaned.truncated,
    });
  };

  private isDropEnabled(): boolean {
    return (
      !this.disabled &&
      !this.readOnly &&
      (this.dropText ||
        this.attachable ||
        this.pattern === 'chat' ||
        Boolean(this.acceptFiles.trim()))
    );
  }

  private handleDragEnter = (event: DragEvent): void => {
    if (!this.isDropEnabled()) return;
    event.preventDefault();
    this.dragActive = true;
  };

  private handleDragOver = (event: DragEvent): void => {
    if (!this.isDropEnabled()) return;
    event.preventDefault();
    if (!this.dragActive) this.dragActive = true;
  };

  private handleDragLeave = (event: DragEvent): void => {
    if (!this.dragActive) return;
    const current = event.currentTarget as HTMLElement | null;
    const related = event.relatedTarget as Node | null;
    if (current && related && current.contains(related)) return;
    this.dragActive = false;
  };

  private handleDrop = (event: DragEvent): void => {
    if (!this.isDropEnabled()) return;
    event.preventDefault();
    this.dragActive = false;

    const dt = event.dataTransfer;
    if (!dt) return;

    if (dt.files && dt.files.length > 0) {
      if (this.attachable || this.pattern === 'chat') {
        this.addAttachments(dt.files);
      } else {
        void this.processDroppedFile(dt.files[0]!);
      }
      return;
    }

    if (this.dropText) {
      const droppedText = dt.getData('text/plain');
      if (droppedText) {
        this.insertDroppedContent(droppedText, 'text');
      }
    }
  };

  private handleFileInputChange = (event: Event): void => {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (file) {
      void this.processDroppedFile(file);
    }
  };

  private async processDroppedFile(file: File): Promise<void> {
    if (!this.acceptFiles.trim() || !isAcceptedDropFile(file, this.acceptFiles)) {
      const msg = this.t('textAreaDropUnsupportedType');
      this.transientNotice = msg;
      this.announce(msg);
      return;
    }
    const maxBytes =
      normalizeNonNegativeLimit(this.maxDropFileSize) ?? DEFAULT_DROP_MAX_BYTES;
    if (file.size > maxBytes) {
      const msg = this.t('textAreaDropTooLarge', {
        max: formatByteSize(maxBytes),
      });
      this.transientNotice = msg;
      this.announce(msg);
      return;
    }

    try {
      const rawText =
        typeof file.text === 'function'
          ? await file.text()
          : await new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () =>
                resolve(typeof reader.result === 'string' ? reader.result : '');
              reader.onerror = () =>
                reject(reader.error ?? new Error('File read failed'));
              reader.readAsText(file);
            });
      const clean = rawText.replace(/^\uFEFF/, '');
      this.insertDroppedContent(clean, 'file', file.name, file.size);
    } catch {
      const msg = this.t('textAreaDropReadFailed');
      this.transientNotice = msg;
      this.announce(msg);
    }
  }

  private insertDroppedContent(
    rawText: string,
    kind: 'text' | 'file',
    fileName?: string,
    size?: number,
  ): void {
    const cleaned = this.pasteRules
      ? cleanPastedText(rawText, this.pasteRules).text
      : rawText;
    const range = this.getActiveSelectionRange();
    const nextValue =
      this.value.slice(0, range.start) + cleaned + this.value.slice(range.end);
    const caret = range.start + cleaned.length;

    this.commitEditedValue(nextValue, caret, caret, 'drop', {
      groupKind: 'discrete',
    });
    this.emit<WarTextAreaDropDetail>('text-area-drop', {
      kind,
      text: cleaned,
      fileName,
      size,
    });
    this.announce(this.t('textAreaDropInserted'));
  }

  private handleChange = (): void => {
    const previous = this.committedValue;
    if (this.value === previous) return;
    this.committedValue = this.value;
    const detail: WarTextAreaChangeDetail = {
      value: this.value,
      previousValue: previous,
      programmatic: false,
      source: 'user',
    };
    this.emit<WarTextAreaChangeDetail>('text-area-change', detail);
    if (this.lastWarChangeValue !== this.value) {
      this.emitWarChange(detail);
    }
  };

  private handleFocus = (event?: FocusEvent): void => {
    const related = event?.relatedTarget;
    if (related instanceof HTMLElement && related !== this) {
      this.previouslyFocusedElement = related;
    } else {
      const active = this.ownerDocument.activeElement;
      if (active instanceof HTMLElement && active !== this) {
        this.previouslyFocusedElement = active;
      }
    }
    if (this.lazyParts && !this.partsActivated) {
      this.partsActivated = true;
    }
    this.focused = true;
    this.syncHostFlags();
    if (this.lastInputMethodKeyboard) {
      this.focusVisible = true;
    }
    if (this.showOnFocus && this.hasTooltipContent() && !this.tooltipDismissed) {
      this.showTooltip();
    }
    if (this.selectOnFocus && this.value.length > 0) {
      this.select();
    }
    this.emit<WarTextAreaFocusDetail>('text-area-focus', {
      value: this.value,
    });
  };

  private handleBlur = (event: FocusEvent): void => {
    this.focused = false;
    this.focusVisible = false;
    this.touched = true;
    this.tabEscaped = false;
    this.tooltipDismissed = false;
    if (!this.tooltipHovered) {
      this.hideTooltip(false);
    }
    this.pendingTypographyRevert = undefined;
    this.mentionOpen = false;
    this.saveRecentValue(this.value);
    this.syncHostFlags();
    this.emit<WarTextAreaFocusDetail>('text-area-blur', {
      value: this.value,
    });
    if (this.pendingExternalValue !== undefined) {
      this.flushExternalUpdate();
    }
    if (this.pattern === 'inline' && this.editing) {
      const related = event.relatedTarget as Node | null;
      if (!related || !this.shadowRoot?.contains(related)) {
        if (this.checkValidity()) {
          this.saveInlineEdit(false);
        } else {
          this.reported = true;
        }
      }
    }
  };

  private handleSelectionActivity = (): void => {
    const textarea = this.textareaElement;
    if (!textarea) return;
    this.reportSelection(textarea.selectionStart, textarea.selectionEnd);
  };

  private applyManualDimensions(
    width: number | undefined,
    height: number | undefined,
  ): void {
    const minW = parseCssPixels(this.minWidth);
    const maxW = parseCssPixels(this.maxWidth);
    const minH = parseCssPixels(this.minHeight);
    const maxH = parseCssPixels(this.maxHeight);

    const nextWidth =
      width !== undefined
        ? clampDimension(width, minW ?? 80, maxW)
        : this.manualWidth;
    const nextHeight =
      height !== undefined
        ? clampDimension(height, minH ?? 48, maxH)
        : this.manualHeight;

    this.manualWidth = nextWidth;
    this.manualHeight = nextHeight;

    const textarea = this.textareaElement;
    const rect = textarea?.getBoundingClientRect();
    this.emit<WarTextAreaResizeDetail>('text-area-resize', {
      width: Math.round(nextWidth ?? rect?.width ?? 0),
      height: Math.round(nextHeight ?? rect?.height ?? 0),
    });
  }

  private handleResizePointerDown = (event: PointerEvent): void => {
    if (
      this.pointerDisabled ||
      this.disabled ||
      normalizeResize(this.resize) === 'none'
    ) {
      return;
    }
    const textarea = this.textareaElement;
    if (!textarea) return;
    const handle = event.currentTarget as HTMLElement;
    const rect = textarea.getBoundingClientRect();
    this.activePointerDrag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startWidth: this.manualWidth ?? (rect.width || 240),
      startHeight: this.manualHeight ?? (rect.height || 80),
    };
    if (typeof handle.setPointerCapture === 'function') {
      try {
        handle.setPointerCapture(event.pointerId);
      } catch {
        // Synthetic PointerEvents in unit tests may not have an active pointer.
      }
    }
    event.preventDefault();
  };

  private handleResizePointerMove = (event: PointerEvent): void => {
    const drag = this.activePointerDrag;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const mode = normalizeResize(this.resize);
    const rtlFactor = this.resolvedDirection === 'rtl' ? -1 : 1;
    const dx = (event.clientX - drag.startX) * rtlFactor;
    const dy = event.clientY - drag.startY;

    const nextWidth =
      mode === 'horizontal' || mode === 'both'
        ? drag.startWidth + dx
        : undefined;
    const nextHeight =
      mode === 'vertical' || mode === 'both' ? drag.startHeight + dy : undefined;

    this.applyManualDimensions(nextWidth, nextHeight);
  };

  private handleResizePointerUp = (event: PointerEvent): void => {
    if (this.activePointerDrag?.pointerId === event.pointerId) {
      this.activePointerDrag = undefined;
    }
  };

  private handleResizeKeyDown = (event: KeyboardEvent): void => {
    if (this.disabled) return;
    const mode = normalizeResize(this.resize);
    if (mode === 'none') return;

    if (event.key === 'Escape') {
      event.preventDefault();
      this.announce(this.t('textAreaResizeCancelled'));
      this.focusTextarea(undefined, false);
      return;
    }

    if (event.key === 'Home') {
      event.preventDefault();
      this.manualWidth = undefined;
      this.manualHeight = undefined;
      this.emit<WarTextAreaResizeDetail>('text-area-resize', {
        width: 0,
        height: 0,
      });
      this.announce(this.t('textAreaResizeDimensions', { width: 0, height: 0 }));
      return;
    }

    const textarea = this.textareaElement;
    const rect = textarea?.getBoundingClientRect();
    const currentWidth = this.manualWidth ?? (rect?.width || 240);
    const currentHeight = this.manualHeight ?? (rect?.height || 80);
    const rtlFactor = this.resolvedDirection === 'rtl' ? -1 : 1;

    if (
      (event.key === 'ArrowDown' || event.key === 'ArrowUp') &&
      (mode === 'vertical' || mode === 'both')
    ) {
      event.preventDefault();
      const delta =
        event.key === 'ArrowDown'
          ? KEYBOARD_RESIZE_STEP_PX
          : -KEYBOARD_RESIZE_STEP_PX;
      this.applyManualDimensions(undefined, currentHeight + delta);
      this.announce(
        this.t('textAreaResizeDimensions', {
          width: Math.round(this.manualWidth ?? currentWidth),
          height: Math.round(this.manualHeight ?? currentHeight),
        }),
      );
      return;
    }

    if (
      (event.key === 'ArrowRight' || event.key === 'ArrowLeft') &&
      (mode === 'horizontal' || mode === 'both')
    ) {
      event.preventDefault();
      const delta =
        (event.key === 'ArrowRight'
          ? KEYBOARD_RESIZE_STEP_PX
          : -KEYBOARD_RESIZE_STEP_PX) * rtlFactor;
      this.applyManualDimensions(currentWidth + delta, undefined);
      this.announce(
        this.t('textAreaResizeDimensions', {
          width: Math.round(this.manualWidth ?? currentWidth),
          height: Math.round(this.manualHeight ?? currentHeight),
        }),
      );
    }
  };

  private renderStatusIcon(kind: 'error' | 'warning' | 'success') {
    if (kind === 'error') {
      return html`<svg
        class="message-icon"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        aria-hidden="true"
      >
        <circle cx="8" cy="8" r="6.5"></circle>
        <line x1="8" y1="4.75" x2="8" y2="8.75"></line>
        <circle cx="8" cy="11.25" r="0.6" fill="currentColor"></circle>
      </svg>`;
    }
    if (kind === 'warning') {
      return html`<svg
        class="message-icon"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        aria-hidden="true"
      >
        <path d="M8 2.25 14.25 13.25H1.75Z"></path>
        <line x1="8" y1="6.25" x2="8" y2="9.5"></line>
        <circle cx="8" cy="11.5" r="0.55" fill="currentColor"></circle>
      </svg>`;
    }
    return html`<svg
      class="message-icon"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      aria-hidden="true"
    >
      <circle cx="8" cy="8" r="6.5"></circle>
      <polyline points="5.25 8.25 7.25 10.25 11 6"></polyline>
    </svg>`;
  }

  private countRuleLabel(): string {
    const mode = normalizeCountMode(this.countMode);
    if (mode === 'codepoint') return this.t('textAreaCountRuleCodepoint');
    if (mode === 'utf16') return this.t('textAreaCountRuleUtf16');
    if (mode === 'byte') return this.t('textAreaCountRuleByte');
    return this.t('textAreaCountRuleGrapheme');
  }

  private renderCounter(snapshot: ValidationSnapshot, showCountOverride?: boolean) {
    const showCount = showCountOverride ?? this.showCount;
    const hasCounter =
      showCount ||
      this.showWords ||
      this.showLines ||
      Boolean(this.messageFormat);
    if (!hasCounter) return nothing;

    const parts: string[] = [];
    const a11yParts: string[] = [];
    const minLen = normalizeNonNegativeLimit(this.minLength);

    if (this.messageFormat) {
      const formatted = this.formatMessageTemplate(this.messageFormat, {
        count: snapshot.charCount,
      });
      if (formatted) {
        parts.push(this.pseudoDisplay(formatted));
        a11yParts.push(formatted);
      }
    } else if (showCount && (this.currency.trim() || this.unit.trim())) {
      const hasLimit = snapshot.activeLimit !== undefined;
      const visualText = hasLimit
        ? `${this.formatQuantity(snapshot.charCount)} / ${this.formatQuantity(snapshot.activeLimit!)}`
        : this.formatQuantity(snapshot.charCount);
      const spokenText = hasLimit
        ? `${this.formatQuantity(snapshot.charCount, { unitDisplay: 'long', currencyDisplay: 'name' })} / ${this.formatQuantity(snapshot.activeLimit!, { unitDisplay: 'long', currencyDisplay: 'name' })}`
        : this.formatQuantity(snapshot.charCount, {
            unitDisplay: 'long',
            currencyDisplay: 'name',
          });
      parts.push(this.pseudoDisplay(visualText));
      a11yParts.push(spokenText);
    } else if (showCount) {
      if (snapshot.activeLimit !== undefined) {
        const vals = { count: snapshot.charCount, max: snapshot.activeLimit };
        parts.push(this.tVisual('textAreaCountLimit', vals));
        a11yParts.push(this.t('textAreaCountLimit', vals));
      } else if (minLen !== undefined && minLen > 0) {
        const vals = { count: snapshot.charCount, min: minLen };
        parts.push(this.tVisual('textAreaCountMinimum', vals));
        a11yParts.push(this.t('textAreaCountMinimum', vals));
      } else {
        const vals = { count: snapshot.charCount };
        parts.push(this.tVisual('textAreaCount', vals));
        a11yParts.push(this.t('textAreaCount', vals));
      }
    }

    if (this.showWords) {
      parts.push(
        this.tVisual('textAreaWordsCount', { count: snapshot.wordCount }),
      );
      a11yParts.push(
        this.t('textAreaWordsCount', { count: snapshot.wordCount }),
      );
      const reading = estimateReadingTime(snapshot.wordCount);
      if (reading.bucket === 'zero') {
        parts.push(this.tVisual('textAreaReadingTimeZero'));
        a11yParts.push(this.t('textAreaReadingTimeZero'));
      } else if (reading.bucket === 'under-one') {
        parts.push(this.tVisual('textAreaReadingTimeUnderMinute'));
        a11yParts.push(this.t('textAreaReadingTimeUnderMinute'));
      } else {
        parts.push(
          this.tVisual('textAreaReadingTimeMinutes', {
            minutes: reading.minutes,
          }),
        );
        a11yParts.push(
          this.t('textAreaReadingTimeMinutes', { minutes: reading.minutes }),
        );
      }
    }

    if (this.showLines) {
      parts.push(
        this.tVisual('textAreaLinesCount', { count: snapshot.lineCount }),
      );
      a11yParts.push(
        this.t('textAreaLinesCount', { count: snapshot.lineCount }),
      );
    }

    const counterTone =
      snapshot.overSoftLimit || snapshot.atHardLimit
        ? 'danger'
        : snapshot.nearLimit
          ? 'warning'
          : '';
    const ruleNote = showCount ? this.countRuleLabel() : '';
    const accessibleSummary = [a11yParts.join(' · '), ruleNote]
      .filter(Boolean)
      .join('. ');

    const showPaletteMeter =
      snapshot.activeLimit !== undefined &&
      (Boolean(this.palette) || normalizeColorScale(this.colorScale) !== 'auto');
    const meterTone =
      snapshot.overSoftLimit || snapshot.atHardLimit
        ? 'over'
        : snapshot.nearLimit
          ? 'near'
          : 'ok';
    const meterSymbol =
      meterTone === 'over' ? '■' : meterTone === 'near' ? '▲' : '●';
    const meterText =
      meterTone === 'over'
        ? this.tVisual('textAreaLimitOverShort')
        : meterTone === 'near'
          ? this.tVisual('textAreaLimitNearShort')
          : this.tVisual('textAreaLimitWithin', {
              count: snapshot.charCount,
              max: snapshot.activeLimit ?? 0,
            });

    return html`<div
      part="counter"
      data-testid=${this.testIdAttr('counter')}
      id=${this.counterId}
      class=${['counter', counterTone].filter(Boolean).join(' ')}
      title=${ruleNote || nothing}
      aria-label=${accessibleSummary}
    >
      ${showPaletteMeter
        ? html`<span
            part="limit-meter"
            class=${`limit-meter limit-${meterTone}`}
            data-limit-state=${meterTone}
            ><span class="limit-swatch" aria-hidden="true"></span
            ><span aria-hidden="true">${meterSymbol}</span
            ><span>${meterText}</span></span
          >`
        : nothing}
      <span>${parts[0] ?? ''}</span>${parts.length > 1
        ? html`<span class="counter-detail-extra">${` · ${parts.slice(1).join(' · ')}`}</span>`
        : nothing}
    </div>`;
  }

  private slotHasLightChild(name: string): boolean {
    for (const child of Array.from(this.children)) {
      if (child.getAttribute('slot') === name) return true;
    }
    return false;
  }

  private handleSlotChange = (
    slotName:
      | 'prefix'
      | 'suffix'
      | 'actions'
      | 'header'
      | 'footer'
      | 'label'
      | 'tooltip'
      | 'empty',
    event: Event,
  ): void => {
    const slot = event.target as HTMLSlotElement;
    const hasContent = slot
      .assignedNodes({ flatten: true })
      .some(
        (node) =>
          node.nodeType === Node.ELEMENT_NODE ||
          (node.nodeType === Node.TEXT_NODE &&
            Boolean(node.textContent?.trim())),
      );
    if (slotName === 'prefix') this.hasPrefixSlot = hasContent;
    else if (slotName === 'suffix') this.hasSuffixSlot = hasContent;
    else if (slotName === 'actions') this.hasActionsSlot = hasContent;
    else if (slotName === 'header') this.hasHeaderSlot = hasContent;
    else if (slotName === 'footer') this.hasFooterSlot = hasContent;
    else if (slotName === 'label') this.hasLabelSlot = hasContent;
    else if (slotName === 'tooltip') this.hasTooltipSlot = hasContent;
    else this.hasEmptySlot = hasContent;
  };

  private handleFullscreenDialogKeyDown = (event: KeyboardEvent): void => {
    if (!this.fullscreenOpen) return;
    if (event.key === 'Escape') {
      if (
        this.findOpen ||
        this.emojiPickerOpen ||
        this.snippetsMenuOpen ||
        this.mentionOpen
      ) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      this.closeFullscreen();
      return;
    }
    if (event.key === 'Tab') {
      const container = this.shadowRoot?.querySelector<HTMLElement>(
        '[part="container"]',
      );
      if (!container) return;
      const focusables = Array.from(
        container.querySelectorAll<HTMLElement>(
          'button:not([disabled]), textarea:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null || el === this.textareaElement);
      if (focusables.length < 2) return;
      const active = this.shadowRoot?.activeElement as HTMLElement | null;
      const first = focusables[0]!;
      const last = focusables.at(-1)!;
      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  private handleChatAttachChange = (event: Event): void => {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.addAttachments(input.files);
    }
    input.value = '';
  };

  private handleToolbarItemClick(
    item: WarTextAreaToolbarItem,
    position: 'header' | 'footer',
  ): void {
    if (this.disabled || item.disabled) return;
    const ta = this.textareaElement;
    const ro = this.readOnly;
    switch (item.action) {
      case 'bold':
        if (!ro && ta) {
          const wrapped = applyWrapShortcut(
            this.value,
            ta.selectionStart,
            ta.selectionEnd,
            '**',
            '**',
          );
          this.commitEditedValue(
            wrapped.text,
            wrapped.selectionStart,
            wrapped.selectionEnd,
            'shortcut',
            { groupKind: 'discrete' },
          );
          this.focusTextarea(undefined, false);
        }
        break;
      case 'italic':
        if (!ro && ta) {
          const wrapped = applyWrapShortcut(
            this.value,
            ta.selectionStart,
            ta.selectionEnd,
            '*',
            '*',
          );
          this.commitEditedValue(
            wrapped.text,
            wrapped.selectionStart,
            wrapped.selectionEnd,
            'shortcut',
            { groupKind: 'discrete' },
          );
          this.focusTextarea(undefined, false);
        }
        break;
      case 'code':
        if (!ro && ta) {
          const wrapped = applyWrapShortcut(
            this.value,
            ta.selectionStart,
            ta.selectionEnd,
            '`',
            '`',
          );
          this.commitEditedValue(
            wrapped.text,
            wrapped.selectionStart,
            wrapped.selectionEnd,
            'shortcut',
            { groupKind: 'discrete' },
          );
          this.focusTextarea(undefined, false);
        }
        break;
      case 'link':
        if (!ro && ta) {
          const s = ta.selectionStart;
          const e = ta.selectionEnd;
          const selected = this.value.slice(s, e) || 'link';
          const nextText = `${this.value.slice(0, s)}[${selected}](url)${this.value.slice(e)}`;
          const urlStart = s + selected.length + 3;
          this.commitEditedValue(nextText, urlStart, urlStart + 3, 'shortcut', {
            groupKind: 'discrete',
          });
          this.focusTextarea(undefined, false);
        }
        break;
      case 'clear':
        this.clear();
        break;
      case 'copy':
        void this.copy();
        break;
      case 'fullscreen':
        this.toggleFullscreen();
        break;
      case 'undo':
        this.undo();
        break;
      case 'redo':
        this.redo();
        break;
      case 'find':
        if (this.findOpen) this.closeFind();
        else this.openFind(true);
        break;
      default:
        break;
    }

    if (typeof item.onClick === 'function') {
      item.onClick(this);
    }

    this.emit<WarTextAreaToolbarActionDetail>('text-area-toolbar-action', {
      id: item.id,
      item,
      position,
    });
  }

  private renderDataToolbarItems(
    items: readonly WarTextAreaToolbarItem[],
    position: 'header' | 'footer',
  ) {
    return items.map((item) => {
      if (item.kind === 'divider') {
        return html`<span class="toolbar-divider" role="separator"></span>`;
      }
      if (item.kind === 'label') {
        return html`<span class="toolbar-label">${item.text ?? item.label}</span>`;
      }
      const isReadOnlyBlocked =
        this.readOnly &&
        item.action !== 'copy' &&
        item.action !== 'fullscreen' &&
        item.action !== 'find' &&
        item.action !== 'custom' &&
        item.action !== undefined;
      return html`<button
        type="button"
        part="toolbar-item"
        class="tool-btn"
        aria-label=${item.label}
        title=${item.shortcut ? `${item.label} (${item.shortcut})` : item.label}
        aria-pressed=${item.kind === 'toggle'
          ? item.pressed
            ? 'true'
            : 'false'
          : nothing}
        ?disabled=${this.disabled || Boolean(item.disabled) || isReadOnlyBlocked}
        @mousedown=${(e: MouseEvent) => e.preventDefault()}
        @click=${() => this.handleToolbarItemClick(item, position)}
      >
        ${item.icon ? html`<span aria-hidden="true">${item.icon}</span>` : nothing}
        ${item.text ?? item.label}
      </button>`;
    });
  }

  private emitInvalidEvent(
    snapshot: ValidationSnapshot,
    source: WarTextAreaInvalidDetail['source'],
  ): boolean {
    const errors =
      snapshot.visibleErrors.length > 0
        ? snapshot.visibleErrors
        : snapshot.ruleErrors;
    return this.emit<WarTextAreaInvalidDetail>(
      'text-area-invalid',
      {
        valid: false,
        errors,
        warnings: snapshot.warnings,
        valueMissing: snapshot.valueMissing,
        tooShort: snapshot.tooShort,
        tooLong: snapshot.tooLong,
        patternMismatch: snapshot.patternMismatch,
        customError: snapshot.customError,
        source,
      },
      { cancelable: true },
    );
  }

  private resolvedDraftStorageKey(): string {
    const raw = this.draftKey.trim();
    if (raw) return `war-text-area:draft:${raw}`;
    if (this.draftStorage && this.name.trim()) {
      return `war-text-area:draft:${this.name.trim()}`;
    }
    return '';
  }

  private async readStoredDraft(): Promise<WarTextAreaDraftRecord | undefined> {
    if (this.sensitive) return undefined;
    const key = this.resolvedDraftStorageKey();
    if (!key && !this.draftStorage) return undefined;
    try {
      const raw = this.draftStorage
        ? await this.draftStorage.getItem(key || 'default')
        : this.ownerDocument.defaultView?.localStorage?.getItem(key) ?? null;
      return parseDraftRecord(raw);
    } catch {
      return undefined;
    }
  }

  private async checkAndRestoreDraft(): Promise<void> {
    this.draftRestoreChecked = true;
    const record = await this.readStoredDraft();
    if (!record || !record.value) return;
    const defaultVal = safeString(this.defaultValue) ?? '';
    if (record.value === this.value) return;

    if (this.value === '' || this.value === defaultVal) {
      this.draftBannerState = 'restored';
      this.internalSavedAt = record.updatedAt;
      this.setValue(record.value);
      this.announce(this.t('textAreaDraftRestored'));
      this.emit<WarTextAreaDraftRestoreDetail>('text-area-draft-restore', {
        key: this.draftKey || this.resolvedDraftStorageKey(),
        value: record.value,
        savedAt: record.updatedAt,
        conflict: false,
      });
    } else {
      this.draftConflictRecord = record;
      this.draftBannerState = 'conflict';
    }
  }

  private scheduleAutosave(): void {
    if (this.autosaveTimer !== undefined) {
      clearTimeout(this.autosaveTimer);
      this.autosaveTimer = undefined;
    }
    const interval = normalizeAutosaveInterval(this.autosave);
    if (!interval || this.sensitive) return;
    if (!this.draftKey.trim() && !this.draftStorage) return;

    if (this.saveState === 'idle') {
      this.internalSaveState = 'unsaved';
    }
    this.autosaveTimer = setTimeout(() => {
      this.autosaveTimer = undefined;
      void this.saveDraft();
    }, interval);
  }

  private effectiveSaveState(): WarTextAreaSaveState {
    if (this.saveState !== 'idle') return this.saveState;
    return this.internalSaveState;
  }

  private effectiveSavedAt(): number | undefined {
    if (this.savedAt !== undefined) {
      if (typeof this.savedAt === 'number' && Number.isFinite(this.savedAt)) {
        return this.savedAt;
      }
      const parsed = Date.parse(String(this.savedAt));
      if (Number.isFinite(parsed)) return parsed;
    }
    return this.internalSavedAt;
  }

  private syncSaveTimeTicker(): void {
    const state = this.effectiveSaveState();
    if (state === 'saved' && this.isConnected) {
      if (this.saveTimeInterval === undefined) {
        this.saveTimeInterval = setInterval(() => {
          this.saveTimeTick += 1;
        }, 10_000);
      }
    } else if (this.saveTimeInterval !== undefined) {
      clearInterval(this.saveTimeInterval);
      this.saveTimeInterval = undefined;
    }
  }

  private announceSaveStateIfChanged(): void {
    if (!this.isConnected) return;
    const state = this.effectiveSaveState();
    if (state === 'idle' || state === 'unsaved') {
      this.lastAnnouncedSaveKey = state;
      return;
    }
    const key = `${state}:${this.effectiveSavedAt() ?? ''}`;
    if (key === this.lastAnnouncedSaveKey) return;
    this.lastAnnouncedSaveKey = key;
    if (state === 'saving') {
      this.announce(this.t('textAreaSaveSaving'));
    } else if (state === 'saved') {
      this.announce(this.formatSaveStateLabel());
    } else if (state === 'error') {
      this.announce(this.t('textAreaSaveError'));
    }
  }

  private formatSaveStateLabel(): string {
    const state = this.effectiveSaveState();
    if (state === 'unsaved') return this.t('textAreaSaveUnsaved');
    if (state === 'saving') return this.t('textAreaSaveSaving');
    if (state === 'error') return this.t('textAreaSaveError');
    if (state === 'saved') {
      void this.saveTimeTick;
      const ts = this.effectiveSavedAt() ?? this.now();
      return formatSavedTimestamp(
        ts,
        this.now(),
        this.activeLocale(),
        (k, v) => this.t(k, v),
        {
          dateFormat: this.dateFormat,
          calendar: this.calendar || undefined,
          timeZone: this.timeZone || undefined,
          numberingSystem: this.numberingSystem || undefined,
        },
      );
    }
    return '';
  }

  private revokeCreatedObjectUrls(): void {
    if (this.createdObjectUrls.size === 0) return;
    for (const url of this.createdObjectUrls) {
      try {
        URL.revokeObjectURL(url);
      } catch {
        // Ignore cleanup errors.
      }
    }
    this.createdObjectUrls.clear();
  }

  private collectClipboardImages(dt: DataTransfer): File[] {
    const files: File[] = [];
    if (dt.files && dt.files.length > 0) {
      for (const f of Array.from(dt.files)) {
        if (f.type.startsWith('image/')) files.push(f);
      }
    }
    if (files.length === 0 && dt.items) {
      for (const item of Array.from(dt.items)) {
        if (item.kind === 'file' && item.type.startsWith('image/')) {
          const f = item.getAsFile();
          if (f) files.push(f);
        }
      }
    }
    return files;
  }

  private async processPastedImages(files: File[]): Promise<void> {
    const mode: 'attachment' | 'inline' =
      this.pasteImages === 'inline' ? 'inline' : 'attachment';
    const maxFilesLim = normalizePositiveLimit(this.maxFiles);
    const maxImagesLim = normalizePositiveLimit(this.maxImages);
    const maxSizeLim =
      normalizeNonNegativeLimit(this.maxFileSize) ??
      normalizeNonNegativeLimit(this.maxDropFileSize);
    const acceptRule = this.acceptFiles.trim();

    let totalCount = this.attachments.length;
    let imageCount = this.attachments.filter((a) =>
      Boolean(a.type?.startsWith('image/')),
    ).length;

    for (let i = 0; i < files.length; i += 1) {
      const file = files[i]!;
      if (maxFilesLim !== undefined && totalCount >= maxFilesLim) {
        const msg = this.t('textAreaAttachmentsLimitReached', {
          max: maxFilesLim,
        });
        this.transientNotice = msg;
        this.announce(msg);
        this.emit<WarTextAreaAttachmentErrorDetail>(
          'text-area-attachment-error',
          {
            reason: 'max-files',
            fileName: file.name,
            size: file.size,
            limit: maxFilesLim,
            message: msg,
          },
        );
        continue;
      }
      if (maxImagesLim !== undefined && imageCount >= maxImagesLim) {
        const msg = this.t('textAreaAttachmentsLimitReached', {
          max: maxImagesLim,
        });
        this.transientNotice = msg;
        this.announce(msg);
        this.emit<WarTextAreaAttachmentErrorDetail>(
          'text-area-attachment-error',
          {
            reason: 'max-files',
            fileName: file.name,
            size: file.size,
            limit: maxImagesLim,
            message: msg,
          },
        );
        continue;
      }
      if (acceptRule && !isAcceptedDropFile(file, acceptRule)) {
        const msg = this.t('textAreaAttachmentUnsupportedType');
        this.transientNotice = msg;
        this.announce(msg);
        this.emit<WarTextAreaAttachmentErrorDetail>(
          'text-area-attachment-error',
          {
            reason: 'unsupported-type',
            fileName: file.name,
            size: file.size,
            message: msg,
          },
        );
        continue;
      }
      if (maxSizeLim !== undefined && file.size > maxSizeLim) {
        const msg = this.t('textAreaAttachmentTooLarge', {
          max: formatByteSize(maxSizeLim),
        });
        this.transientNotice = msg;
        this.announce(msg);
        this.emit<WarTextAreaAttachmentErrorDetail>(
          'text-area-attachment-error',
          {
            reason: 'too-large',
            fileName: file.name,
            size: file.size,
            limit: maxSizeLim,
            message: msg,
          },
        );
        continue;
      }

      let previewUrl: string | undefined;
      if (
        typeof URL !== 'undefined' &&
        typeof URL.createObjectURL === 'function'
      ) {
        try {
          previewUrl = URL.createObjectURL(file);
          this.createdObjectUrls.add(previewUrl);
        } catch {
          // Ignore object URL failures in restricted contexts.
        }
      }

      const id = `img-${this.now()}-${i}-${file.name || 'image'}`;
      let alt = file.name || this.t('textAreaImageDefaultAlt');
      let inlineMarker =
        mode === 'inline' ? `![${alt}](attachment:${id})` : undefined;
      let status: WarTextAreaAttachment['status'] = 'pending';
      let errorMsg: string | undefined;

      const baseAtt: WarTextAreaAttachment = {
        id,
        name: file.name || 'pasted-image.png',
        size: file.size,
        type: file.type,
        file,
        ...(previewUrl ? { previewUrl } : {}),
        alt,
        ...(inlineMarker ? { inlineMarker } : {}),
      };

      if (this.imagePasteHandler) {
        try {
          const hookRes = await this.imagePasteHandler(file, baseAtt);
          if (hookRes) {
            if (hookRes.alt) alt = hookRes.alt;
            if (hookRes.url) {
              previewUrl = hookRes.url;
            }
            if (hookRes.inlineMarker) {
              inlineMarker = hookRes.inlineMarker;
            } else if (mode === 'inline') {
              inlineMarker = `![${alt}](${hookRes.url ?? `attachment:${id}`})`;
            }
          }
          status = 'uploaded';
        } catch (err) {
          status = 'error';
          errorMsg =
            err instanceof Error && err.message
              ? err.message
              : this.t('textAreaAttachmentUploadFailed');
          this.emit<WarTextAreaAttachmentErrorDetail>(
            'text-area-attachment-error',
            {
              reason: 'upload-failed',
              fileName: baseAtt.name,
              size: file.size,
              message: errorMsg,
            },
          );
        }
      }

      const finalAtt: WarTextAreaAttachment = {
        ...baseAtt,
        alt,
        ...(previewUrl ? { previewUrl } : {}),
        ...(inlineMarker ? { inlineMarker } : {}),
        ...(status !== 'pending' ? { status } : {}),
        ...(errorMsg ? { error: errorMsg } : {}),
      };

      this.attachments = [...this.attachments, finalAtt];
      totalCount += 1;
      imageCount += 1;

      if (mode === 'inline' && inlineMarker) {
        const range = this.getActiveSelectionRange();
        const nextVal =
          this.value.slice(0, range.start) +
          inlineMarker +
          this.value.slice(range.end);
        const caret = range.start + inlineMarker.length;
        this.commitEditedValue(nextVal, caret, caret, 'paste', {
          groupKind: 'discrete',
        });
      }

      this.announce(
        this.t('textAreaImagePasted', { name: finalAtt.name }),
      );
      this.emit<WarTextAreaImagePasteDetail>('text-area-image-paste', {
        attachment: finalAtt,
        mode,
        ...(inlineMarker ? { inlineMarker } : {}),
      });
      this.emit<WarTextAreaAttachmentsChangeDetail>(
        'text-area-attachments-change',
        { attachments: [...this.attachments] },
      );
    }
  }

  private emitMentionsIfChanged(): void {
    const resolved = this.resolveMentions();
    const key = JSON.stringify(
      resolved.map((m) => [
        m.id,
        m.label,
        m.occurrences.length,
        m.renamed ?? false,
        m.deleted ?? false,
      ]),
    );
    if (key === this.lastResolvedMentionsKey) return;
    this.lastResolvedMentionsKey = key;
    this.emit<WarTextAreaMentionsChangeDetail>('text-area-mentions-change', {
      mentions: resolved,
      ids: resolved.map((m) => m.id),
    });
  }

  private resolvedRecentValuesKey(): string {
    const fieldId = this.name.trim() || this.draftKey.trim() || 'default';
    return `war-text-area:recent:${fieldId}`;
  }

  private loadRecentValues(): void {
    if (this.recentValues !== true || this.sensitive) {
      this.storedRecentValues = [];
      return;
    }
    const key = this.resolvedRecentValuesKey();
    try {
      const raw =
        this.ownerDocument.defaultView?.localStorage?.getItem(key) ?? null;
      this.storedRecentValues = parseRecentValuesStorage(raw);
    } catch {
      this.storedRecentValues = [];
    }
  }

  private handleToolbarKeyDown = (event: KeyboardEvent): void => {
    if (
      event.key !== 'ArrowRight' &&
      event.key !== 'ArrowLeft' &&
      event.key !== 'Home' &&
      event.key !== 'End'
    ) {
      return;
    }
    const bar = event.currentTarget as HTMLElement | null;
    if (!bar) return;
    const controls = Array.from(
      bar.querySelectorAll<HTMLElement>(
        'button:not([disabled]), select:not([disabled])',
      ),
    );
    if (controls.length === 0) return;
    const active = this.getShadowActiveElement() as HTMLElement | null;
    const idx = active ? controls.indexOf(active) : -1;
    const isRtl = this.resolvedDirection === 'rtl';
    let nextIdx = -1;
    if (event.key === 'Home') nextIdx = 0;
    else if (event.key === 'End') nextIdx = controls.length - 1;
    else if (event.key === 'ArrowRight') {
      const step = isRtl ? -1 : 1;
      nextIdx =
        idx === -1
          ? isRtl
            ? controls.length - 1
            : 0
          : (idx + step + controls.length) % controls.length;
    } else if (event.key === 'ArrowLeft') {
      const step = isRtl ? 1 : -1;
      nextIdx =
        idx === -1
          ? isRtl
            ? 0
            : controls.length - 1
          : (idx + step + controls.length) % controls.length;
    }
    if (nextIdx >= 0) {
      event.preventDefault();
      controls[nextIdx]?.focus();
    }
  };

  private renderToolbar(position: 'header' | 'footer') {
    const canDictate =
      this.dictation && Boolean(this.getSpeechRecognitionCtor());
    const canSpeak =
      this.readAloud &&
      Boolean(this.getSpeechSynthesis() && this.getSpeechSynthesisUtteranceCtor());
    const isChat = this.pattern === 'chat';
    const hasFileButton =
      !isChat && !this.attachable && Boolean(this.acceptFiles.trim());
    const hasSnippets = Array.isArray(this.snippets) && this.snippets.length > 0;
    const hasRecentTool =
      this.recentValues === true ||
      (Array.isArray(this.recentValues) && this.recentValues.length > 0);
    const hasBuiltinTools =
      this.historyControls ||
      this.emojiPicker ||
      hasSnippets ||
      this.findEnabled ||
      hasFileButton ||
      canDictate ||
      canSpeak ||
      this.annotatable ||
      this.versionHistory ||
      Boolean(this.transform) ||
      this.importExport ||
      hasRecentTool;

    const resolvedPos = normalizeToolbarPosition(this.toolbarPosition);
    const { headerItems, footerItems } = resolveToolbarItems(
      this.toolbar,
      resolvedPos,
    );
    const dataItems = position === 'header' ? headerItems : footerItems;
    const includeBuiltins =
      hasBuiltinTools &&
      ((position === 'header' &&
        (resolvedPos === 'header' || resolvedPos === 'both')) ||
        (position === 'footer' && resolvedPos === 'footer'));
    const hasSlotContent =
      position === 'header'
        ? this.hasHeaderSlot || this.slotHasLightChild('header')
        : this.hasFooterSlot || this.slotHasLightChild('footer');

    const slotEl =
      position === 'header'
        ? html`<slot
            name="header"
            @slotchange=${(e: Event) => this.handleSlotChange('header', e)}
          ></slot>`
        : html`<slot
            name="footer"
            @slotchange=${(e: Event) => this.handleSlotChange('footer', e)}
          ></slot>`;

    if (!includeBuiltins && dataItems.length === 0 && !hasSlotContent) {
      return html`<div hidden>${slotEl}</div>`;
    }

    const roOrDis = this.disabled || this.readOnly;

    return html`<div
      part=${position === 'header' ? 'toolbar' : 'footer-toolbar'}
      class=${position === 'header' ? 'toolbar' : 'toolbar toolbar-footer'}
      role="toolbar"
      aria-label=${position === 'header'
        ? this.t('textAreaToolbarHeaderLabel')
        : this.t('textAreaToolbarFooterLabel')}
      @keydown=${this.handleToolbarKeyDown}
    >
      ${includeBuiltins
        ? html`
            ${this.historyControls
              ? html`<button
                    type="button"
                    part="undo-button"
                    class="tool-btn"
                    aria-label=${this.t('textAreaUndo')}
                    ?disabled=${roOrDis || !this.canUndo}
                    @mousedown=${(e: MouseEvent) => e.preventDefault()}
                    @click=${() => this.undo()}
                  >
                    ↶ ${this.t('textAreaUndo')}
                  </button>
                  <button
                    type="button"
                    part="redo-button"
                    class="tool-btn"
                    aria-label=${this.t('textAreaRedo')}
                    ?disabled=${roOrDis || !this.canRedo}
                    @mousedown=${(e: MouseEvent) => e.preventDefault()}
                    @click=${() => this.redo()}
                  >
                    ↷ ${this.t('textAreaRedo')}
                  </button>`
              : nothing}
            ${this.emojiPicker
              ? html`<button
                  type="button"
                  part="emoji-button"
                  class="tool-btn"
                  aria-label=${this.t('textAreaEmojiButton')}
                  aria-expanded=${this.emojiPickerOpen ? 'true' : 'false'}
                  aria-haspopup="dialog"
                  ?disabled=${roOrDis}
                  @mousedown=${(e: MouseEvent) => e.preventDefault()}
                  @click=${() => {
                    void this.ensureFeatureAndRun('editing', () => {
                      this.emojiPickerOpen = !this.emojiPickerOpen;
                      this.snippetsMenuOpen = false;
                    });
                  }}
                >
                  😀
                </button>`
              : nothing}
            ${hasSnippets
              ? html`<button
                  type="button"
                  part="snippets-button"
                  class="tool-btn"
                  aria-label=${this.t('textAreaSnippetsButton')}
                  aria-expanded=${this.snippetsMenuOpen ? 'true' : 'false'}
                  aria-haspopup="menu"
                  ?disabled=${roOrDis}
                  @mousedown=${(e: MouseEvent) => e.preventDefault()}
                  @click=${() => {
                    void this.ensureFeatureAndRun('editing', () => {
                      this.snippetsMenuOpen = !this.snippetsMenuOpen;
                      this.emojiPickerOpen = false;
                    });
                  }}
                >
                  ${this.t('textAreaSnippetsButton')}
                </button>`
              : nothing}
            ${this.findEnabled
              ? html`<button
                  type="button"
                  part="find-button"
                  class="tool-btn"
                  aria-label=${this.t('textAreaFindButton')}
                  aria-expanded=${this.findOpen ? 'true' : 'false'}
                  ?disabled=${this.disabled}
                  @click=${() => {
                    if (this.findOpen) this.closeFind();
                    else this.openFind(true);
                  }}
                >
                  ${this.t('textAreaFindButton')}
                </button>`
              : nothing}
            ${hasFileButton
              ? html`<button
                    type="button"
                    part="file-button"
                    class="tool-btn"
                    aria-label=${this.t('textAreaDropFileButton')}
                    ?disabled=${roOrDis}
                    @click=${() => {
                      const input =
                        this.shadowRoot?.querySelector<HTMLInputElement>(
                          'input.hidden-file-input',
                        );
                      input?.click();
                    }}
                  >
                    ${this.t('textAreaDropFileButton')}
                  </button>
                  <input
                    type="file"
                    class="hidden-file-input"
                    accept=${this.acceptFiles}
                    tabindex="-1"
                    aria-hidden="true"
                    ?disabled=${roOrDis}
                    @change=${this.handleFileInputChange}
                  />`
              : nothing}
            ${canDictate
              ? html`<button
                  type="button"
                  part="dictation-button"
                  class="tool-btn"
                  aria-label=${this.dictationState === 'listening'
                    ? this.t('textAreaDictationStop')
                    : this.t('textAreaDictationStart')}
                  aria-pressed=${this.dictationState === 'listening'
                    ? 'true'
                    : 'false'}
                  ?disabled=${roOrDis}
                  @click=${() => this.toggleDictation()}
                >
                  ${this.dictationState === 'listening'
                    ? this.t('textAreaDictationStop')
                    : this.t('textAreaDictationStart')}
                </button>`
              : nothing}
            ${canSpeak
              ? html`<button
                  type="button"
                  part="speak-button"
                  class="tool-btn"
                  aria-label=${this.speakingState === 'speaking'
                    ? this.t('textAreaSpeakStop')
                    : this.t('textAreaSpeakStart')}
                  aria-pressed=${this.speakingState === 'speaking'
                    ? 'true'
                    : 'false'}
                  ?disabled=${this.disabled}
                  @click=${() => {
                    if (this.speakingState === 'speaking') this.stopSpeaking();
                    else this.speak();
                  }}
                >
                  ${this.speakingState === 'speaking'
                    ? this.t('textAreaSpeakStop')
                    : this.t('textAreaSpeakStart')}
                </button>`
              : nothing}
            ${this.annotatable
              ? html`<button
                  type="button"
                  part="annotation-add-button"
                  class="tool-btn"
                  aria-label=${this.t('textAreaAnnotationAddButton')}
                  aria-expanded=${this.annotationComposerOpen ? 'true' : 'false'}
                  ?disabled=${roOrDis}
                  @mousedown=${(e: MouseEvent) => e.preventDefault()}
                  @click=${() => {
                    this.annotationComposerOpen = !this.annotationComposerOpen;
                  }}
                >
                  ${this.t('textAreaAnnotationAddButton')}
                </button>`
              : nothing}
            ${this.versionHistory
              ? html`<button
                  type="button"
                  part="versions-button"
                  class="tool-btn"
                  aria-label=${this.t('textAreaVersionsButton')}
                  aria-expanded=${this.versionsOpen ? 'true' : 'false'}
                  ?disabled=${this.disabled}
                  @click=${() => {
                    void this.ensureFeatureAndRun('collaboration', () => {
                      if (this.versionsOpen) this.closeVersions();
                      else this.openVersions();
                    });
                  }}
                >
                  ${this.t('textAreaVersionsButton')}
                </button>`
              : nothing}
            ${this.transform
              ? this.transformActions.length > 0
                ? this.transformActions.map(
                    (act) => html`<button
                      type="button"
                      part="transform-button"
                      class="tool-btn"
                      ?disabled=${roOrDis || this.transformLoading}
                      @click=${() =>
                        void this.runTransform({
                          action: act.id,
                          targetLanguage: act.targetLanguage,
                        })}
                    >
                      ${act.label}
                    </button>`,
                  )
                : html`<button
                    type="button"
                    part="transform-button"
                    class="tool-btn"
                    ?disabled=${roOrDis || this.transformLoading}
                    @click=${() => void this.runTransform()}
                  >
                    ${this.t('textAreaTransformButton')}
                  </button>`
              : nothing}
            ${this.importExport
              ? html`<button
                    type="button"
                    part="import-button"
                    class="tool-btn"
                    ?disabled=${roOrDis}
                    @click=${() => {
                      const input =
                        this.shadowRoot?.querySelector<HTMLInputElement>(
                          'input.import-file-input',
                        );
                      input?.click();
                    }}
                  >
                    ${this.t('textAreaImportButton')}
                  </button>
                  <input
                    type="file"
                    class="hidden-file-input import-file-input"
                    accept=${this.acceptFiles || '.txt,.md,.json,.csv,text/*'}
                    tabindex="-1"
                    aria-hidden="true"
                    ?disabled=${roOrDis}
                    @change=${(e: Event) => {
                      const input = e.target as HTMLInputElement;
                      const file = input.files?.[0];
                      input.value = '';
                      if (file) void this.importFile(file);
                    }}
                  />
                  <button
                    type="button"
                    part="export-button"
                    class="tool-btn"
                    ?disabled=${this.disabled}
                    @click=${() => {
                      void this.ensureFeatureAndRun('import-export', () => {
                        this.exportFile();
                      });
                    }}
                  >
                    ${this.t('textAreaExportButton')}
                  </button>
                  <select
                    part="encoding-select"
                    class="tool-select"
                    aria-label=${this.t('textAreaEncodingLabel')}
                    .value=${this.selectedEncoding}
                    ?disabled=${this.disabled}
                    @change=${(e: Event) => {
                      this.selectedEncoding = (e.target as HTMLSelectElement)
                        .value as WarTextAreaFileEncoding;
                    }}
                  >
                    <option value="utf-8">UTF-8</option>
                    <option value="utf-16le">UTF-16LE</option>
                    <option value="iso-8859-1">ISO-8859-1</option>
                  </select>
                  <select
                    part="line-ending-select"
                    class="tool-select"
                    aria-label=${this.t('textAreaLineEndingLabel')}
                    .value=${this.selectedLineEnding}
                    ?disabled=${this.disabled}
                    @change=${(e: Event) => {
                      this.selectedLineEnding = (e.target as HTMLSelectElement)
                        .value as WarTextAreaLineEnding;
                    }}
                  >
                    <option value="lf">LF</option>
                    <option value="crlf">CRLF</option>
                  </select>`
              : nothing}
            ${hasRecentTool
              ? html`<button
                  type="button"
                  part="recent-values-button"
                  class="tool-btn"
                  aria-label=${this.t('textAreaRecentValuesButton')}
                  aria-haspopup="menu"
                  aria-expanded=${this.recentValuesOpen ? 'true' : 'false'}
                  ?disabled=${roOrDis}
                  @click=${() => {
                    if (this.recentValuesOpen) this.closeRecentValuesMenu();
                    else this.openRecentValuesMenu();
                  }}
                >
                  ${this.t('textAreaRecentValuesButton')}
                </button>`
              : nothing}
          `
        : nothing}
      ${this.renderDataToolbarItems(dataItems, position)}
      ${slotEl}
    </div>`;
  }

  private renderGutter(showLineNumbers: boolean) {
    if (!showLineNumbers) return nothing;
    if (this.lazyParts && !this.partsActivated) return nothing;
    const allLines: WarTextAreaGutterLine[] = computeGutterLines(
      this.value,
      this.gutterMarkers,
    );
    const summary = this.getLargeDataSummary();
    const maxGutterLines =
      this.maxPoints && this.maxPoints > 0
        ? Math.min(allLines.length, Math.max(1, Math.floor(this.maxPoints)))
        : 2000;
    const activeLine = computeActiveLineIndex(
      this.value,
      this.selectionStart ?? this.savedSelection?.start ?? 0,
    );
    const lines =
      summary.summarized || allLines.length > maxGutterLines
        ? windowLineSlice(allLines, maxGutterLines, activeLine).items
        : allLines;
    return html`<div part="gutter" class="gutter" aria-hidden="true">
      ${lines.map(
        (line) => html`<div part="gutter-line" class="gutter-line">
          ${line.marker
            ? html`<span
                class=${`gutter-marker tone-${line.marker.tone ?? 'info'}`}
                title=${line.marker.label ?? nothing}
                >${line.marker.symbol ?? '●'}</span
              >`
            : nothing}
          <span part="line">${this.formatNumber(line.lineNumber)}</span>
        </div>`,
      )}
    </div>`;
  }

  private renderCornerActions(box: ReturnType<WarTextArea['resolveEffectiveBoxConfig']>) {
    const isChat = box.isChat;
    const showClear =
      this.clearable &&
      this.value.length > 0 &&
      !this.isEffectivelyDisabled &&
      !this.readOnly;
    const showCopy =
      box.copyButton && this.value.length > 0 && !this.isEffectivelyDisabled;
    const showFullscreenEnter = this.fullscreen && !this.fullscreenOpen;
    const showFullscreenClose = this.fullscreenOpen;
    const showAttach =
      (isChat || box.attachable) &&
      !this.isEffectivelyDisabled &&
      !this.readOnly;
    const showSend = isChat || box.isEmail;
    const showCodeLang = box.isCode;

    const actionsSlotEl = html`<slot
      name="actions"
      @slotchange=${(e: Event) => this.handleSlotChange('actions', e)}
    ></slot>`;

    const hasActionsContent =
      this.hasActionsSlot || this.slotHasLightChild('actions');

    if (
      !showClear &&
      !showCopy &&
      !this.fullscreen &&
      !showFullscreenClose &&
      !showAttach &&
      !showSend &&
      !showCodeLang &&
      !hasActionsContent
    ) {
      return html`<div hidden>${actionsSlotEl}</div>`;
    }

    const canSend =
      !this.isEffectivelyDisabled &&
      !this.readOnly &&
      (box.isEmail ||
        this.value.trim().length > 0 ||
        this.attachments.length > 0);

    return html`<div
      part="actions"
      class=${`corner-actions ${isChat ? 'is-chat' : ''}`}
    >
      ${actionsSlotEl}
      ${showCodeLang
        ? html`<span part="code-language" class="code-language-badge"
            >${this.codeLanguage.trim() ||
            this.t('textAreaCodeLanguageDefault')}</span
          >`
        : nothing}
      ${showClear
        ? html`<button
            type="button"
            part="clear-button"
            data-testid=${this.testIdAttr('clear')}
            class="action-btn"
            aria-label=${this.t('textAreaClearButton')}
            title=${this.t('textAreaClearButton')}
            @mousedown=${(e: MouseEvent) => e.preventDefault()}
            @click=${() => this.clear()}
          >
            ✕
          </button>`
        : nothing}
      ${showCopy
        ? html`<button
            type="button"
            part="copy-button"
            class=${`action-btn ${this.copyState === 'copied' ? 'is-copied' : ''}`}
            aria-label=${this.copyState === 'copied'
              ? this.t('textAreaCopied')
              : this.t('textAreaCopyButton')}
            title=${this.copyState === 'copied'
              ? this.t('textAreaCopied')
              : this.t('textAreaCopyButton')}
            @click=${() => void this.copy()}
          >
            ${this.copyState === 'copied'
              ? `✓ ${this.t('textAreaCopied')}`
              : this.t('textAreaCopyButton')}
          </button>`
        : nothing}
      ${this.fullscreen
        ? html`<button
            type="button"
            part="fullscreen-button"
            class="action-btn"
            aria-label=${this.t('textAreaFullscreenEnter')}
            title=${this.t('textAreaFullscreenEnter')}
            ?hidden=${!showFullscreenEnter}
            ?disabled=${this.disabled}
            @click=${() => this.openFullscreen()}
          >
            ⤢
          </button>`
        : nothing}
      ${showFullscreenClose
        ? html`<button
            type="button"
            part="fullscreen-close"
            class="action-btn"
            aria-label=${this.t('textAreaFullscreenExit')}
            title=${this.t('textAreaFullscreenExit')}
            @click=${() => this.closeFullscreen()}
          >
            ✕ ${this.t('textAreaFullscreenExit')}
          </button>`
        : nothing}
      ${showAttach
        ? html`<button
              type="button"
              part="attach-button"
              class="action-btn"
              aria-label=${this.t('textAreaAttachButton')}
              title=${this.t('textAreaAttachButton')}
              @click=${() => {
                const input =
                  this.shadowRoot?.querySelector<HTMLInputElement>(
                    'input.chat-file-input',
                  );
                input?.click();
              }}
            >
              📎
            </button>
            <input
              type="file"
              class="hidden-file-input chat-file-input"
              multiple
              accept=${this.acceptFiles || nothing}
              tabindex="-1"
              aria-hidden="true"
              @change=${this.handleChatAttachChange}
            />`
        : nothing}
      ${showSend
        ? html`<button
            type="button"
            part="send-button"
            class="action-btn is-primary"
            aria-label=${this.t('textAreaSendButton')}
            ?disabled=${!canSend}
            @click=${() => this.send('button')}
          >
            ${this.t('textAreaSendButton')}
          </button>`
        : nothing}
    </div>`;
  }

  private renderAttachments() {
    if (this.attachments.length === 0) return nothing;
    return html`<div
      part="attachments"
      class="attachments-bar"
      role="list"
      aria-label=${this.t('textAreaAttachmentsLabel')}
    >
      ${this.attachments.map((att) => {
        const isImage = Boolean(
          att.type?.startsWith('image/') || att.previewUrl,
        );
        const isEditingAlt = this.editingAltAttachmentId === att.id;
        return html`<span
          part="attachment-chip"
          class=${`attachment-chip ${att.status === 'error' ? 'is-error' : ''}`}
          role="listitem"
        >
          ${isImage && att.previewUrl
            ? html`<img
                part="attachment-preview"
                class="attachment-preview"
                src=${att.previewUrl}
                alt=${att.alt || att.name || this.t('textAreaImageDefaultAlt')}
              />`
            : nothing}
          <span>${att.name}</span>
          <span class="option-meta">(${formatByteSize(att.size)})</span>
          ${att.status === 'error' && att.error
            ? html`<span class="option-meta">${att.error}</span>`
            : nothing}
          ${isImage && !this.disabled && !this.readOnly
            ? isEditingAlt
              ? html`<span class="attachment-alt-editor">
                  <input
                    type="text"
                    part="attachment-alt-input"
                    class="inline-mini-input"
                    aria-label=${this.t('textAreaAttachmentAltLabel', {
                      name: att.name,
                    })}
                    placeholder=${this.t('textAreaAttachmentAltPlaceholder')}
                    .value=${this.altDraftText}
                    @input=${(e: Event) => {
                      this.altDraftText = (e.target as HTMLInputElement).value;
                    }}
                    @keydown=${(e: KeyboardEvent) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        this.setAttachmentAlt(att.id, this.altDraftText);
                      } else if (e.key === 'Escape') {
                        e.preventDefault();
                        this.editingAltAttachmentId = null;
                      }
                    }}
                  />
                  <button
                    type="button"
                    class="action-btn"
                    @click=${() =>
                      this.setAttachmentAlt(att.id, this.altDraftText)}
                  >
                    ✓
                  </button>
                </span>`
              : html`<button
                  type="button"
                  part="attachment-alt-button"
                  class="action-btn"
                  aria-label=${this.t('textAreaAttachmentAltLabel', {
                    name: att.name,
                  })}
                  @click=${() => {
                    this.editingAltAttachmentId = att.id;
                    this.altDraftText = att.alt ?? '';
                  }}
                >
                  ${this.t('textAreaAttachmentAltButton')}
                </button>`
            : nothing}
          ${!this.disabled && !this.readOnly
            ? html`<button
                type="button"
                class="action-btn"
                aria-label=${this.t('textAreaRemoveAttachment', {
                  name: att.name,
                })}
                @click=${() => this.removeAttachment(att.id)}
              >
                ×
              </button>`
            : nothing}
        </span>`;
      })}
    </div>`;
  }

  private renderDraftBanner() {
    if (this.draftBannerState === 'none') return nothing;
    const isConflict = this.draftBannerState === 'conflict';
    const timeStr = new Intl.DateTimeFormat(this.activeLocale(), {
      hour: 'numeric',
      minute: '2-digit',
    }).format(
      new Date(
        this.draftConflictRecord?.updatedAt ??
          this.internalSavedAt ??
          this.now(),
      ),
    );
    return html`<div part="draft-bar" class="draft-bar" role="status">
      <span>
        ${isConflict
          ? this.t('textAreaDraftConflictBanner')
          : this.t('textAreaDraftRestoredBanner', { time: timeStr })}
      </span>
      <span class="draft-bar-actions">
        ${isConflict
          ? html`<button
              type="button"
              part="draft-restore"
              class="tool-btn"
              @click=${() => void this.restoreDraft()}
            >
              ${this.t('textAreaDraftRestoreButton')}
            </button>`
          : nothing}
        <button
          type="button"
          part="draft-clear"
          class="tool-btn"
          @click=${() => void this.clearDraft()}
        >
          ${this.t('textAreaDraftClearButton')}
        </button>
      </span>
    </div>`;
  }

  private renderCollaboratorsStrip() {
    if (!this.cursors || this.cursors.length === 0) return nothing;
    return html`<div
      part="collaborators"
      class="collaborators-strip"
      role="status"
      aria-label=${this.t('textAreaCollaboratorsLabel')}
    >
      ${this.cursors.map(
        (cursor) => html`<span class="collaborator-badge">
          <span
            class=${`collaborator-dot tone-${cursor.tone ?? 'primary'}`}
            aria-hidden="true"
          ></span>
          <span>${cursor.name}</span>
        </span>`,
      )}
    </div>`;
  }

  private renderRemoteCursorsLayer(
    backdropStyles: string,
    wrapMode: string,
    strictCsp = false,
  ) {
    if (!this.cursors || this.cursors.length === 0) return nothing;
    const segments = buildRemoteCursorSegments(this.value, this.cursors);
    return html`<div
      part="remote-cursors"
      class=${`backdrop is-cursors ${wrapMode === 'off' ? 'wrap-off' : ''}`}
      style=${strictCsp ? nothing : backdropStyles}
      aria-hidden="true"
    >
      ${segments.map((seg) => {
        const cursorFlags = seg.cursors.map(
          (c) => html`<span
            part="remote-cursor"
            class=${`remote-cursor tone-${c.tone ?? 'primary'}`}
            data-cursor-id=${c.id}
            ><span class="remote-cursor-label">${c.name}</span></span
          >`,
        );
        const textNode =
          seg.selectedBy.length > 0 && seg.text
            ? html`<span
                class=${`remote-selection tone-${seg.selectedBy[0]!.tone ?? 'primary'}`}
                >${seg.text}</span
              >`
            : seg.text;
        return html`${cursorFlags}${textNode}`;
      })}${this.value.endsWith('\n') ? '\u200b' : ''}
    </div>`;
  }

  private renderAnnotationsSection() {
    if (!this.annotationComposerOpen && this.annotations.length === 0) {
      return nothing;
    }
    const active = this.annotations.find(
      (a) => a.id === this.activeAnnotationId,
    );
    return html`<div class="panel-section">
      ${this.annotationComposerOpen
        ? html`<div part="annotation-composer" class="annotation-thread">
            <input
              type="text"
              class="inline-mini-input"
              placeholder=${this.t('textAreaAnnotationPlaceholder')}
              aria-label=${this.t('textAreaAnnotationPlaceholder')}
              .value=${this.annotationComposerText}
              @input=${(e: Event) => {
                this.annotationComposerText = (
                  e.target as HTMLInputElement
                ).value;
              }}
              @keydown=${(e: KeyboardEvent) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  this.addAnnotation({ body: this.annotationComposerText });
                } else if (e.key === 'Escape') {
                  e.preventDefault();
                  this.annotationComposerOpen = false;
                }
              }}
            />
            <div class="draft-bar-actions">
              <button
                type="button"
                class="tool-btn"
                @click=${() =>
                  this.addAnnotation({ body: this.annotationComposerText })}
              >
                ${this.t('textAreaAnnotationSubmit')}
              </button>
              <button
                type="button"
                class="tool-btn"
                @click=${() => {
                  this.annotationComposerOpen = false;
                }}
              >
                ${this.t('textAreaAnnotationCancel')}
              </button>
            </div>
          </div>`
        : nothing}
      ${this.annotations.length > 0
        ? html`<div
            part="annotation-markers"
            class="annotation-markers"
            role="list"
            aria-label=${this.t('textAreaAnnotationsLabel')}
          >
            ${this.annotations.map((ann) => {
              const isOpen = this.activeAnnotationId === ann.id;
              const quote =
                ann.quote ||
                this.value.slice(ann.start, ann.end) ||
                '...';
              return html`<button
                type="button"
                role="listitem"
                part="annotation-marker"
                class=${`annotation-marker ${isOpen ? 'is-active' : ''} ${
                  ann.resolved ? 'is-resolved' : ''
                }`}
                aria-expanded=${isOpen ? 'true' : 'false'}
                aria-label=${this.t('textAreaAnnotationMarkerLabel', {
                  quote,
                  body: ann.body,
                })}
                @click=${() =>
                  this.openAnnotation(isOpen ? null : ann.id)}
              >
                <span>“${quote.slice(0, 24)}”</span>
                <span>${ann.body.slice(0, 28)}</span>
                ${ann.replies && ann.replies.length > 0
                  ? html`<span class="option-meta">(${ann.replies.length})</span>`
                  : nothing}
              </button>`;
            })}
          </div>`
        : nothing}
      ${active
        ? html`<div
            part="annotation-thread"
            class="annotation-thread"
            role="region"
            aria-label=${this.t('textAreaAnnotationsLabel')}
            @keydown=${(e: KeyboardEvent) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                this.openAnnotation(null);
              }
            }}
          >
            <div class="panel-header">
              <span>${active.author ?? this.t('textAreaAnnotationsLabel')}</span>
              <span class="draft-bar-actions">
                <button
                  type="button"
                  class="tool-btn"
                  @click=${() =>
                    this.resolveAnnotation(active.id, !active.resolved)}
                >
                  ${active.resolved
                    ? this.t('textAreaAnnotationReopen')
                    : this.t('textAreaAnnotationResolve')}
                </button>
                <button
                  type="button"
                  class="tool-btn"
                  aria-label=${this.t('textAreaAnnotationClose')}
                  @click=${() => this.openAnnotation(null)}
                >
                  ×
                </button>
              </span>
            </div>
            ${active.quote
              ? html`<blockquote class="annotation-quote">
                  ${active.quote}
                </blockquote>`
              : nothing}
            <div>${active.body}</div>
            ${(active.replies ?? []).map(
              (rep) => html`<div part="annotation-reply" class="annotation-reply">
                ${rep.author ? html`<strong>${rep.author}: </strong>` : nothing}
                <span>${rep.body}</span>
              </div>`,
            )}
            ${!this.disabled && !this.readOnly
              ? html`<div class="draft-bar-actions">
                  <input
                    type="text"
                    part="annotation-reply-input"
                    class="inline-mini-input"
                    placeholder=${this.t('textAreaAnnotationReplyPlaceholder')}
                    aria-label=${this.t('textAreaAnnotationReplyPlaceholder')}
                    .value=${this.annotationReplyText}
                    @input=${(e: Event) => {
                      this.annotationReplyText = (
                        e.target as HTMLInputElement
                      ).value;
                    }}
                    @keydown=${(e: KeyboardEvent) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        this.replyToAnnotation(
                          active.id,
                          this.annotationReplyText,
                        );
                      }
                    }}
                  />
                  <button
                    type="button"
                    class="tool-btn"
                    @click=${() =>
                      this.replyToAnnotation(
                        active.id,
                        this.annotationReplyText,
                      )}
                  >
                    ${this.t('textAreaAnnotationReplySubmit')}
                  </button>
                </div>`
              : nothing}
          </div>`
        : nothing}
    </div>`;
  }

  private renderVersionsPanel() {
    if (!this.versionsOpen) return nothing;
    const selectedId =
      this.selectedVersionId ?? this.versions.at(-1)?.id ?? undefined;
    const activeDiff =
      selectedId !== undefined ? this.diff(selectedId, this.value) : undefined;
    return html`<div
      part="versions-panel"
      class="panel-section"
      role="region"
      aria-label=${this.t('textAreaVersionsLabel')}
    >
      <div class="panel-header">
        <span>${this.t('textAreaVersionsLabel')}</span>
        <span class="draft-bar-actions">
          ${!this.disabled && !this.readOnly
            ? html`<button
                type="button"
                class="tool-btn"
                @click=${() => this.saveVersion()}
              >
                ${this.t('textAreaVersionsSave')}
              </button>`
            : nothing}
          <button
            type="button"
            class="tool-btn"
            aria-label=${this.t('textAreaVersionsClose')}
            @click=${() => this.closeVersions()}
          >
            ×
          </button>
        </span>
      </div>
      ${this.versions.length === 0
        ? html`<p class="option-meta">${this.t('textAreaVersionsEmpty')}</p>`
        : html`<div part="versions-list" class="versions-list" role="list">
            ${this.versions.map((ver) => {
              const timeStr =
                this.formatDateValue(
                  ver.timestamp,
                  this.dateFormat ?? {
                    hour: 'numeric',
                    minute: '2-digit',
                    second: '2-digit',
                  },
                ) ?? String(ver.timestamp);
              return html`<div class="version-row" role="listitem">
                <span>${ver.label || timeStr}</span>
                <span class="draft-bar-actions">
                  <button
                    type="button"
                    class="tool-btn"
                    @click=${() => {
                      this.selectedVersionId = ver.id;
                    }}
                  >
                    ${this.t('textAreaVersionsCompare')}
                  </button>
                  ${!this.disabled && !this.readOnly
                    ? html`<button
                        type="button"
                        class="tool-btn"
                        @click=${() => this.restoreVersion(ver.id)}
                      >
                        ${this.t('textAreaVersionsRestore')}
                      </button>`
                    : nothing}
                </span>
              </div>`;
            })}
          </div>`}
      ${activeDiff
        ? html`<div
            part="diff-view"
            class="diff-view"
            aria-label=${activeDiff.summary}
          >
            <div part="diff-summary" class="option-meta">
              ${activeDiff.summary}
            </div>
            <div>
              ${activeDiff.chunks.map((chunk) =>
                chunk.kind === 'insert'
                  ? html`<ins
                      aria-label=${this.t('textAreaDiffAddedLabel', {
                        text: chunk.text,
                      })}
                      >${chunk.text}</ins
                    >`
                  : chunk.kind === 'delete'
                    ? html`<del
                        aria-label=${this.t('textAreaDiffRemovedLabel', {
                          text: chunk.text,
                        })}
                        >${chunk.text}</del
                      >`
                    : html`<span>${chunk.text}</span>`,
              )}
            </div>
          </div>`
        : nothing}
    </div>`;
  }

  private renderTransformPreview() {
    if (
      !this.transformLoading &&
      !this.transformPreview &&
      !this.transformError
    ) {
      return nothing;
    }
    return html`<div
      part="transform-preview"
      class="panel-section"
      role="region"
      aria-label=${this.t('textAreaTransformPreviewTitle')}
    >
      ${this.transformLoading
        ? html`<span class="message message-busy">
            <span class="busy-spinner" aria-hidden="true"></span>
            <span>${this.t('textAreaTransformLoading')}</span>
          </span>`
        : this.transformError
          ? html`<p class="message message-error" role="alert">
              ${this.transformError}
            </p>`
          : this.transformPreview
            ? html`
                <div class="panel-header">
                  <span>
                    ${this.t('textAreaTransformPreviewTitle')}
                    ${this.transformPreview.language
                      ? ` (${this.transformPreview.language})`
                      : ''}
                  </span>
                  <span class="draft-bar-actions">
                    <button
                      type="button"
                      part="transform-apply"
                      class="tool-btn"
                      @click=${() => this.applyTransformPreview()}
                    >
                      ${this.t('textAreaTransformApply')}
                    </button>
                    <button
                      type="button"
                      part="transform-discard"
                      class="tool-btn"
                      @click=${() => this.discardTransformPreview()}
                    >
                      ${this.t('textAreaTransformDiscard')}
                    </button>
                  </span>
                </div>
                <p class="transform-preview-text">
                  ${this.transformPreview.text}
                </p>
              `
            : nothing}
    </div>`;
  }

  private renderRecentValuesMenu() {
    if (!this.recentValuesOpen) return nothing;
    const items = this.getRecentValues();
    return html`<div
      part="recent-values-menu"
      class="recent-values-menu"
      role="menu"
      aria-label=${this.t('textAreaRecentValuesMenuLabel')}
      @keydown=${(e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          this.closeRecentValuesMenu();
          this.focusTextarea(undefined, false);
        }
      }}
    >
      ${items.length === 0
        ? html`<span class="option-meta">
            ${this.t('textAreaRecentValuesEmpty')}
          </span>`
        : items.map(
            (val) => html`<button
              type="button"
              role="menuitem"
              class="recent-value-option"
              title=${val}
              @click=${() => {
                this.recentValuesOpen = false;
                this.commitEditedValue(val, val.length, val.length, 'programmatic', {
                  groupKind: 'discrete',
                });
                this.announce(this.t('textAreaRecentValueSelected'));
                this.emit<WarTextAreaRecentSelectDetail>(
                  'text-area-recent-select',
                  { value: val },
                );
                this.focusTextarea(undefined, false);
              }}
            >
              ${val}
            </button>`,
          )}
      ${this.recentValues === true && items.length > 0
        ? html`<button
            type="button"
            part="recent-values-clear"
            class="tool-btn"
            @click=${() => this.clearRecentValues()}
          >
            ${this.t('textAreaRecentValuesClear')}
          </button>`
        : nothing}
    </div>`;
  }

  private renderSaveIndicator() {
    const state = this.effectiveSaveState();
    if (state === 'idle') return nothing;
    const label = this.formatSaveStateLabel();
    return html`<span
      part="save-indicator"
      class=${`save-indicator state-${state}`}
      role="status"
      aria-live="polite"
    >
      <span>${label}</span>
      ${state === 'error'
        ? html`<button
            type="button"
            part="save-retry"
            class="tool-btn"
            @click=${() => {
              this.emit<WarTextAreaSaveRetryDetail>('text-area-save-retry', {
                value: this.value,
              });
              if (normalizeAutosaveInterval(this.autosave)) {
                void this.saveDraft();
              }
            }}
          >
            ${this.t('textAreaSaveRetry')}
          </button>`
        : nothing}
    </span>`;
  }

  private renderFindBar() {
    if (!this.findOpen) return nothing;
    const countLabel = this.findQuery
      ? this.findMatches.length > 0
        ? this.t('textAreaFindCount', {
            current: this.findCurrentIndex + 1,
            total: this.findMatches.length,
          })
        : this.t('textAreaFindNoMatches')
      : '';

    return html`<div part="find-bar" class="find-bar" role="search">
      <input
        type="search"
        part="find-input"
        class="find-input"
        .value=${this.findQuery}
        placeholder=${this.t('textAreaFindPlaceholder')}
        aria-label=${this.t('textAreaFindPlaceholder')}
        @input=${(e: Event) => {
          this.find((e.target as HTMLInputElement).value);
        }}
        @keydown=${(e: KeyboardEvent) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            if (e.shiftKey) this.findPrevious();
            else this.findNext();
          } else if (e.key === 'Escape') {
            e.preventDefault();
            this.closeFind();
          }
        }}
      />
      ${countLabel
        ? html`<span part="find-count" class="find-count" aria-live="polite"
            >${countLabel}</span
          >`
        : nothing}
      <button
        type="button"
        part="find-prev"
        class="tool-btn"
        aria-label=${this.t('textAreaFindPrevious')}
        ?disabled=${this.findMatches.length === 0}
        @click=${() => this.findPrevious()}
      >
        ↑
      </button>
      <button
        type="button"
        part="find-next"
        class="tool-btn"
        aria-label=${this.t('textAreaFindNext')}
        ?disabled=${this.findMatches.length === 0}
        @click=${() => this.findNext()}
      >
        ↓
      </button>
      <button
        type="button"
        class="tool-btn"
        aria-label=${this.t('textAreaFindCaseSensitive')}
        aria-pressed=${this.findCaseSensitive ? 'true' : 'false'}
        @click=${() => {
          this.findCaseSensitive = !this.findCaseSensitive;
          this.refreshFindMatches(true);
        }}
      >
        Aa
      </button>
      <button
        type="button"
        class="tool-btn"
        aria-label=${this.t('textAreaFindWholeWord')}
        aria-pressed=${this.findWholeWord ? 'true' : 'false'}
        @click=${() => {
          this.findWholeWord = !this.findWholeWord;
          this.refreshFindMatches(true);
        }}
      >
        \\b
      </button>
      ${!this.readOnly
        ? html`<input
              type="text"
              part="replace-input"
              class="find-input"
              .value=${this.findReplaceText}
              placeholder=${this.t('textAreaReplacePlaceholder')}
              aria-label=${this.t('textAreaReplacePlaceholder')}
              @input=${(e: Event) => {
                this.findReplaceText = (e.target as HTMLInputElement).value;
              }}
              @keydown=${(e: KeyboardEvent) => {
                if (e.key === 'Escape') {
                  e.preventDefault();
                  this.closeFind();
                }
              }}
            />
            <button
              type="button"
              part="replace-one"
              class="tool-btn"
              ?disabled=${this.disabled || this.findMatches.length === 0}
              @click=${() => this.replaceNext()}
            >
              ${this.t('textAreaReplaceOne')}
            </button>
            <button
              type="button"
              part="replace-all"
              class="tool-btn"
              ?disabled=${this.disabled || this.findMatches.length === 0}
              @click=${() => this.replaceAll()}
            >
              ${this.t('textAreaReplaceAll')}
            </button>`
        : nothing}
      <button
        type="button"
        class="tool-btn"
        aria-label=${this.t('textAreaFindClose')}
        @click=${() => this.closeFind()}
      >
        ×
      </button>
    </div>`;
  }

  private renderMentionList() {
    if (!this.mentionOpen || this.mentionResults.length === 0) return nothing;
    return html`<div class="popover-panel">
      <ul
        part="mention-list"
        id=${this.mentionListId}
        class="mention-list"
        role="listbox"
        aria-label=${this.t('textAreaSuggestionsLabel')}
      >
        ${this.mentionResults.map((item, idx) => {
          const active = idx === this.mentionActiveIndex;
          return html`<li
            part="mention-option"
            id=${`${this.mentionListId}-opt-${idx}`}
            class="mention-option"
            role="option"
            aria-selected=${active ? 'true' : 'false'}
            @mousedown=${(e: MouseEvent) => e.preventDefault()}
            @click=${() => this.selectMentionItem(item)}
          >
            <span>${item.label}</span>
            ${item.description
              ? html`<span class="option-meta">${item.description}</span>`
              : nothing}
          </li>`;
        })}
      </ul>
    </div>`;
  }

  private renderEmojiPicker() {
    if (!this.emojiPicker || !this.emojiPickerOpen) return nothing;
    const filtered = filterEmojis(this.emojiSearchQuery);
    const toneLabels = [
      this.t('textAreaEmojiSkinToneDefault'),
      this.t('textAreaEmojiSkinTone', { tone: 1 }),
      this.t('textAreaEmojiSkinTone', { tone: 2 }),
      this.t('textAreaEmojiSkinTone', { tone: 3 }),
      this.t('textAreaEmojiSkinTone', { tone: 4 }),
      this.t('textAreaEmojiSkinTone', { tone: 5 }),
    ];

    return html`<div
      part="emoji-picker"
      class="popover-panel"
      role="dialog"
      aria-label=${this.t('textAreaEmojiPickerLabel')}
      @keydown=${(e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          this.emojiPickerOpen = false;
          this.focusTextarea(undefined, false);
        }
      }}
    >
      <div class="emoji-header">
        <input
          type="search"
          part="emoji-search"
          class="find-input"
          .value=${this.emojiSearchQuery}
          placeholder=${this.t('textAreaEmojiSearchPlaceholder')}
          aria-label=${this.t('textAreaEmojiSearchPlaceholder')}
          @input=${(e: Event) => {
            this.emojiSearchQuery = (e.target as HTMLInputElement).value;
          }}
        />
        <div class="emoji-tones" role="group">
          ${EMOJI_SKIN_TONES.map(
            (mod, idx) => html`<button
              type="button"
              class="tool-btn"
              aria-label=${toneLabels[idx]!}
              aria-pressed=${this.emojiSkinTone === idx ? 'true' : 'false'}
              @click=${() => {
                this.emojiSkinTone = idx;
                this.saveEmojiPreferences();
              }}
            >
              ${`👋${mod}`}
            </button>`,
          )}
        </div>
      </div>
      ${this.recentEmojis.length > 0 && !this.emojiSearchQuery.trim()
        ? html`<div part="emoji-recents">
            <p class="emoji-section-label">${this.t('textAreaEmojiRecents')}</p>
            <div class="emoji-grid">
              ${this.recentEmojis.map(
                (char) => html`<button
                  type="button"
                  part="emoji-option"
                  class="emoji-option"
                  aria-label=${char}
                  @click=${() =>
                    this.insertEmojiCharacter(char, char, 'recent')}
                >
                  ${char}
                </button>`,
              )}
            </div>
          </div>`
        : nothing}
      ${filtered.length > 0
        ? html`<div class="emoji-grid">
            ${filtered.map((entry: WarTextAreaEmojiEntry) => {
              const glyph = applySkinTone(entry, this.emojiSkinTone);
              return html`<button
                type="button"
                part="emoji-option"
                class="emoji-option"
                aria-label=${`${entry.name} (${entry.shortcodes[0] ?? ''})`}
                title=${`:${entry.shortcodes[0] ?? ''}:`}
                @click=${() =>
                  this.insertEmojiCharacter(
                    glyph,
                    entry.name,
                    entry.shortcodes[0] ?? '',
                  )}
              >
                ${glyph}
              </button>`;
            })}
          </div>`
        : html`<p class="emoji-section-label">
            ${this.t('textAreaEmojiEmpty')}
          </p>`}
    </div>`;
  }

  private renderSnippetsMenu() {
    if (!this.snippetsMenuOpen || this.snippets.length === 0) return nothing;
    return html`<div
      part="snippets-menu"
      class="popover-panel"
      role="menu"
      aria-label=${this.t('textAreaSnippetsMenuLabel')}
      @keydown=${(e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          this.snippetsMenuOpen = false;
          this.focusTextarea(undefined, false);
        }
      }}
    >
      <div class="snippets-menu">
        ${this.snippets.map(
          (snippet) => html`<button
            type="button"
            part="snippet-option"
            class="snippet-option"
            role="menuitem"
            @click=${() => this.insertSnippet(snippet)}
          >
            <span>${snippet.label}</span>
            ${snippet.shortcut
              ? html`<span class="option-meta">${snippet.shortcut}</span>`
              : nothing}
          </button>`,
        )}
      </div>
    </div>`;
  }

  /** Switches between `'write'` and `'preview'` tabs in comment preview mode. */
  setPreviewMode(mode: WarTextAreaPreviewMode): void {
    if (this.previewMode === mode) return;
    if (mode === 'preview') {
      const ta = this.textareaElement;
      if (ta) {
        this.savedSelection = {
          start: ta.selectionStart,
          end: ta.selectionEnd,
        };
        this.selectionStart = ta.selectionStart;
        this.selectionEnd = ta.selectionEnd;
      }
      this.previewMode = 'preview';
    } else {
      this.previewMode = 'write';
      void this.updateComplete.then(() => {
        const ta = this.textareaElement;
        if (ta && !this.isEffectivelyDisabled) {
          ta.focus();
          const start = this.selectionStart ?? this.value.length;
          const end = this.selectionEnd ?? start;
          this.applySelectionToElement(start, end);
        }
      });
    }
    this.emit<WarTextAreaPreviewChangeDetail>('text-area-preview-change', {
      mode: this.previewMode,
    });
  }

  /** Toggles between `'write'` and `'preview'` tabs. */
  togglePreview(): WarTextAreaPreviewMode {
    const next: WarTextAreaPreviewMode =
      this.previewMode === 'write' ? 'preview' : 'write';
    this.setPreviewMode(next);
    return next;
  }

  /** Inserts an email signature block without duplicating an existing signature. */
  insertSignature(sig = this.signature): boolean {
    if (this.isEffectivelyDisabled || this.readOnly) return false;
    const block = formatEmailSignatureBlock(sig);
    if (!block) return false;
    if (this.value.includes(block)) return false;
    const prefix = this.value.length === 0 ? '\n\n' : this.value.endsWith('\n') ? '\n' : '\n\n';
    const nextValue = `${this.value}${prefix}${block}`;
    const caret = this.value.length === 0 ? 0 : this.value.length;
    this.commitEditedValue(nextValue, caret, caret, 'programmatic', {
      groupKind: 'discrete',
    });
    this.announce(this.t('textAreaEmailSignatureInserted'));
    return true;
  }

  /** Returns the composed email body including quoted reply text when active. */
  getEmailBody(): string {
    const quoted =
      this.includeQuotedReply && this.quotedText.trim()
        ? formatQuotedEmailReply(this.quotedText)
        : '';
    if (!quoted) return this.value;
    if (!this.value.trim()) return quoted;
    return `${this.value}\n\n${quoted}`;
  }

  /** Returns the combined review structure (`{ rating, tags, text, complete }`). */
  getReviewValue(): WarTextAreaReviewValue {
    const minLen = normalizeNonNegativeLimit(this.minLength) ?? 20;
    const chars = countText(
      this.value,
      normalizeCountMode(this.countMode),
      this.activeLocale(),
    );
    return {
      rating: this.rating,
      tags: [...this.selectedTags],
      text: this.value,
      complete:
        this.rating > 0 &&
        this.value.trim().length > 0 &&
        chars >= minLen,
    };
  }

  /** Derives note title, summary, and full body according to `deriveTitle` rules. */
  getNoteParts(): WarTextAreaNoteParts {
    try {
      return deriveNoteParts(
        this.value,
        this.deriveTitle === true ? undefined : this.deriveTitle || undefined,
        this.t('textAreaNoteUntitled'),
      );
    } catch (err) {
      this.captureBoundaryError('deriveTitle', err);
      return {
        title: this.t('textAreaNoteUntitled'),
        summary: '',
        body: this.value,
      };
    }
  }

  /** Returns a map of all configured language codes to their current translated text. */
  getTranslations(): Record<string, string> {
    const items = normalizeLanguageItems(this.languages);
    const result: Record<string, string> = {};
    for (const item of items) {
      result[item.code] = this.internalTranslations[item.code] ?? '';
    }
    for (const [k, v] of Object.entries(this.internalTranslations)) {
      if (!(k in result)) result[k] = v;
    }
    return result;
  }

  /** Replaces the multi-language translation map and updates the active language text. */
  setTranslations(map: Record<string, string>): void {
    const items = normalizeLanguageItems(this.languages);
    this.internalTranslations = { ...map };
    this.translations = { ...map };
    const active = this.resolveActiveLanguageCode(items);
    if (active) {
      const nextVal = this.internalTranslations[active] ?? '';
      this.pendingInternalValue = nextVal;
      this.value = nextVal;
      this.committedValue = nextVal;
      const ta = this.textareaElement;
      if (ta) ta.value = nextVal;
      this.syncFormValue();
    }
    this.emitTranslationsChanged(items, active);
  }

  /** Switches the active language tab in multi-language mode. */
  selectLanguage(code: string): boolean {
    const items = normalizeLanguageItems(this.languages);
    if (!items.some((item) => item.code === code)) return false;
    const prev = this.resolveActiveLanguageCode(items);
    if (prev) {
      this.internalTranslations = {
        ...this.internalTranslations,
        [prev]: this.value,
      };
    }
    this.activeLanguage = code;
    const nextVal = this.internalTranslations[code] ?? '';
    this.pendingInternalValue = nextVal;
    this.value = nextVal;
    this.committedValue = nextVal;
    const ta = this.textareaElement;
    if (ta) ta.value = nextVal;
    this.syncFormValue();
    this.syncHostFlags();
    if (prev !== code) {
      this.emit<WarTextAreaLanguageChangeDetail>('text-area-language-change', {
        language: code,
        previousLanguage: prev,
      });
    }
    this.emitTranslationsChanged(items, code);
    return true;
  }

  /** Returns detected `http(s)` / `www.` links in the current text (useful in bio mode). */
  getDetectedLinks(): readonly string[] {
    return parseBioSegments(this.value)
      .filter((seg) => seg.kind === 'link' && Boolean(seg.href))
      .map((seg) => seg.href!);
  }

  /** Switches `pattern="inline"` into active editing mode. */
  enterInlineEdit(): boolean {
    if (this.isEffectivelyDisabled || this.readOnly) return false;
    if (this.editing) return true;
    this.inlineOriginalValue = this.value;
    this.inlinePendingFocusTextarea = true;
    this.editing = true;
    this.announce(this.t('textAreaInlineEditingAnnounce'));
    return true;
  }

  /** Validates and saves the current value in `pattern="inline"` mode. */
  saveInlineEdit(returnFocusToDisplay = true): boolean {
    if (!this.editing) return false;
    if (!this.reportValidity()) {
      return false;
    }
    const previousValue = this.inlineOriginalValue;
    this.editing = false;
    this.inlineOriginalValue = this.value;
    this.emit<WarTextAreaInlineSaveDetail>('text-area-inline-save', {
      value: this.value,
      previousValue,
    });
    this.announce(this.t('textAreaInlineSavedAnnounce'));
    if (returnFocusToDisplay) {
      void this.updateComplete.then(() => {
        this.shadowRoot
          ?.querySelector<HTMLElement>('[part="inline-display"]')
          ?.focus();
      });
    }
    return true;
  }

  /** Cancels editing in `pattern="inline"` mode and restores the pre-edit value. */
  cancelInlineEdit(returnFocusToDisplay = true): void {
    const original = this.inlineOriginalValue;
    this.reported = false;
    this.pendingInternalValue = original;
    this.value = original;
    this.committedValue = original;
    const ta = this.textareaElement;
    if (ta) ta.value = original;
    this.syncFormValue();
    this.syncHostFlags();
    this.editing = false;
    this.emit<WarTextAreaInlineCancelDetail>('text-area-inline-cancel', {
      value: original,
    });
    this.announce(this.t('textAreaInlineCanceledAnnounce'));
    if (returnFocusToDisplay) {
      void this.updateComplete.then(() => {
        this.shadowRoot
          ?.querySelector<HTMLElement>('[part="inline-display"]')
          ?.focus();
      });
    }
  }

  /** Returns the structured payload for form `submitAs="json"` or host inspection. */
  getStructuredValue(): unknown {
    if (this.pattern === 'review') return this.getReviewValue();
    if (normalizeLanguageItems(this.languages).length > 0) {
      return this.getTranslations();
    }
    if (this.pattern === 'note' || Boolean(this.deriveTitle)) {
      return this.getNoteParts();
    }
    return { value: this.value };
  }

  /** Returns a full debug/testing snapshot of the current control state. */
  getState(): WarTextAreaDebugState {
    const validation = this.computeValidationState();
    const range = this.getActiveSelectionRange();
    const langItems = normalizeLanguageItems(this.languages);
    const activeLang =
      langItems.length > 0
        ? this.resolveActiveLanguageCode(langItems)
        : undefined;
    const summary = this.getLargeDataSummary();
    return {
      value: this.value,
      defaultValue: safeString(this.defaultValue) ?? '',
      selectionStart: range.start,
      selectionEnd: range.end,
      selectedText: this.value.slice(range.start, range.end),
      charCount: validation.charCount,
      wordCount: countWords(this.value, this.activeLocale()),
      lineCount: countLines(this.value),
      focused: this.focused,
      disabled: this.isEffectivelyDisabled,
      readOnly: this.readOnly,
      valid: validation.valid,
      validating: this.validating,
      dirty: this.dirty,
      pristine: this.pristine,
      touched: this.touched,
      errors: validation.ruleErrors,
      warnings: validation.warnings,
      pattern: this.pattern,
      loading: this.loading,
      invalid: this.invalid || Boolean(this.invalidDataReasonState),
      hasError: this.boundaryErrorState.hasError,
      paused: this.paused,
      eventCount: this.eventLogEntries.length,
      containerTier:
        normalizeResizeMode(this.resizeMode) === 'compact'
          ? 'compact'
          : this.containerTierState,
      summarized: summary.summarized,
      ...(activeLang ? { activeLanguage: activeLang } : {}),
      ...(this.pattern === 'inline' ? { editing: this.editing } : {}),
    };
  }

  private resolveActiveLanguageCode(
    items: readonly WarTextAreaLanguageItem[],
  ): string {
    if (items.length === 0) return '';
    if (
      this.activeLanguage &&
      items.some((item) => item.code === this.activeLanguage)
    ) {
      return this.activeLanguage;
    }
    return items[0]!.code;
  }

  private syncActiveLanguageTranslation(nextValue: string): void {
    const items = normalizeLanguageItems(this.languages);
    if (items.length === 0) return;
    const active = this.resolveActiveLanguageCode(items);
    if (!active) return;
    this.internalTranslations = {
      ...this.internalTranslations,
      [active]: nextValue,
    };
    this.emitTranslationsChanged(items, active);
  }

  private emitTranslationsChanged(
    items: readonly WarTextAreaLanguageItem[],
    activeLanguage: string,
  ): void {
    const translations = this.getTranslations();
    const completedCount = items.filter(
      (item) => (translations[item.code] ?? '').trim().length > 0,
    ).length;
    this.emit<WarTextAreaTranslationsChangeDetail>(
      'text-area-translations-change',
      {
        activeLanguage,
        translations,
        completedCount,
        totalCount: items.length,
      },
    );
  }

  private resolveTicketPrompts(): readonly WarTextAreaPromptStatus[] {
    const source: readonly WarTextAreaPromptItem[] =
      Array.isArray(this.prompts) && this.prompts.length > 0
        ? this.prompts
        : [
            {
              id: 'steps',
              label: this.t('textAreaPromptSteps'),
              snippet: `## ${this.t('textAreaPromptSteps')}\n1. `,
              keywords: ['steps', 'reproduce', 'pasos', 'reproducir'],
            },
            {
              id: 'expected',
              label: this.t('textAreaPromptExpected'),
              snippet: `## ${this.t('textAreaPromptExpected')}\n`,
              keywords: ['expected', 'esperado'],
            },
            {
              id: 'actual',
              label: this.t('textAreaPromptActual'),
              snippet: `## ${this.t('textAreaPromptActual')}\n`,
              keywords: ['actual', 'observed', 'resultado actual'],
            },
            {
              id: 'env',
              label: this.t('textAreaPromptEnvironment'),
              snippet: `## ${this.t('textAreaPromptEnvironment')}\n`,
              keywords: ['environment', 'browser', 'os', 'entorno'],
            },
          ];
    return evaluateTicketPrompts(this.value, source);
  }

  private insertPromptSnippet(item: WarTextAreaPromptItem): void {
    if (this.isEffectivelyDisabled || this.readOnly) return;
    const snippet = item.snippet || `## ${item.label}\n`;
    const prefix =
      this.value.length === 0
        ? ''
        : this.value.endsWith('\n')
          ? '\n'
          : '\n\n';
    const nextText = `${this.value}${prefix}${snippet}`;
    const caret = nextText.length;
    this.commitEditedValue(nextText, caret, caret, 'programmatic', {
      groupKind: 'discrete',
    });
    this.focusTextarea(undefined, false);
  }

  private syncCommentPreviewDom(isCommentPreview: boolean): void {
    const previewEl = this.shadowRoot?.querySelector<HTMLElement>(
      '[part="comment-preview"]',
    );
    if (!previewEl || !isCommentPreview || this.previewMode !== 'preview') {
      this.lastPreviewRenderKey = '';
      return;
    }
    const renderKey = `${this.value}|${typeof this.preview}`;
    if (renderKey === this.lastPreviewRenderKey) return;
    this.lastPreviewRenderKey = renderKey;
    const doc = this.ownerDocument;
    if (!this.value.trim()) {
      const empty = doc.createElement('p');
      empty.className = 'option-meta';
      empty.textContent = this.t('textAreaPreviewEmpty');
      this.lastGoodPreviewNode = empty;
      previewEl.replaceChildren(empty);
      return;
    }
    if (typeof this.preview === 'function') {
      try {
        const hostOutput = this.preview(this.value);
        const safeNode = sanitizePreviewContent(hostOutput, doc);
        this.lastGoodPreviewNode = safeNode.cloneNode(true);
        previewEl.replaceChildren(safeNode);
      } catch (err) {
        this.captureBoundaryError('preview', err);
        if (this.lastGoodPreviewNode) {
          previewEl.replaceChildren(this.lastGoodPreviewNode.cloneNode(true));
        }
      }
      return;
    }
    const fallbackNode = renderSafeMarkdownPreview(this.value, doc);
    this.lastGoodPreviewNode = fallbackNode.cloneNode(true);
    previewEl.replaceChildren(fallbackNode);
  }

  private syncPatternChangeNotifications(changed: PropertyValues<this>): void {
    if (this.pattern === 'sms') {
      const analysis = analyzeSmsText(this.value, this.smsRules);
      const key = `${analysis.encoding}:${analysis.segments}:${analysis.remaining}`;
      if (key !== this.lastSmsKey) {
        const prevEncoding = this.lastSmsKey.split(':')[0];
        this.lastSmsKey = key;
        if (
          prevEncoding === 'gsm7' &&
          analysis.encoding === 'ucs2' &&
          analysis.encodingSwitched
        ) {
          this.announce(
            this.t('textAreaSmsEncodingWarning', {
              limit: analysis.singleLimit,
            }),
          );
        }
        this.emit<WarTextAreaSmsChangeDetail>('text-area-sms-change', {
          analysis,
        });
      }
    }

    if (this.pattern === 'note' || Boolean(this.deriveTitle)) {
      const parts = this.getNoteParts();
      const key = `${parts.title}\0${parts.summary}`;
      if (key !== this.lastNoteKey) {
        this.lastNoteKey = key;
        this.emit<WarTextAreaNoteChangeDetail>('text-area-note-change', parts);
      }
    }

    if (
      this.pattern === 'review' &&
      (changed.has('value') ||
        changed.has('rating') ||
        changed.has('selectedTags') ||
        changed.has('pattern'))
    ) {
      const review = this.getReviewValue();
      const key = `${review.rating}|${review.tags.join(',')}|${review.text}`;
      if (key !== this.lastReviewKey) {
        this.lastReviewKey = key;
        this.emit<WarTextAreaReviewChangeDetail>(
          'text-area-review-change',
          review,
        );
      }
    }
  }

  private renderCommentTabs(isCommentPreview: boolean) {
    if (!isCommentPreview) return nothing;
    return html`<div
      part="pattern-tabs"
      class="pattern-tabs"
      role="tablist"
      aria-label=${this.t('textAreaPreviewRegion')}
      @keydown=${(e: KeyboardEvent) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          const next = this.togglePreview();
          void this.updateComplete.then(() => {
            const id =
              next === 'write'
                ? this.commentWriteTabId
                : this.commentPreviewTabId;
            this.shadowRoot?.getElementById(id)?.focus();
          });
        }
      }}
    >
      <div class="tab-strip">
        <button
          type="button"
          id=${this.commentWriteTabId}
          role="tab"
          class="pattern-tab"
          aria-selected=${this.previewMode === 'write' ? 'true' : 'false'}
          tabindex=${this.previewMode === 'write' ? '0' : '-1'}
          @click=${() => this.setPreviewMode('write')}
        >
          ${this.t('textAreaTabWrite')}
        </button>
        <button
          type="button"
          id=${this.commentPreviewTabId}
          role="tab"
          class="pattern-tab"
          aria-selected=${this.previewMode === 'preview' ? 'true' : 'false'}
          aria-controls=${this.commentPreviewId}
          tabindex=${this.previewMode === 'preview' ? '0' : '-1'}
          @click=${() => this.setPreviewMode('preview')}
        >
          ${this.t('textAreaTabPreview')}
        </button>
      </div>
    </div>`;
  }

  private renderCommentPreview(isCommentPreview: boolean) {
    if (!isCommentPreview || this.previewMode !== 'preview') return nothing;
    return html`<div
      part="comment-preview"
      id=${this.commentPreviewId}
      class="comment-preview"
      role="tabpanel"
      aria-labelledby=${this.commentPreviewTabId}
      tabindex="0"
    ></div>`;
  }

  private renderTicketPrompts(isTicket: boolean) {
    if (!isTicket && (!Array.isArray(this.prompts) || this.prompts.length === 0)) {
      return nothing;
    }
    const items = this.resolveTicketPrompts();
    return html`<div
      part="ticket-prompts"
      id=${this.promptsId}
      class="ticket-prompts"
      role="region"
      aria-label=${this.t('textAreaPromptsLabel')}
    >
      ${items.map(
        (item) => html`<button
          type="button"
          class=${`prompt-chip ${item.done ? 'is-done' : ''}`}
          aria-label=${this.t(
            item.done ? 'textAreaPromptCompleted' : 'textAreaPromptPending',
            { label: item.label },
          )}
          aria-pressed=${item.done ? 'true' : 'false'}
          ?disabled=${this.isEffectivelyDisabled || this.readOnly}
          title=${item.hint ?? nothing}
          @click=${() => this.insertPromptSnippet(item)}
        >
          <span aria-hidden="true">${item.done ? '✓' : '○'}</span>
          <span>${item.label}</span>
        </button>`,
      )}
    </div>`;
  }

  private renderSmsStatus() {
    if (this.pattern !== 'sms') return nothing;
    const analysis = analyzeSmsText(this.value, this.smsRules);
    const encLabel = analysis.encoding === 'gsm7' ? 'GSM-7' : 'UCS-2';
    return html`<div
      part="sms-status"
      id=${this.smsStatusId}
      class="sms-bar"
      role="status"
      aria-live="polite"
    >
      <span>
        ${encLabel} ·
        ${this.t('textAreaSmsSegments', { count: analysis.segments })} ·
        ${this.t('textAreaSmsRemaining', { remaining: analysis.remaining })}
      </span>
      ${analysis.encodingSwitched
        ? html`<span part="sms-warning" class="sms-warning">
            ${this.t('textAreaSmsEncodingWarning', {
              limit: analysis.singleLimit,
            })}
          </span>`
        : nothing}
    </div>`;
  }

  private renderEmailControls() {
    if (this.pattern !== 'email') return nothing;
    const hasQuoted = Boolean(this.quotedText.trim());
    const hasSig = Boolean(this.signature.trim());
    if (!hasQuoted && !hasSig) return nothing;
    return html`<div part="email-bar" class="email-bar">
      <div class="tab-strip">
        ${hasSig
          ? html`<button
              type="button"
              part="email-signature-btn"
              class="tool-btn"
              ?disabled=${this.isEffectivelyDisabled || this.readOnly}
              @click=${() => this.insertSignature()}
            >
              ${this.t('textAreaEmailInsertSignature')}
            </button>`
          : nothing}
        ${hasQuoted
          ? html`<button
              type="button"
              class="tool-btn"
              aria-expanded=${this.includeQuotedReply ? 'true' : 'false'}
              @click=${() => {
                this.includeQuotedReply = !this.includeQuotedReply;
              }}
            >
              ${this.t('textAreaEmailQuotedToggle')}
            </button>`
          : nothing}
      </div>
      ${hasQuoted && this.includeQuotedReply
        ? html`<div part="email-quoted" class="email-quoted">
            <pre>${formatQuotedEmailReply(this.quotedText)}</pre>
          </div>`
        : nothing}
    </div>`;
  }

  private renderReviewControls() {
    if (this.pattern !== 'review') return nothing;
    const maxStars = normalizePositiveLimit(this.maxRating) ?? 5;
    const tags =
      this.reviewTags.length > 0
        ? this.reviewTags
        : [
            this.t('textAreaReviewTagQuality'),
            this.t('textAreaReviewTagValue'),
            this.t('textAreaReviewTagEasyToUse'),
            this.t('textAreaReviewTagSupport'),
          ];
    const minLen = normalizeNonNegativeLimit(this.minLength) ?? 20;
    const chars = countText(
      this.value,
      normalizeCountMode(this.countMode),
      this.activeLocale(),
    );
    const remaining = Math.max(0, minLen - chars);

    return html`<div part="review-controls" class="review-controls">
      <div
        class="review-stars"
        role="radiogroup"
        aria-label=${this.t('textAreaReviewRatingLabel')}
      >
        ${Array.from({ length: maxStars }, (_, idx) => {
          const star = idx + 1;
          const active = star <= this.rating;
          return html`<button
            type="button"
            class=${`review-star ${active ? 'is-active' : ''}`}
            role="radio"
            aria-checked=${this.rating === star ? 'true' : 'false'}
            aria-label=${this.t('textAreaReviewStarLabel', {
              stars: star,
              max: maxStars,
            })}
            ?disabled=${this.isEffectivelyDisabled || this.readOnly}
            @click=${() => {
              this.rating = this.rating === star ? 0 : star;
            }}
          >
            ${active ? '★' : '☆'}
          </button>`;
        })}
      </div>
      <div
        class="review-tags"
        role="group"
        aria-label=${this.t('textAreaReviewTagsLabel')}
      >
        ${tags.map((tag) => {
          const pressed = this.selectedTags.includes(tag);
          return html`<button
            type="button"
            class="review-tag"
            aria-pressed=${pressed ? 'true' : 'false'}
            ?disabled=${this.isEffectivelyDisabled || this.readOnly}
            @click=${() => {
              this.selectedTags = pressed
                ? this.selectedTags.filter((t) => t !== tag)
                : [...this.selectedTags, tag];
            }}
          >
            ${tag}
          </button>`;
        })}
      </div>
      ${minLen > 0
        ? html`<span id=${this.reviewHintId} class="option-meta">
            ${remaining > 0
              ? this.t('textAreaReviewMinHint', { remaining })
              : this.t('textAreaReviewMinMet')}
          </span>`
        : nothing}
    </div>`;
  }

  private renderNotePreview() {
    if (this.pattern !== 'note' && !this.deriveTitle) return nothing;
    if (this.deriveTitle === false) return nothing;
    const parts = this.getNoteParts();
    return html`<div
      part="note-preview"
      id=${this.notePreviewId}
      class="note-preview"
      role="region"
      aria-label=${this.t('textAreaNotePreviewLabel', { title: parts.title })}
    >
      <span part="note-title" class="note-title">${parts.title}</span>
      ${parts.summary
        ? html`<span part="note-summary" class="note-summary"
            >${parts.summary}</span
          >`
        : nothing}
    </div>`;
  }

  private renderLanguageTabs() {
    const items = normalizeLanguageItems(this.languages);
    if (items.length === 0) return nothing;
    const active = this.resolveActiveLanguageCode(items);
    const translations = this.getTranslations();
    const completed = items.filter(
      (item) => (translations[item.code] ?? '').trim().length > 0,
    ).length;

    return html`<div part="language-tabs" class="pattern-tabs">
      <div
        class="tab-strip"
        role="tablist"
        aria-label=${this.t('textAreaLanguagesLabel')}
        @keydown=${(e: KeyboardEvent) => {
          const idx = items.findIndex((it) => it.code === active);
          if (idx === -1) return;
          let nextIdx = -1;
          const isRtl = this.resolvedDirection === 'rtl';
          if (e.key === 'ArrowRight') {
            nextIdx = isRtl
              ? (idx - 1 + items.length) % items.length
              : (idx + 1) % items.length;
          } else if (e.key === 'ArrowLeft') {
            nextIdx = isRtl
              ? (idx + 1) % items.length
              : (idx - 1 + items.length) % items.length;
          } else if (e.key === 'Home') nextIdx = 0;
          else if (e.key === 'End') nextIdx = items.length - 1;
          if (nextIdx >= 0) {
            e.preventDefault();
            const target = items[nextIdx]!;
            this.selectLanguage(target.code);
            void this.updateComplete.then(() => {
              this.shadowRoot
                ?.querySelector<HTMLElement>(
                  `[data-lang-code="${target.code}"]`,
                )
                ?.focus();
            });
          }
        }}
      >
        ${items.map((item) => {
          const selected = item.code === active;
          const filled = (translations[item.code] ?? '').trim().length > 0;
          return html`<button
            type="button"
            role="tab"
            class="pattern-tab"
            data-lang-code=${item.code}
            aria-selected=${selected ? 'true' : 'false'}
            tabindex=${selected ? '0' : '-1'}
            @click=${() => this.selectLanguage(item.code)}
          >
            <span
              class=${`lang-dot ${filled ? 'is-filled' : ''}`}
              aria-hidden="true"
            ></span>
            <span>${item.label}</span>
          </button>`;
        })}
      </div>
      <span class="option-meta">
        ${this.t('textAreaLanguagesCompleteness', {
          completed,
          total: items.length,
        })}
      </span>
    </div>`;
  }

  private renderBioPreview() {
    if (this.pattern !== 'bio') return nothing;
    const segments = parseBioSegments(this.value);
    return html`<div
      part="bio-preview"
      id=${this.bioPreviewId}
      class="bio-preview"
      role="region"
      aria-label=${this.t('textAreaBioPreviewLabel')}
    >
      <p class="bio-preview-body">
        ${segments.length === 0
          ? html`<span class="option-meta"
              >${this.t('textAreaBioPreviewEmpty')}</span
            >`
          : segments.map((seg) =>
              seg.kind === 'link' && seg.href
                ? html`<a
                    class="bio-link"
                    href=${seg.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    >${seg.text}</a
                  >`
                : seg.kind === 'mention' || seg.kind === 'hashtag'
                  ? html`<span class="bio-token">${seg.text}</span>`
                  : seg.text,
            )}
      </p>
    </div>`;
  }

  private renderInlineDisplay(isInlineDisplay: boolean) {
    if (!isInlineDisplay) return nothing;
    const hasValue = this.value.length > 0;
    const displayLabel = hasValue
      ? this.value
      : this.emptyText || this.placeholder || this.t('textAreaInlineEmpty');
    const ariaLabel = hasValue
      ? this.t('textAreaInlineEditAria', { text: this.value })
      : this.t('textAreaInlineEmpty');
    return html`<button
      type="button"
      part="inline-display"
      class=${`inline-display ${hasValue ? '' : 'is-empty'}`}
      aria-label=${ariaLabel}
      aria-disabled=${this.isEffectivelyDisabled || this.readOnly ? 'true' : 'false'}
      @click=${() => this.enterInlineEdit()}
    >
      ${displayLabel}
    </button>`;
  }

  private renderInlineActions(isInlineEdit: boolean) {
    if (!isInlineEdit) return nothing;
    return html`<div class="inline-actions">
      <button
        type="button"
        part="inline-cancel"
        class="tool-btn"
        @click=${() => this.cancelInlineEdit()}
      >
        ${this.t('textAreaInlineCancel')}
      </button>
      <button
        type="button"
        part="inline-save"
        class="action-btn is-primary"
        @click=${() => this.saveInlineEdit()}
      >
        ${this.t('textAreaInlineSave')}
      </button>
    </div>`;
  }

  private renderDebugPanel() {
    if (!this.testing || !this.testHooks) return nothing;
    const state = this.getState();
    return html`<div
      part="debug-panel"
      class="debug-panel"
      role="region"
      aria-label=${this.t('textAreaDebugLabel')}
    >
      <div class="debug-grid">
        <span>len:${state.charCount}</span>
        <span>words:${state.wordCount}</span>
        <span>lines:${state.lineCount}</span>
        <span>sel:${state.selectionStart}..${state.selectionEnd}</span>
        <span>valid:${String(state.valid)}</span>
        <span>dirty:${String(state.dirty)}</span>
        <span>touched:${String(state.touched)}</span>
      </div>
    </div>`;
  }

  private renderLazyStatus() {
    const entries = Object.values(this.lazyFeatureState);
    const loadingItem = entries.find((entry) => entry.status === 'loading');
    const errorItem = entries.find((entry) => entry.status === 'error');
    if (!loadingItem && !errorItem) return nothing;
    return html`${loadingItem
      ? html`<div
          part="lazy-placeholder"
          class="lazy-placeholder"
          role="status"
          aria-live="polite"
        >
          <span>${this.t('textAreaLazyLoading', { feature: loadingItem.feature })}</span>
        </div>`
      : nothing}${errorItem
      ? html`<div
          part="lazy-fallback"
          class="lazy-fallback"
          role="status"
          aria-live="polite"
        >
          <span>${this.t('textAreaLazyFallback', { feature: errorItem.feature })}</span>
          <button
            type="button"
            part="retry-button"
            class="tool-btn"
            @click=${() => void this.loadFeature(errorItem.feature)}
          >
            ${this.t('textAreaLazyRetry')}
          </button>
        </div>`
      : nothing}`;
  }

  private renderErrorBoundary() {
    if (!this.boundaryErrorState.hasError) return nothing;
    return html`<div
      part="error-boundary"
      data-testid=${this.testIdAttr('error-boundary')}
      class="error-boundary"
      role="alert"
    >
      <span>
        ${this.t('textAreaBoundaryErrorTitle', {
          source: this.boundaryErrorState.source,
        })}:
        ${this.boundaryErrorState.message}
      </span>
      <button
        type="button"
        part="retry-button"
        data-testid=${this.testIdAttr('retry')}
        class="tool-btn"
        @click=${() => void this.retry()}
      >
        ${this.t('textAreaBoundaryRetry')}
      </button>
    </div>`;
  }

  private renderReliabilityStates(dataSummary: WarTextAreaLargeDataSummary) {
    const isInvalid = this.invalid || Boolean(this.invalidDataReasonState);
    const invalidMsg =
      this.invalidMessage.trim() ||
      this.invalidDataReasonState ||
      this.t('textAreaInvalidDataGuidance');
    const partialMsg =
      this.partialMessage.trim() || this.t('textAreaPartialState');
    return html`${this.loading
      ? html`<div
          part="loading-state"
          data-testid=${this.testIdAttr('loading')}
          class="loading-state"
          role="status"
          aria-live="polite"
        >
          <span class="busy-spinner" aria-hidden="true"></span>
          <span>${this.t('textAreaLoadingState')}</span>
        </div>`
      : nothing}${this.partial
      ? html`<div
          part="partial-state"
          class="partial-state"
          role="status"
          aria-live="polite"
        >
          <span>${partialMsg}</span>
        </div>`
      : nothing}${isInvalid
      ? html`<div
          part="invalid-state"
          class="invalid-state"
          role="alert"
        >
          <span>${invalidMsg}</span>
        </div>`
      : nothing}${dataSummary.summarized
      ? html`<div
          part="data-summary"
          class="data-summary"
          role="status"
          aria-live="polite"
        >
          <span>
            ${this.t('textAreaDataSummarized', {
              shown: this.formatNumber(dataSummary.shownChars),
              total: this.formatNumber(dataSummary.totalChars),
              hidden: this.formatNumber(dataSummary.hiddenChars),
              method: dataSummary.method,
            })}
          </span>
        </div>`
      : nothing}`;
  }

  private renderDiagnosticsPanel() {
    if (!this.diagnosticsPanel || !this.testHooks) return nothing;
    const report = this.diagnostics();
    const tabs: readonly ('timings' | 'warnings' | 'events')[] = [
      'timings',
      'warnings',
      'events',
    ];
    return html`<div
      part="diagnostics-panel"
      data-testid=${this.testIdAttr('diagnostics')}
      class="diagnostics-panel"
      role="region"
      aria-label=${this.t('textAreaDiagnosticsLabel')}
    >
      <div class="panel-header">
        <div
          class="diagnostics-tabs"
          role="tablist"
          aria-label=${this.t('textAreaDiagnosticsLabel')}
          @keydown=${(e: KeyboardEvent) => {
            const idx = tabs.indexOf(this.diagnosticsTab);
            if (idx === -1) return;
            let nextIdx = -1;
            if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
            else if (e.key === 'ArrowLeft')
              nextIdx = (idx - 1 + tabs.length) % tabs.length;
            else if (e.key === 'Home') nextIdx = 0;
            else if (e.key === 'End') nextIdx = tabs.length - 1;
            if (nextIdx >= 0) {
              e.preventDefault();
              this.diagnosticsTab = tabs[nextIdx]!;
              void this.updateComplete.then(() => {
                this.shadowRoot
                  ?.querySelector<HTMLElement>(
                    `[data-diag-tab="${this.diagnosticsTab}"]`,
                  )
                  ?.focus();
              });
            }
          }}
        >
          ${tabs.map(
            (tab) => html`<button
              type="button"
              role="tab"
              class="pattern-tab"
              data-diag-tab=${tab}
              aria-selected=${this.diagnosticsTab === tab ? 'true' : 'false'}
              tabindex=${this.diagnosticsTab === tab ? '0' : '-1'}
              @click=${() => {
                this.diagnosticsTab = tab;
              }}
            >
              ${tab}
            </button>`,
          )}
        </div>
        <span class="draft-bar-actions">
          <button
            type="button"
            class="tool-btn"
            @click=${() => this.replaySeed(report.seed)}
          >
            ${this.t('textAreaDiagnosticsReplay')}
          </button>
          <button
            type="button"
            class="tool-btn"
            @click=${() => {
              this.clearEventLog();
              this.requestUpdate();
            }}
          >
            ${this.t('textAreaDiagnosticsClear')}
          </button>
        </span>
      </div>
      <div class="diagnostics-body" role="tabpanel">
        ${this.diagnosticsTab === 'timings'
          ? html`<span>
                render:${report.perf.lastRenderMs}ms / budget:${report.perf.renderBudgetMs}ms
                (avg:${report.perf.avgRenderMs}ms, reads:${report.perf.layoutReadCount},
                batched:${report.perf.batchedUpdates}, instances:${report.resources.activeInstances})
              </span>`
          : this.diagnosticsTab === 'warnings'
            ? report.warnings.length > 0
              ? report.warnings.map((w) => html`<span>• ${w}</span>`)
              : html`<span>No warnings</span>`
            : report.eventLog.length > 0
              ? report.eventLog
                  .slice(-8)
                  .map(
                    (ev) =>
                      html`<span>#${ev.seq} ${ev.name} @${ev.timestamp}</span>`,
                  )
              : html`<span>No events recorded</span>`}
      </div>
    </div>`;
  }

  override render() {
    const box = this.resolveEffectiveBoxConfig();
    const visibleRows = resolveVisibleRows(box.rows, this.minRows);
    const cols = normalizeCols(this.cols);
    const resizeMode = normalizeResize(this.resize);
    const wrapMode = box.wrap;
    const sizeMode = normalizeSize(this.size);
    const densityMode = this.resolvedDensity;
    const variantMode = normalizeVariant(this.variant);
    const scrollbarMode = normalizeScrollbar(this.scrollbar);
    const placement = resolveLabelPlacement(
      this.labelPlacement,
      this.floatingLabel,
    );
    const isFloated =
      placement === 'floating' &&
      (this.focused || this.value.length > 0 || this.placeholder.length > 0);
    const activeReason = this.isEffectivelyDisabled
      ? this.disabledReason
      : this.readOnly
        ? this.readOnlyReason
        : '';

    const isCodeDefaults =
      this.codeMode ||
      box.isCode ||
      box.fontFamily === 'mono' ||
      box.fontFamily === 'monospace';
    const effectiveSpellcheck = this.spellcheckSet
      ? this.spellcheck
      : isCodeDefaults
        ? false
        : this.spellcheck;
    const effectiveAutocorrect = this.autocorrectSet
      ? this.autocorrect
      : isCodeDefaults
        ? false
        : this.autocorrect;
    const effectiveAutocapitalize = this.autocapitalizeSet
      ? this.autocapitalize
      : isCodeDefaults
        ? 'off'
        : this.autocapitalize;
    const effectiveAutocomplete = this.autocompleteSet
      ? this.autocomplete
      : isCodeDefaults
        ? 'off'
        : this.autocomplete;

    const tabIndentActive = normalizeTabBehavior(box.tabBehavior) === 'indent';
    const placeholderHintText =
      this.activePlaceholders.length > 0 && this.activePlaceholderIndex >= 0
        ? this.t('textAreaSnippetPlaceholderHint', {
            current: this.activePlaceholderIndex + 1,
            total: this.activePlaceholders.length,
          })
        : '';
    const tabHintText = placeholderHintText
      ? placeholderHintText
      : tabIndentActive
        ? this.t(
            this.tabEscaped ? 'textAreaTabEscapedHint' : 'textAreaTabIndentHint',
          )
        : '';

    const chatHintText =
      box.sendMode !== 'none'
        ? this.t(
            box.sendMode === 'enter'
              ? 'textAreaChatHintEnter'
              : 'textAreaChatHintModEnter',
          )
        : '';

    const validation = this.computeValidationState();
    const hasVisibleError = validation.visibleErrors.length > 0;
    const hasWarning = validation.warnings.length > 0;
    const successText = !hasVisibleError ? this.success.trim() : '';
    const hintText = this.hint.trim();
    const hasCounter =
      box.showCount ||
      this.showWords ||
      this.showLines ||
      Boolean(this.messageFormat);
    const formattedDateStr = this.formattedDate;
    const hasSaveIndicator = this.effectiveSaveState() !== 'idle';
    const hasFooterMessages =
      hasVisibleError ||
      hasWarning ||
      Boolean(successText) ||
      Boolean(hintText) ||
      Boolean(tabHintText) ||
      Boolean(chatHintText) ||
      this.validating;

    const containerStateClass = hasVisibleError
      ? 'state-error'
      : hasWarning
        ? 'state-warning'
        : successText
          ? 'state-success'
          : '';

    const activeWritingMode = normalizeWritingMode(this.writingMode);
    const effectiveBidi: WarTextAreaBidi = this.isolate
      ? normalizeBidi(this.bidi)
      : 'none';
    const resolvedDir = this.resolvedDirection;
    const activeLocaleStr = this.activeLocale();
    const explicitHostDir = this.getAttribute('dir')?.trim().toLowerCase();

    const fontFamilyCss = resolveFontFamily(box.fontFamily);
    const fontSizeCss = resolveFontSize(this.fontSize || sizeMode);
    const scriptNeedsTallLineHeight =
      !this.lineHeight.trim() &&
      (activeWritingMode !== 'horizontal-tb' ||
        hasTallScript(`${this.label}${this.value}`));
    const lineHeightCss = scriptNeedsTallLineHeight
      ? '1.75'
      : resolveLineHeight(this.lineHeight);
    const numericLineHeight = Number.parseFloat(this.lineHeight);
    const lineHeightFactor =
      Number.isFinite(numericLineHeight) && numericLineHeight > 0
        ? numericLineHeight
        : this.lineHeight === 'tight'
          ? 1.25
          : this.lineHeight === 'relaxed' || scriptNeedsTallLineHeight
            ? 1.75
            : 1.5;

    const sharedTypographyVars = [
      `--_min-rows:${visibleRows}`,
      `--_font-family:${fontFamilyCss}`,
      `--_font-size:${fontSizeCss}`,
      `--_line-height:${lineHeightCss}`,
      `--_line-height-factor:${lineHeightFactor}`,
    ];

    const textareaRules = [
      ...sharedTypographyVars,
      `resize:${resizeMode}`,
      this.minHeight ? `min-block-size:${this.minHeight}` : '',
      this.maxHeight ? `max-block-size:${this.maxHeight}` : '',
      this.minWidth ? `min-inline-size:${this.minWidth}` : '',
      this.maxWidth ? `max-inline-size:${this.maxWidth}` : '',
      this.manualHeight !== undefined ? `block-size:${this.manualHeight}px` : '',
      this.manualWidth !== undefined ? `inline-size:${this.manualWidth}px` : '',
    ].filter(Boolean);

    const textareaStyles = textareaRules.join(';');
    const backdropStyles = sharedTypographyVars.join(';');
    const containerStyles =
      this.manualWidth !== undefined
        ? `inline-size:${this.manualWidth}px`
        : '';

    const strictCsp = this.isStrictCspActive();
    if (strictCsp) {
      const cspTextareaRules = [
        ...textareaRules,
        this.autoGrowHeightPx !== undefined
          ? `height:${this.autoGrowHeightPx}px`
          : '',
        this.autoGrowOverflowY ? `overflow-y:${this.autoGrowOverflowY}` : '',
      ].filter(Boolean);
      const blocks = [
        `.textarea { ${cspTextareaRules.join('; ')}; }`,
        `.backdrop { ${sharedTypographyVars.join('; ')}; }`,
      ];
      if (containerStyles) blocks.push(`.container { ${containerStyles}; }`);
      this.lastCspStyleText = blocks.join('\n');
    } else {
      this.lastCspStyleText = '';
    }

    const hasSlottedLabel =
      this.hasLabelSlot || this.slotHasLightChild('label');
    const hasLabelContent = Boolean(this.label.trim()) || hasSlottedLabel;
    const abbreviatedLabel =
      this.abbreviate && this.abbreviate > 0
        ? this.abbreviateLabel(this.label, this.abbreviate, false)
        : this.label;
    const isLabelAbbreviated = abbreviatedLabel !== this.label;
    const displayLabelText = this.pseudoDisplay(abbreviatedLabel);
    const labelTemplate = hasLabelContent
      ? html`<label
          part="label"
          data-testid=${this.testIdAttr('label')}
          class=${`label ${this.hideLabel ? 'sr-only' : ''}`}
          for=${this.textareaId}
          dir=${effectiveBidi === 'none' ? nothing : 'auto'}
          data-bidi=${effectiveBidi}
          title=${isLabelAbbreviated ? this.label : nothing}
          ><slot
            name="label"
            @slotchange=${(e: Event) => this.handleSlotChange('label', e)}
            >${displayLabelText}</slot
          ></label
        >`
      : html`<span hidden
          ><slot
            name="label"
            @slotchange=${(e: Event) => this.handleSlotChange('label', e)}
          ></slot
        ></span>`;

    const extLabelledbyText = resolveElementTextByIds(
      this.getRootNode(),
      this.ariaLabelledby,
      this.ownerDocument,
    );
    const needsAriaLabel = !hasLabelContent && !this.ariaLabelledby;
    const titleFallback = this.getAttribute('title')?.trim() ?? '';
    const computedAriaLabel = needsAriaLabel
      ? this.ariaLabel || titleFallback || this.t('textAreaField')
      : nothing;
    const computedAriaLabelledby = this.ariaLabelledby
      ? extLabelledbyText
        ? this.externalLabelId
        : this.ariaLabelledby
      : nothing;

    const extDescribedbyText = resolveElementTextByIds(
      this.getRootNode(),
      this.ariaDescribedby,
      this.ownerDocument,
    );
    const hasLimitsSummary =
      this.minLength !== undefined ||
      this.maxLength !== undefined ||
      this.softLimit !== undefined ||
      this.hardLimit !== undefined ||
      this.maxLines !== undefined ||
      this.maxLineLength !== undefined ||
      this.required;
    const textAltMode = normalizeTextAlternativeMode(this.textAlternative);
    const hasTooltip = this.hasTooltipContent();
    const hasEmptyContent =
      this.hasEmptySlot ||
      this.slotHasLightChild('empty') ||
      Boolean(this.emptyMessage.trim());
    const dataSummary = this.getLargeDataSummary();
    const auxiliaryPartsReady =
      !this.lazyParts || this.partsActivated || this.focused;
    const includeSummaryDesc =
      hasLimitsSummary || Boolean(this.ariaDescribedby);
    const motionMode = normalizeMotionMode(this.motion);
    const reducedMotionActive = this.isMotionReduced;

    const a11ySummaryText = includeSummaryDesc
      ? buildTextAreaDescription({
          name: this.accessibleName,
          value: this.value,
          charCount: validation.charCount,
          lineCount: validation.lineCount,
          minLength: this.minLength,
          maxLength: this.maxLength,
          softLimit: this.softLimit,
          hardLimit: this.hardLimit,
          maxLines: this.maxLines,
          maxLineLength: this.maxLineLength,
          required: this.required,
          disabled: this.isEffectivelyDisabled,
          readOnly: this.readOnly,
          includeExcerpt: false,
        })
      : '';

    const lineItems = this.lineSemantics ? this.getLineItems() : [];
    const activeLineIndex = computeActiveLineIndex(
      this.value,
      this.selectionStart ?? this.savedSelection?.start ?? 0,
    );
    const windowedLineItems = this.lineSemantics
      ? windowLineItems(lineItems, activeLineIndex)
      : [];

    const langItems = normalizeLanguageItems(this.languages);
    const activeLangCode = this.resolveActiveLanguageCode(langItems);
    const activeLangItem = langItems.find((it) => it.code === activeLangCode);
    const hasTicketPrompts =
      box.isTicket || (Array.isArray(this.prompts) && this.prompts.length > 0);
    const showCommentPreviewPanel =
      box.isCommentPreview && this.previewMode === 'preview';
    const isInlineDisplay = box.isInline && !this.editing;
    const isInlineEdit = box.isInline && this.editing;

    const describedByIds = [
      activeReason ? this.reasonId : '',
      hasVisibleError ? this.errorId : '',
      hasWarning ? this.warningId : '',
      successText ? this.successId : '',
      hintText ? this.hintId : '',
      tabHintText ? this.tabHintId : '',
      chatHintText ? this.chatHintId : '',
      hasTicketPrompts ? this.promptsId : '',
      this.pattern === 'sms' ? this.smsStatusId : '',
      this.pattern === 'review' ? this.reviewHintId : '',
      this.pattern === 'note' || this.deriveTitle ? this.notePreviewId : '',
      box.isBio ? this.bioPreviewId : '',
      this.validating ? this.busyId : '',
      hasCounter ? this.counterId : '',
      includeSummaryDesc ? this.a11ySummaryId : '',
      extDescribedbyText
        ? this.externalDescId
        : (this.ariaDescribedby ?? ''),
      textAltMode !== 'hidden' ? this.textAlternativeId : '',
      hasTooltip ? this.tooltipId : '',
    ]
      .filter(Boolean)
      .join(' ');

    const highlightSegments =
      auxiliaryPartsReady && validation.highlights.length > 0
        ? buildHighlightSegments(this.value, validation.highlights)
        : [];
    const syntaxData = auxiliaryPartsReady
      ? this.getSyntaxHighlightData()
      : { active: false, spans: [] };
    const showSyntaxOverlay =
      auxiliaryPartsReady &&
      syntaxData.active &&
      highlightSegments.length === 0 &&
      this.value.length > 0;
    const syntaxSegments: WarTextAreaSyntaxSegment[] = showSyntaxOverlay
      ? buildSyntaxHighlightSegments(this.value, syntaxData.spans)
      : [];
    const showAnnotationOverlay =
      auxiliaryPartsReady &&
      highlightSegments.length === 0 &&
      !showSyntaxOverlay &&
      this.annotations.some((a) => !a.resolved && a.end > a.start);
    const annotationSegments = showAnnotationOverlay
      ? buildAnnotationSegments(this.value, this.annotations)
      : [];

    const hasMentionFeature =
      normalizeMentionTriggers(this.triggers, this.mentions.length > 0)
        .length > 0;
    const activeDescendantId =
      this.mentionOpen && this.mentionResults.length > 0
        ? `${this.mentionListId}-opt-${this.mentionActiveIndex}`
        : undefined;

    const enterKeyHint =
      box.sendMode === 'enter'
        ? 'send'
        : box.isChat
          ? 'enter'
          : nothing;

    return html`
      <div
        part="base"
        dir=${resolvedDir}
        lang=${activeLocaleStr}
        data-writing-mode=${activeWritingMode}
        class=${[
          'base',
          `size-${sizeMode}`,
          `density-${densityMode}`,
          `writing-${activeWritingMode}`,
          cols !== undefined ? 'fixed-width' : '',
          this.fullscreenOpen ? 'is-fullscreen' : '',
          reducedMotionActive ? 'motion-reduced' : '',
          motionMode === 'full' ? 'motion-full' : '',
          this.touchTargets ? 'touch-targets' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        role=${this.fullscreenOpen ? 'dialog' : nothing}
        aria-modal=${this.fullscreenOpen ? 'true' : nothing}
        aria-label=${this.fullscreenOpen
          ? this.label || this.t('textAreaFullscreenDialog')
          : nothing}
        @keydown=${this.fullscreenOpen ? this.handleFullscreenDialogKeyDown : nothing}
        @click=${(e: MouseEvent) => {
          if (this.fullscreenOpen && e.target === e.currentTarget) {
            this.closeFullscreen();
          }
        }}
      >
        ${extLabelledbyText
          ? html`<span id=${this.externalLabelId} class="sr-only"
              >${extLabelledbyText}</span
            >`
          : nothing}
        ${extDescribedbyText
          ? html`<span id=${this.externalDescId} class="sr-only"
              >${extDescribedbyText}</span
            >`
          : nothing}
        ${a11ySummaryText
          ? html`<span id=${this.a11ySummaryId} class="sr-only"
              >${a11ySummaryText}</span
            >`
          : nothing}
        ${placement === 'above' ? labelTemplate : nothing}
        ${placement !== 'above' && !hasLabelContent ? labelTemplate : nothing}
        <div
          part="container"
          class=${[
            'container',
            `variant-${variantMode}`,
            `placement-${placement}`,
            `writing-${activeWritingMode}`,
            isFloated ? 'floated' : '',
            this.focused ? 'focused' : '',
            this.focusVisible && this.focused ? 'focus-visible' : '',
            this.disabled ? 'disabled' : '',
            this.readOnly ? 'readonly' : '',
            this.dragActive ? 'drag-over' : '',
            this.incrementalAnimating ? 'is-updating' : '',
            containerStateClass,
          ]
            .filter(Boolean)
            .join(' ')}
          style=${strictCsp ? nothing : containerStyles || nothing}
          @pointerenter=${this.handleHostPointerEnter}
          @pointerleave=${this.handleHostPointerLeave}
          @dragenter=${this.handleDragEnter}
          @dragover=${this.handleDragOver}
          @dragleave=${this.handleDragLeave}
          @drop=${this.handleDrop}
        >
          ${placement === 'inside' ? labelTemplate : nothing}
          ${this.renderLanguageTabs()}
          ${this.renderCommentTabs(box.isCommentPreview)}
          ${this.renderTicketPrompts(box.isTicket)}
          ${this.renderReviewControls()}
          ${this.renderNotePreview()}
          ${this.renderDraftBanner()}
          ${this.renderCollaboratorsStrip()}
          ${this.renderToolbar('header')}
          ${this.renderFindBar()}
          ${this.speechStatusMessage
            ? html`<p
                class=${`speech-status ${
                  this.dictationState === 'error' ||
                  this.speakingState === 'error'
                    ? 'is-error'
                    : ''
                }`}
              >
                ${this.speechStatusMessage}
              </p>`
            : nothing}
          ${this.renderInlineDisplay(isInlineDisplay)}
          ${this.renderCommentPreview(box.isCommentPreview)}
          <div
            part="field-row"
            class="field-row"
            ?hidden=${showCommentPreviewPanel || isInlineDisplay}
          >
            <div
              part="prefix"
              class="adornment adornment-prefix"
              ?hidden=${!(this.hasPrefixSlot || this.slotHasLightChild('prefix'))}
            >
              <slot
                name="prefix"
                @slotchange=${(e: Event) => this.handleSlotChange('prefix', e)}
              ></slot>
            </div>
            ${this.renderGutter(box.lineNumbers)}
            <div part="textarea-wrapper" class="textarea-wrapper">
              ${placement === 'floating' ? labelTemplate : nothing}
              ${scrollbarMode !== 'native' && scrollbarMode !== 'hidden'
                ? html`<div
                      part="scroll-fade-top"
                      class="scroll-fade scroll-fade-top"
                      aria-hidden="true"
                    ></div>
                    <div
                      part="scroll-fade-bottom"
                      class="scroll-fade scroll-fade-bottom"
                      aria-hidden="true"
                    ></div>`
                : nothing}
              ${highlightSegments.length > 0
                ? html`<div
                    part="backdrop"
                    class=${`backdrop ${wrapMode === 'off' ? 'wrap-off' : ''}`}
                    style=${strictCsp ? nothing : backdropStyles}
                    aria-hidden="true"
                  >
                    ${highlightSegments.map((seg) =>
                      seg.kind
                        ? html`<mark class=${`hl-${seg.kind}`}>${seg.text}</mark>`
                        : seg.text,
                    )}${this.value.endsWith('\n') ? '\u200b' : ''}
                  </div>`
                : showSyntaxOverlay
                  ? html`<div
                      part="backdrop"
                      class=${`backdrop is-syntax ${wrapMode === 'off' ? 'wrap-off' : ''}`}
                      style=${strictCsp ? nothing : backdropStyles}
                      aria-hidden="true"
                    >
                      ${syntaxSegments.map((seg) =>
                        seg.token
                          ? html`<mark
                              class=${`hl-syntax hl-syntax-${seg.token} hl-deco-${seg.decoration ?? 'underline'}`}
                              data-token=${seg.token}
                              >${seg.text}</mark
                            >`
                          : seg.text,
                      )}${this.value.endsWith('\n') ? '\u200b' : ''}
                    </div>`
                  : showAnnotationOverlay
                    ? html`<div
                        part="backdrop"
                        class=${`backdrop ${wrapMode === 'off' ? 'wrap-off' : ''}`}
                        style=${strictCsp ? nothing : backdropStyles}
                        aria-hidden="true"
                      >
                        ${annotationSegments.map((seg) =>
                          seg.annotationIds.length > 0
                            ? html`<mark class="hl-annotation">${seg.text}</mark>`
                            : seg.text,
                        )}${this.value.endsWith('\n') ? '\u200b' : ''}
                      </div>`
                    : nothing}
              ${this.renderRemoteCursorsLayer(backdropStyles, wrapMode, strictCsp)}
              <div
                part="empty-state"
                data-testid=${this.testIdAttr('empty')}
                class="empty-slot-overlay"
                ?hidden=${this.loading || this.value.length > 0 || !hasEmptyContent}
              >
                <slot
                  name="empty"
                  @slotchange=${(e: Event) => this.handleSlotChange('empty', e)}
                  >${this.emptyMessage}</slot
                >
              </div>
              <textarea
                part="textarea"
                data-testid=${this.testIdAttr('textarea')}
                id=${this.textareaId}
                class=${[
                  'textarea',
                  cols !== undefined ? 'fixed-cols' : '',
                  wrapMode === 'off' ? 'wrap-off' : 'wrap-on',
                  scrollbarMode === 'styled' || scrollbarMode === 'auto'
                    ? 'scrollbar-styled'
                    : scrollbarMode === 'hidden'
                      ? 'scrollbar-hidden'
                      : '',
                  showSyntaxOverlay ? 'has-syntax-highlight' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                style=${strictCsp ? nothing : textareaStyles}
                name=${this.name || nothing}
                dir=${activeLangItem?.dir || (explicitHostDir === 'auto' ? 'auto' : resolvedDir)}
                rows=${visibleRows}
                cols=${cols ?? nothing}
                wrap=${wrapMode}
                enterkeyhint=${enterKeyHint}
                placeholder=${this.pseudoDisplay(this.placeholder) || nothing}
                spellcheck=${effectiveSpellcheck ? 'true' : 'false'}
                .spellcheck=${effectiveSpellcheck}
                autocorrect=${effectiveAutocorrect ? 'on' : 'off'}
                .autocorrect=${effectiveAutocorrect}
                autocapitalize=${effectiveAutocapitalize}
                autocomplete=${effectiveAutocomplete || nothing}
                role=${hasMentionFeature ? 'combobox' : nothing}
                aria-autocomplete=${hasMentionFeature ? 'list' : nothing}
                aria-expanded=${hasMentionFeature
                  ? this.mentionOpen
                    ? 'true'
                    : 'false'
                  : nothing}
                aria-controls=${hasMentionFeature ? this.mentionListId : nothing}
                aria-activedescendant=${activeDescendantId ?? nothing}
                ?disabled=${this.isEffectivelyDisabled}
                ?readonly=${this.readOnly}
                ?required=${this.required}
                aria-label=${computedAriaLabel}
                aria-labelledby=${computedAriaLabelledby}
                aria-describedby=${describedByIds || nothing}
                aria-invalid=${hasVisibleError || this.invalid || Boolean(this.invalidDataReasonState) ? 'true' : nothing}
                aria-busy=${this.validating || this.loading ? 'true' : nothing}
                aria-readonly=${this.readOnly ? 'true' : nothing}
                aria-multiline="true"
                .value=${this.value}
                @input=${this.handleInput}
                @change=${this.handleChange}
                @focus=${this.handleFocus}
                @blur=${this.handleBlur}
                @keydown=${this.handleTextareaKeyDown}
                @paste=${this.handlePaste}
                @scroll=${this.handleTextareaScroll}
                @select=${this.handleSelectionActivity}
                @keyup=${this.handleSelectionActivity}
                @mouseup=${this.handleSelectionActivity}
                @compositionstart=${this.handleCompositionStart}
                @compositionend=${this.handleCompositionEnd}
              ></textarea>
            </div>
            <div
              part="suffix"
              class="adornment adornment-suffix"
              ?hidden=${!(this.hasSuffixSlot || this.slotHasLightChild('suffix'))}
            >
              <slot
                name="suffix"
                @slotchange=${(e: Event) => this.handleSlotChange('suffix', e)}
              ></slot>
            </div>
            ${this.renderCornerActions(box)}
          </div>
          ${this.renderInlineActions(isInlineEdit)}
          ${this.renderSmsStatus()}
          ${this.renderEmailControls()}
          ${this.renderBioPreview()}
          ${this.renderAttachments()}
          ${this.renderAnnotationsSection()}
          ${this.renderVersionsPanel()}
          ${this.renderTransformPreview()}
          ${this.renderRecentValuesMenu()}
          ${this.renderToolbar('footer')}
          ${this.container ? nothing : this.renderMentionList()}
          ${this.container ? nothing : this.renderEmojiPicker()}
          ${this.container ? nothing : this.renderSnippetsMenu()}
          ${this.renderLazyStatus()}
          ${this.renderErrorBoundary()}
          ${this.renderReliabilityStates(dataSummary)}
          ${this.renderDebugPanel()}
          ${this.renderDiagnosticsPanel()}
          ${resizeMode !== 'none' && !this.isEffectivelyDisabled && !isInlineDisplay && !showCommentPreviewPanel
            ? html`<button
                type="button"
                part="resize-handle"
                class=${`resize-handle dir-${resizeMode}`}
                aria-label=${`${this.t('textAreaResizeHandle')}. ${this.t('textAreaResizeInstructions')}`}
                @pointerdown=${this.handleResizePointerDown}
                @pointermove=${this.handleResizePointerMove}
                @pointerup=${this.handleResizePointerUp}
                @pointercancel=${this.handleResizePointerUp}
                @keydown=${this.handleResizeKeyDown}
              >
                <span part="resize-grip" class="resize-grip" aria-hidden="true"></span>
              </button>`
            : nothing}
        </div>
        ${hasFooterMessages || hasCounter || hasSaveIndicator || Boolean(formattedDateStr)
          ? html`<div part="footer" class="footer">
              ${hasFooterMessages
                ? html`<div part="messages" class="messages">
                    ${this.validating
                      ? html`<p
                          part="busy"
                          id=${this.busyId}
                          class="message message-busy"
                        >
                          <span
                            class="busy-spinner"
                            aria-hidden="true"
                          ></span>
                          <span>${this.tVisual('textAreaValidating')}</span>
                        </p>`
                      : nothing}
                    ${hasVisibleError
                      ? html`<p
                          part="error"
                          data-testid=${this.testIdAttr('error')}
                          id=${this.errorId}
                          class="message message-error"
                          dir=${effectiveBidi === 'none' ? nothing : 'auto'}
                          data-bidi=${effectiveBidi}
                        >
                          ${this.renderStatusIcon('error')}
                          <span>${this.pseudoDisplay(validation.visibleErrors[0] ?? '')}</span>
                        </p>`
                      : nothing}
                    ${hasWarning
                      ? html`<p
                          part="warning"
                          id=${this.warningId}
                          class="message message-warning"
                          dir=${effectiveBidi === 'none' ? nothing : 'auto'}
                          data-bidi=${effectiveBidi}
                        >
                          ${this.renderStatusIcon('warning')}
                          <span>${this.pseudoDisplay(validation.warnings[0] ?? '')}</span>
                        </p>`
                      : nothing}
                    ${successText
                      ? html`<p
                          part="success"
                          id=${this.successId}
                          class="message message-success"
                          dir=${effectiveBidi === 'none' ? nothing : 'auto'}
                          data-bidi=${effectiveBidi}
                        >
                          ${this.renderStatusIcon('success')}
                          <span>${this.pseudoDisplay(successText)}</span>
                        </p>`
                      : nothing}
                    ${hintText
                      ? html`<p
                          part="hint"
                          id=${this.hintId}
                          class="message message-hint"
                          dir=${effectiveBidi === 'none' ? nothing : 'auto'}
                          data-bidi=${effectiveBidi}
                        >
                          ${this.pseudoDisplay(hintText)}
                        </p>`
                      : nothing}
                    ${tabHintText
                      ? html`<p
                          part="tab-hint"
                          id=${this.tabHintId}
                          class="message message-hint"
                        >
                          ${this.pseudoDisplay(tabHintText)}
                        </p>`
                      : nothing}
                    ${chatHintText
                      ? html`<p
                          part="chat-hint"
                          id=${this.chatHintId}
                          class="message message-hint"
                        >
                          ${this.pseudoDisplay(chatHintText)}
                        </p>`
                      : nothing}
                  </div>`
                : nothing}
              ${formattedDateStr
                ? html`<span
                    part="date"
                    class="meta-date"
                    dir=${effectiveBidi === 'none' ? nothing : 'auto'}
                    data-bidi=${effectiveBidi}
                    aria-label=${`${this.t('textAreaDateLabel')}: ${formattedDateStr}`}
                    >${this.pseudoDisplay(formattedDateStr)}</span
                  >`
                : nothing}
              ${this.renderSaveIndicator()}
              ${this.renderCounter(validation, box.showCount)}
            </div>`
          : nothing}
        ${hasTooltip && !this.container
          ? html`<div
              part="tooltip"
              id=${this.tooltipId}
              role="tooltip"
              class="tooltip"
              ?hidden=${!this.tooltipOpen}
              @pointerenter=${this.handleTooltipPointerEnter}
              @pointerleave=${this.handleTooltipPointerLeave}
            >
              <slot
                name="tooltip"
                @slotchange=${(e: Event) => this.handleSlotChange('tooltip', e)}
                >${this.tooltip}</slot
              >
            </div>`
          : html`<div hidden>
              <slot
                name="tooltip"
                @slotchange=${(e: Event) => this.handleSlotChange('tooltip', e)}
              ></slot>
            </div>`}
        ${textAltMode !== 'hidden'
          ? html`<div
              part="text-alternative"
              id=${this.textAlternativeId}
              role="region"
              aria-label=${this.t('textAreaTextAlternativeLabel')}
              class=${textAltMode === 'assistive'
                ? 'text-alternative sr-only'
                : 'text-alternative'}
            >
              ${this.describe()}
            </div>`
          : nothing}
        ${this.lineSemantics
          ? html`<div
              part="line-items"
              class="sr-only"
              role="list"
              aria-label=${this.t('textAreaLinesLabel')}
            >
              ${windowedLineItems.map(
                (item) => html`<div
                  part="line"
                  role="listitem"
                  aria-posinset=${item.position}
                  aria-setsize=${item.setSize}
                  aria-level=${item.level}
                  aria-current=${item.active ? 'true' : nothing}
                  aria-invalid=${item.invalid ? 'true' : nothing}
                  aria-label=${`${item.name}: ${item.value || 'empty'}${item.group ? ` (${item.group})` : ''}`}
                >
                  ${item.name}: ${item.value}
                </div>`,
              )}
            </div>`
          : nothing}
        ${activeReason
          ? html`<p part="reason" id=${this.reasonId} class="reason">
              ${activeReason}
            </p>`
          : nothing}
      </div>
    `;
  }
}

export type WarTextAreaElement = WarTextArea;

/** Registers `<war-text-area>` (or `<prefix>-text-area`). */
export function registerWarTextArea(options?: {
  prefix?: string;
  tagName?: string;
  registry?: CustomElementRegistry;
}): string {
  const tagName =
    options?.tagName ?? `${options?.prefix ?? 'war'}-text-area`;
  if (tagName === 'war-text-area') {
    const registry = options?.registry ?? globalThis.customElements;
    if (registry?.get('war-text-area')) return 'war-text-area';
    return defineWarElement('text-area', WarTextArea, options);
  }
  WarTextArea.registerAs(tagName, options?.registry);
  return tagName;
}

registerWarTextArea();

declare global {
  interface HTMLElementTagNameMap {
    'war-text-area': WarTextArea;
  }
}
