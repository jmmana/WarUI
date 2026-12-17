import { type PropertyValues } from 'lit';
import { palettes } from '@warlockcode/warui-themes';
import {
type Message,
type MessageValues
} from '@warlockcode/warui-core';
import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';
import { watchLocale } from '../../base/locale-watch.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { defineFeatures } from '../../base/features.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import {
DEFAULT_DEBOUNCE_MS,
DEFAULT_ROWS,
DEFAULT_WARN_THRESHOLD,safeString,type WarTextAreaHighlightRange
} from './text-area-helpers.js';
import {
DEFAULT_DROP_MAX_BYTES,
DEFAULT_HISTORY_LIMIT,type ActiveMentionMatch,
type TypographyReplacement,
type WarTextAreaDictationState,
type WarTextAreaFindMatch,
type WarTextAreaFindOptions,
type WarTextAreaFindResult,
type WarTextAreaHistoryEntry,
type WarTextAreaMentionItem,
type WarTextAreaMentionToken,
type WarTextAreaShortcutDoc,
type WarTextAreaSnippet,
type WarTextAreaSnippetPlaceholder,
type WarTextAreaSpeakingState
} from './text-area-editing-helpers.js';
import {
collectSyntaxHighlightSpans,resolveSendOnEnter,type WarTextAreaHighlightInput
} from './text-area-presentation-helpers.js';
import {
DEFAULT_LARGE_IMPORT_WARN_BYTES,
DEFAULT_MAX_RECENT_VALUES,
DEFAULT_MAX_VERSIONS,type WarTextAreaAnnotation,
type WarTextAreaAnnotationReply,
type WarTextAreaDiffResult,
type WarTextAreaDraftRecord,
type WarTextAreaFileEncoding,
type WarTextAreaLineEnding,
type WarTextAreaRemoteChange,
type WarTextAreaResolvedMention,
type WarTextAreaSaveState,
type WarTextAreaVersion
} from './text-area-collaboration-helpers.js';
import {
type WarTextAreaDebugState,type WarTextAreaLanguageItem,type WarTextAreaNoteParts,type WarTextAreaPromptItem,
type WarTextAreaPreviewMode,type WarTextAreaReviewValue
} from './text-area-patterns-helpers.js';
import {
type WarTextAreaChangeSnapshot,
type WarTextAreaKeyboardAlternative,
type WarTextAreaKeyBinding,
type WarTextAreaLineItem
} from './text-area-a11y-helpers.js';
import {
createTextAreaTheme,
createTextAreaThemeProvider,
getExportedTextAreaTokens,textAreaParts,
textAreaStates,
textAreaTokens,
normalizeTokenMap,
type WarTextAreaBrandInput,
type WarTextAreaColorPalette,
type WarTextAreaBrandTheme,type WarTextAreaExportTokensOptions,
type WarTextAreaResolvedTheme,
type WarTextAreaStateName
} from './text-area-theming-helpers.js';
import {
getLocaleWeekStart,getSortedTextAreaLabels,type WarTextAreaLocaleChangeDetail
} from './text-area-i18n-helpers.js';
import {
DEFAULT_RENDER_BUDGET_MS,WAR_TEXT_AREA_ENGINE_NOTES,
WAR_TEXT_AREA_REFERENCE_STATES,createPerfTracker,snapshotPerfMetrics,type WarTextAreaContainerSize,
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
type WarTextAreaReferenceStateSpec
} from './text-area-reliability-helpers.js';
import { en as textAreaEnglish } from '@warlockcode/warui-core/i18n/messages/text-area';
import { registerMessages } from '../../base/messages.js';

import type { WarTextAreaStrings } from './text-area-strings-type.js';
import type { ValidationSnapshot } from './text-area-validation-snapshot.js';
import { catalog } from './text-area-catalog.js';
import { getNextInstanceId } from './text-area-ids.js';
import {
  booleanDefaultTrue,
  localizedNumberConverter,
  localizedRowsConverter,
  stringListConverter,
} from './text-area-converters.js';
import { TEXT_AREA_STYLES } from './text-area-styles.js';
import { getTextAreaHost,type WithoutHost } from './text-area-host.js';
import { textAreaInstances } from './text-area-instances.js';
import type { TemplateResult } from 'lit';
import { handleApiFeature,loadFeatureForTextArea,getLazyStatus,applyLazyPartsObserver } from './text-area-lazy-features.js';
import { getResolvedTagPrefix,applyExternalUpdate,handleFlushExternalUpdate,emit,getNow } from './text-area-host-utilities.js';
import { getResolvedDirection,getFormattedDate,formatNumber,formatQuantity,formatDateValue,formatMessageTemplate,handlePluralCategory,handleAbbreviateLabel } from './text-area-i18n-formatting.js';
import { getContainerSize,applyResizeObservation,applyBatchedLayoutSync,syncScrollCues } from './text-area-layout-observation.js';
import { getLargeDataSummary,getResourceStats,handleDiagnostics,getTestIdAttr,getState } from './text-area-diagnostics.js';
import { applyIncrementalUpdate } from './text-area-incremental-updates.js';
import { handlePause,handleResume,handleDestroy,handleCleanupResources } from './text-area-lifecycle-control.js';
import { handleClearError,handleRetry,applyReferenceState,handleReplaySeed,handleCaptureBoundaryError } from './text-area-reliability.js';
import { handleExportTokens,getResolvedTheme,getResolvedDensity,getBrandTheme,getPaletteColors,getPaletteTokens,getTokens,syncScopedInheritance,syncDynamicStyles,applyThemeMutationObserver } from './text-area-theming.js';
import { getForm,handleFormStateRestoreCallback,handleCheckValidity,handleReportValidity,syncFormFallbackBinding,handleExternalFormData,handleExternalFormReset,handleBuildFormSubmissionValue,syncFormValue,computeActiveStates,syncHostFlags,syncFormValidity } from './text-area-form-integration.js';
import { getAccessibleName,getAccessibleDescription,getKeymap,getKeyHelp,isMotionReduced,getShadowActiveElement,handleSlotChange } from './text-area-accessibility.js';
import { getItemState,getLineItems,handleSelectLine,handleAnnounce,getChangeSnapshot } from './text-area-announcements.js';
import { handleShowTooltip,handleHideTooltip,handleTooltipPointerEnter,handleTooltipPointerLeave,handleGlobalTooltipOpen } from './text-area-tooltip.js';
import { resolveEffectiveBoxConfig,syncGutterHeights,syncAutoGrow } from './text-area-layout-sizing.js';
import { getLocale,handlePreloadCatalogFor,syncLocaleChange,getMessage } from './text-area-i18n-messages.js';
import { handleHostPointerEnter,handleHostPointerLeave,handleMotionMediaChange,handleColorSchemeMediaChange,handleHostKeyDownCapture,handleHostPointerDownCapture,handleSelectionActivity } from './text-area-host-events.js';
import { willUpdate } from './text-area-lifecycle-will-update.js';
import { updated } from './text-area-lifecycle-updated.js';
import { handleReset,setValue,handleClear } from './text-area-value-setting.js';
import { focus,handleSelect,setSelectionRange,handleScrollToPosition,focusTextarea,applySelectionToElement,getActiveSelectionRange,handleFocus,handleBlur } from './text-area-selection.js';
import { handleUndo,handleRedo } from './text-area-history.js';
import { openFind,closeFind,handleFind,handleFindNext,handleFindPrevious,handleReplaceNext,handleReplaceAll,updateFindMatches } from './text-area-find-replace.js';
import { handleInsertSnippet,loadEmojiPreferences,updateEmojiPreferences,updateRecentEmoji } from './text-area-emoji-snippets.js';
import { handleSpeak,handleStopSpeaking } from './text-area-speech-synthesis.js';
import { handleStartDictation,handleStopDictation,toggleDictation } from './text-area-speech-dictation.js';
import { handleCopy,handleImportFile,handleExportFile,handleSend } from './text-area-import-export.js';
import { openFullscreen,closeFullscreen,toggleFullscreen,handleFullscreenDialogKeyDown } from './text-area-fullscreen.js';
import { handleAddAttachments } from './text-area-attachments-add.js';
import { setAttachmentAlt,handleRemoveAttachment,handleClearAttachments } from './text-area-attachments-edit.js';
import { handleSaveDraft,handleRestoreDraft,handleClearDraft,handleCheckAndRestoreDraft,syncSaveTimeTicker } from './text-area-drafts.js';
import { handleAddAnnotation,handleReplyToAnnotation,resolveAnnotation,openAnnotation,handleDiff,openVersions } from './text-area-collaboration.js';
import { resolveMentions,emitMentionsIfChanged } from './text-area-mentions.js';
import { handleRunTransform,applyTransformPreview,handleDiscardTransformPreview } from './text-area-transforms.js';
import { getRecentValues,handleSaveRecentValue,handleClearRecentValues,loadRecentValues } from './text-area-recent-values.js';
import { computeValidationState } from './text-area-validation-state.js';
import { handleCompositionStart,handleCompositionEnd,handleInput,handleTextareaScroll,handleChange } from './text-area-value-input.js';
import { applyEditedValue } from './text-area-value-commit.js';
import { handleTextareaKeyDown } from './text-area-keyboard.js';
import { handlePaste } from './text-area-attachments-paste.js';
import { handleDragEnter,handleDragOver,handleDragLeave,handleDrop,handleFileInputChange,handleChatAttachChange } from './text-area-attachments-drop.js';
import { handleResizePointerDown,handleResizePointerMove,handleResizePointerUp,handleResizeKeyDown } from './text-area-resize-handles.js';
import { handleToolbarKeyDown } from './text-area-toolbar-actions.js';
import { setPreviewMode,togglePreview } from './text-area-patterns-comment.js';
import { handleInsertSignature,getEmailBody,getReviewValue,getNoteParts } from './text-area-patterns-email-review.js';
import { getTranslations,setTranslations,handleSelectLanguage } from './text-area-patterns-language.js';
import { getDetectedLinks,handleEnterInlineEdit,handleSaveInlineEdit,handleCancelInlineEdit,getStructuredValue } from './text-area-patterns-inline.js';
import { render } from './text-area-render.js';
registerMessages('text-area', 'en', textAreaEnglish);

export type { WarTextAreaInputDetail, WarTextAreaChangeDetail, WarTextAreaFocusDetail, WarTextAreaSelectDetail, WarTextAreaResetDetail, WarTextAreaResizeDetail, WarTextAreaValidateDetail, WarTextAreaHistoryDetail, WarTextAreaMentionQueryDetail, WarTextAreaMentionSelectDetail, WarTextAreaEmojiSelectDetail, WarTextAreaSnippetInsertDetail, WarTextAreaFindDetail, WarTextAreaReplaceDetail, WarTextAreaPasteDetail, WarTextAreaDropDetail, WarTextAreaDictationDetail, WarTextAreaSpeakDetail, WarTextAreaClearDetail, WarTextAreaCopyDetail, WarTextAreaFullscreenDetail, WarTextAreaToolbarActionDetail, WarTextAreaSendDetail, WarTextAreaAttachmentsChangeDetail, WarTextAreaDraftSaveDetail, WarTextAreaDraftRestoreDetail, WarTextAreaDraftClearDetail, WarTextAreaSaveRetryDetail, WarTextAreaAttachmentErrorDetail, WarTextAreaImagePasteDetail } from './text-area-event-types.js';
export type { WarTextAreaAnnotationsChangeDetail, WarTextAreaAnnotationSelectDetail, WarTextAreaAnnotationReplyDetail, WarTextAreaVersionSaveDetail, WarTextAreaVersionRestoreDetail, WarTextAreaRemoteChangeDetail, WarTextAreaMentionsChangeDetail, WarTextAreaTransformDetail, WarTextAreaImportDetail, WarTextAreaExportDetail, WarTextAreaRecentSelectDetail, WarTextAreaRecentClearDetail, WarTextAreaPreviewChangeDetail, WarTextAreaSmsChangeDetail, WarTextAreaSendBlockedDetail, WarTextAreaReviewChangeDetail, WarTextAreaNoteChangeDetail, WarTextAreaLanguageChangeDetail, WarTextAreaTranslationsChangeDetail, WarTextAreaInlineSaveDetail, WarTextAreaInlineCancelDetail, WarTextAreaKeydownDetail, WarTextAreaAnnounceDetail, WarTextAreaChangeSummaryDetail, WarTextAreaPerfDetail, WarTextAreaIncrementalUpdateDetail, WarTextAreaFeatureLoadDetail, WarTextAreaErrorDetail, WarTextAreaRetryDetail, WarTextAreaContainerResizeDetail, WarTextAreaInvalidDetail } from './text-area-feature-event-types.js';
export type { WarTextAreaStrings } from './text-area-strings-type.js';

export type { WarTextAreaLocaleChangeDetail };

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
  /** Loaded when one of their properties is set; `text-area/full` loads all. */
  static override features = defineFeatures({
    emoji: {
      props: { emojiPicker: false, emojiSkinTone: 0 },
      load: () => import('./features/emoji.js'),
    },
    diagnostics: {
      props: { diagnosticsPanel: false, testing: false },
      load: () => import('./features/diagnostics.js'),
    },
    find: {
      props: { findOpen: false },
      load: () => import('./features/find.js'),
    },
    versions: {
      props: { versionsOpen: false },
      load: () => import('./features/versions.js'),
    },
    annotations: {
      props: { annotationComposerOpen: false, annotations: [] },
      load: () => import('./features/annotations.js'),
    },
    'recent-values': {
      props: { recentValuesOpen: false },
      load: () => import('./features/recent-values.js'),
    },
    /** Optional public methods; loaded by the first call to one of them. */
    api: {
      props: {},
      load: () => import('./features/api.js'),
    },
  });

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
    warnThreshold: {
      converter: localizedNumberConverter,
      attribute: 'warn-threshold',
    },
    showWords: { type: Boolean, attribute: 'show-words', reflect: true },
    showLines: { type: Boolean, attribute: 'show-lines', reflect: true },
    required: { type: Boolean, reflect: true },
    minLength: { converter: localizedNumberConverter, attribute: 'min-length' },
    softLimit: { converter: localizedNumberConverter, attribute: 'soft-limit' },
    hardLimit: { converter: localizedNumberConverter, attribute: 'hard-limit' },
    maxLines: { converter: localizedNumberConverter, attribute: 'max-lines' },
    maxLineLength: {
      converter: localizedNumberConverter,
      attribute: 'max-line-length',
    },
    lineLimitMode: { type: String, attribute: 'line-limit-mode', reflect: true },
    pattern: { type: String },
    patternMessage: { type: String, attribute: 'pattern-message' },
    validators: { attribute: false },
    blocklist: {
      converter: stringListConverter,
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
      converter: stringListConverter,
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
    versionHistory: {
      type: Boolean,
      attribute: 'version-history',
      reflect: true,
    },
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
      converter: stringListConverter,
    },
    selectedTags: {
      attribute: 'selected-tags',
      converter: stringListConverter,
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
          return trimmed
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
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
    textAlternative: {
      type: String,
      attribute: 'text-alternative',
      reflect: true,
    },
    lineSemantics: { type: Boolean, attribute: 'line-semantics', reflect: true },
    pointerDisabled: {
      type: Boolean,
      attribute: 'pointer-disabled',
      reflect: true,
    },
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
        fromAttribute(
          value: string | null,
        ): string | WarTextAreaBrandInput | undefined {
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
        fromAttribute(
          value: string | null,
        ): string | WarTextAreaColorPalette | undefined {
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
    numberingSystem: {
      type: String,
      attribute: 'numbering-system',
      reflect: true,
    },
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
    animated: {
      attribute: 'animate',
      converter: booleanDefaultTrue,
      reflect: true,
    },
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
    isSystemDarkScheme: { state: true },
    scopedThemeState: { state: true },
    scopedDensityState: { state: true },
    autoGrowHeightPx: { state: true },
    autoGrowOverflowY: { state: true },
    isFocusVisible: { state: true },
    isTooltipOpen: { state: true },
    changeSummary: { state: true },
    isSystemReducedMotion: { state: true },
    manualHeight: { state: true },
    manualWidth: { state: true },
    isValidating: { state: true },
    reported: { state: true },
    transientNotice: { state: true },
    asyncResult: { state: true },
    isMentionOpen: { state: true },
    mentionActiveIndex: { state: true },
    emojiPickerOpen: { state: true },
    emojiSearchQuery: { state: true },
    recentEmojis: { state: true },
    isSnippetsMenuOpen: { state: true },
    findOpen: { state: true },
    findQuery: { state: true },
    findReplaceText: { state: true },
    findCaseSensitive: { state: true },
    findWholeWord: { state: true },
    findCurrentIndex: { state: true },
    isDragActive: { state: true },
    isTabEscaped: { state: true },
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
    isTransformLoading: { state: true },
    transformPreview: { state: true },
    transformError: { state: true },
    canUndoTransform: { state: true },
    selectedEncoding: { state: true },
    selectedLineEnding: { state: true },
    recentValuesOpen: { state: true },
    storedRecentValues: { state: true },
    previewMode: { state: true },
    isIncludeQuotedReply: { state: true },
    emailGuardError: { state: true },
    isFieldsetDisabled: { state: true },
    isPartsActivated: { state: true },
    containerTierState: { state: true },
    boundaryErrorState: { state: true },
    invalidDataReasonState: { state: true },
    isIncrementalAnimating: { state: true },
    lazyFeatureState: { state: true },
    diagnosticsTab: { state: true },
  };

  static override styles = [
    WarElement.styles,
    ...TEXT_AREA_STYLES,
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
  private declare isValidating: boolean;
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
  private declare isMentionOpen: boolean;
  private declare mentionActiveIndex: number;
  private declare emojiPickerOpen: boolean;
  private declare emojiSearchQuery: string;
  private declare recentEmojis: readonly string[];
  private declare isSnippetsMenuOpen: boolean;
  private declare findOpen: boolean;
  private declare findQuery: string;
  private declare findReplaceText: string;
  private declare findCaseSensitive: boolean;
  private declare findWholeWord: boolean;
  private declare findCurrentIndex: number;
  private declare isDragActive: boolean;
  private declare isTabEscaped: boolean;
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
  private declare isTransformLoading: boolean;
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
  private declare isIncludeQuotedReply: boolean;
  private declare emailGuardError: string;
  private declare isFieldsetDisabled: boolean;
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
  private declare isFocusVisible: boolean;
  private declare isTooltipOpen: boolean;
  private declare isSystemReducedMotion: boolean;
  private declare hovered: boolean;
  private declare hasSelection: boolean;
  private declare hasLabelSlot: boolean;
  private declare hasTooltipSlot: boolean;
  private declare hasEmptySlot: boolean;
  private declare isSystemDarkScheme: boolean;
  private declare scopedThemeState: WarTextAreaResolvedTheme | undefined;
  private declare scopedDensityState:
    | 'compact'
    | 'comfortable'
    | 'spacious'
    | undefined;
  private declare autoGrowHeightPx: number | undefined;
  private declare autoGrowOverflowY: 'auto' | 'hidden' | undefined;
  private declare isPartsActivated: boolean;
  private declare containerTierState: WarTextAreaContainerTier;
  private declare boundaryErrorState: WarTextAreaErrorBoundaryState;
  private declare invalidDataReasonState: string | null;
  private declare isIncrementalAnimating: boolean;
  private declare lazyFeatureState: Record<
    WarTextAreaLazyFeature,
    WarTextAreaLazyFeatureStatus
  >;
  private declare diagnosticsTab: 'timings' | 'warnings' | 'events';

  private readonly textareaId = `war-text-area-${getNextInstanceId()}`;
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
  private readonly portalInstanceId = getNextInstanceId();
  private isInitializedDefault = false;
  private isComposing = false;
  private pendingInternalValue: string | undefined;
  private isSpellcheckSet = false;
  private isAutocorrectSet = false;
  private isAutocapitalizeSet = false;
  private isAutocompleteSet = false;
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
  private isFindRegex = false;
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
  private isRowsExplicitlySet = false;
  private isAutoGrowExplicitlySet = false;
  private isMaxRowsExplicitlySet = false;
  private isWrapExplicitlySet = false;
  private isLineNumbersExplicitlySet = false;
  private isCopyButtonExplicitlySet = false;
  private isTabBehaviorExplicitlySet = false;
  private isShowCountExplicitlySet = false;
  private isAttachableExplicitlySet = false;
  private isFontFamilyExplicitlySet = false;
  private isMaxLengthExplicitlySet = false;
  private lastSmsKey = '';
  private lastNoteKey = '';
  private lastReviewKey = '';
  private lastPreviewRenderKey = '';
  private internalTranslations: Record<string, string> = {};
  private inlineOriginalValue = '';
  private isInlinePendingFocusTextarea = false;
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
  private static readonly instances = textAreaInstances;
  private lastNotifiedLocale: string | undefined;
  private lastLoadedLocale: string | undefined;
  private lastValidateKey = '';
  private autosaveTimer: ReturnType<typeof setTimeout> | undefined;
  private saveTimeInterval: ReturnType<typeof setInterval> | undefined;
  private lastAnnouncedSaveKey = '';
  private isDraftRestoreChecked = false;
  private readonly createdObjectUrls = new Set<string>();
  private transformRequestId = 0;
  private lastResolvedMentionsKey = '';
  private lastRemoteAnnounceAt = 0;
  private announceQueue: string[] = [];
  private announceTimer: ReturnType<typeof setTimeout> | undefined;
  private tooltipShowTimer: ReturnType<typeof setTimeout> | undefined;
  private tooltipHideTimer: ReturnType<typeof setTimeout> | undefined;
  private isTooltipDismissed = false;
  private isTooltipHovered = false;
  private isLastInputMethodKeyboard = false;
  private hasWarnedMissingLabel = false;
  private changeBaseline: WarTextAreaChangeSnapshot | undefined;
  private lastAnnouncedLineCount: number | undefined;
  private lastFocusedPopupId: 'emoji' | 'snippets' | 'find' | 'versions' | 'recent' | 'annotation' | null = null;
  private motionMediaQuery: MediaQueryList | undefined;
  private colorSchemeMediaQuery: MediaQueryList | undefined;
  private themeMutationObserver: MutationObserver | undefined;
  private dynamicStyleSheet: CSSStyleSheet | undefined;
  private dynamicStyleElement: HTMLStyleElement | undefined;
  private isDensityExplicitlySet = false;
  private lastCspStyleText = '';
  private perfTracker = createPerfTracker();
  private renderStartTimeMs = 0;
  private layoutSyncFrameId: number | undefined;
  private isLayoutSyncMicrotaskPending = false;
  private layoutSyncPendingReasons = new Set<'autogrow' | 'scroll' | 'gutter'>();
  private unobserveSharedResize: (() => void) | undefined;
  private unobserveSharedIntersection: (() => void) | undefined;
  private containerWidthPx = 0;
  private containerHeightPx = 0;
  private isContainerHidden = false;
  private lastReportedSizeKey = '';
  private pendingIncrementalPatch: WarTextAreaIncrementalUpdate | undefined;
  private incrementalAnimTimer: ReturnType<typeof setTimeout> | undefined;
  private eventLogEntries: WarTextAreaEventLogEntry[] = [];
  private eventLogSeq = 0;
  private idCounter = 0;
  private lastGoodValue = '';
  private lastGoodPreviewNode: Node | undefined;
  private isDestroyedState = false;
  private previouslyFocusedElement: HTMLElement | null = null;
  private hasHadFocusOnDisconnect = false;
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
    this.isValidating = false;
    this.reported = false;
    this.transientNotice = '';
    this.asyncResult = undefined;
    this.isMentionOpen = false;
    this.mentionActiveIndex = 0;
    this.emojiPickerOpen = false;
    this.emojiSearchQuery = '';
    this.recentEmojis = [];
    this.isSnippetsMenuOpen = false;
    this.findOpen = false;
    this.findQuery = '';
    this.findReplaceText = '';
    this.findCaseSensitive = false;
    this.findWholeWord = false;
    this.findCurrentIndex = -1;
    this.isDragActive = false;
    this.isTabEscaped = false;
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
    this.isTransformLoading = false;
    this.transformPreview = undefined;
    this.transformError = '';
    this.canUndoTransform = false;
    this.selectedEncoding = 'utf-8';
    this.selectedLineEnding = 'lf';
    this.recentValuesOpen = false;
    this.storedRecentValues = [];
    this.previewMode = 'write';
    this.isIncludeQuotedReply = true;
    this.emailGuardError = '';
    this.isFieldsetDisabled = false;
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
    this.isPartsActivated = false;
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
    this.isIncrementalAnimating = false;
    this.lazyFeatureState = {
      editing: { feature: 'editing', status: 'idle' },
      collaboration: { feature: 'collaboration', status: 'idle' },
      'import-export': { feature: 'import-export', status: 'idle' },
      diagnostics: { feature: 'diagnostics', status: 'idle' },
    };
    this.diagnosticsTab = 'timings';
    this.isFocusVisible = false;
    this.isTooltipOpen = false;
    this.isSystemReducedMotion = false;
    this.hovered = false;
    this.hasSelection = false;
    this.hasLabelSlot = false;
    this.hasTooltipSlot = false;
    this.hasEmptySlot = false;
    this.isSystemDarkScheme = false;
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
    return getResolvedTagPrefix(getTextAreaHost(this));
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
    return applyExternalUpdate(getTextAreaHost(this), nextValue);
  }

  /** Flushes any deferred external update immediately. */
  flushExternalUpdate(): boolean {
    return handleFlushExternalUpdate(getTextAreaHost(this));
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
    return getLocale(getTextAreaHost(this));
  }

  /** Active writing direction (`ltr` or `rtl`) resolved from `dir`, `auto`, ancestor `dir`, or `locale`. */
  get resolvedDirection(): 'ltr' | 'rtl' {
    return getResolvedDirection(getTextAreaHost(this));
  }

  /** Formatted date string derived from `date`, `dateFormat`, `calendar`, `timeZone`, and `locale`. */
  get formattedDate(): string | undefined {
    return getFormattedDate(getTextAreaHost(this));
  }

  /** First day of the week (`1` = Monday .. `7` = Sunday) for the active locale region. */
  get weekStart(): number {
    return getLocaleWeekStart(getLocale(getTextAreaHost(this)));
  }

  /** Formats a number using the active locale, `numberingSystem`, and `numberFormat`. */
  formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
    return formatNumber(getTextAreaHost(this), value, options);
  }

  /** Formats an amount with configured `currency`, `unit`, `unitSystem`, and `numberingSystem`. */
  formatQuantity(amount: number, options?: {
      unitDisplay?: 'short' | 'narrow' | 'long';
      currencyDisplay?: 'symbol' | 'narrowSymbol' | 'code' | 'name';
    }): string {
    return formatQuantity(getTextAreaHost(this), amount, options);
  }

  /** Formats a date or timestamp using the active locale, `calendar`, `timeZone`, and `dateFormat`. */
  formatDateValue(value: Date | number | string, options?: Intl.DateTimeFormatOptions): string | undefined {
    return formatDateValue(getTextAreaHost(this), value, options);
  }

  /** Formats a plain, plural, or select message template using the active locale and `pluralRules`. */
  formatMessageTemplate(template: Message, values: MessageValues = {}): string {
    return formatMessageTemplate(getTextAreaHost(this), template, values);
  }

  /** Returns the LDML plural category (`zero`, `one`, `two`, `few`, `many`, `other`) for `count`. */
  pluralCategory(count: number): Intl.LDMLPluralRule {
    return handlePluralCategory(getTextAreaHost(this), count);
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
    return getContainerSize(getTextAreaHost(this));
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
    return getLargeDataSummary(getTextAreaHost(this));
  }

  /**
   * Applies an incremental text patch while reusing existing DOM elements.
   * Queues the patch without doing layout/DOM work while `paused` is true.
   */
  applyIncrementalUpdate(patch: string | WarTextAreaIncrementalUpdate): boolean {
    return applyIncrementalUpdate(getTextAreaHost(this), patch);
  }

  /** Pauses incremental updates and animations until `resume()` is called. */
  pause(): void {
    return handlePause(getTextAreaHost(this));
  }

  /** Resumes incremental updates and flushes any coalesced pending patch. */
  resume(): void {
    return handleResume(getTextAreaHost(this));
  }

  /** Releases all listeners, timers, observers, caches, and restores focus if needed. */
  destroy(): void {
    return handleDestroy(getTextAreaHost(this));
  }

  /** Lazily loads an optional feature module on demand, falling back cleanly on error. */
  loadFeature(feature: WarTextAreaLazyFeature): Promise<boolean> {
    return loadFeatureForTextArea(getTextAreaHost(this), feature);
  }

  /** Returns the load status of every lazy feature module. */
  getLazyStatus(): Readonly<
    Record<WarTextAreaLazyFeature, WarTextAreaLazyFeatureStatus>
  > {
    return getLazyStatus(getTextAreaHost(this));
  }

  /** Reports an error into the component error boundary without breaking the UI. */
  reportError(source: string, error: unknown): void {
    handleCaptureBoundaryError(getTextAreaHost(this), source, error);
  }

  /** Clears the active error boundary state. */
  clearError(): void {
    return handleClearError(getTextAreaHost(this));
  }

  /** Attempts recovery from the current error boundary failure and re-renders. */
  retry(): Promise<boolean> {
    return handleRetry(getTextAreaHost(this));
  }

  /** Applies one of `referenceStates` by ID for visual/a11y testing. */
  applyReferenceState(id: string): boolean {
    return applyReferenceState(getTextAreaHost(this), id);
  }

  /** Returns active resource counts for memory/leak verification. */
  getResourceStats(): {
    listeners: number;
    timers: number;
    observers: number;
    cachedFormatters: number;
    activeInstances: number;
  } {
    return getResourceStats(getTextAreaHost(this));
  }

  /** Returns a local-only diagnostics report with timings, warnings, and replay seed. */
  diagnostics(): WarTextAreaDiagnosticsReport {
    return handleDiagnostics(getTextAreaHost(this));
  }

  /** Replays a captured diagnostic seed locally for deterministic debugging. */
  replaySeed(seed: WarTextAreaDiagnosticSeed): boolean {
    return handleReplaySeed(getTextAreaHost(this), seed);
  }

  /** Documented engine differences for deterministic testing. */
  static readonly engineNotes = WAR_TEXT_AREA_ENGINE_NOTES;

  private get testIdAttr(): WithoutHost<typeof getTestIdAttr> {
    return (...args) => getTestIdAttr(getTextAreaHost(this), ...args);
  }

  private get scheduleBatchedLayoutSync(): WithoutHost<typeof applyBatchedLayoutSync> {
    return (...args) => applyBatchedLayoutSync(getTextAreaHost(this), ...args);
  }

  /** Sorts labels by the active locale's collation rules and `collator` options without mutating input. */
  sortLabels(labels: readonly (string | null | undefined)[]): string[] {
    return getSortedTextAreaLabels(labels, getLocale(getTextAreaHost(this)), this.collator);
  }

  /** Shortens a label grapheme-safely using end or bidi-safe middle truncation. */
  abbreviateLabel(label: string, maxLength = this.abbreviate ?? 0, middle = false): string {
    return handleAbbreviateLabel(getTextAreaHost(this), label, maxLength, middle);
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
    return getExportedTextAreaTokens(options);
  }

  /** Exports all tokens including this instance's resolved theme, brand, palette, and overrides. */
  exportTokens(options: WarTextAreaExportTokensOptions = {}): string {
    return handleExportTokens(getTextAreaHost(this), options);
  }

  /** Theme currently inherited from the nearest `data-theme` region or `data-theme-owner`. */
  get scopedTheme(): WarTextAreaResolvedTheme | undefined {
    return this.scopedThemeState;
  }

  /** Active resolved theme (`light`, `dark`, or `high-contrast`). */
  get resolvedTheme(): WarTextAreaResolvedTheme {
    return getResolvedTheme(getTextAreaHost(this));
  }

  /** Active resolved density (`compact`, `comfortable`, or `spacious`), including page inheritance. */
  get resolvedDensity(): 'compact' | 'comfortable' | 'spacious' {
    return getResolvedDensity(getTextAreaHost(this));
  }

  /** Active reflected state tokens (`hovered`, `selected`, `focused`, `disabled`, `loading`, `empty`, etc.). */
  get activeStates(): readonly WarTextAreaStateName[] {
    return computeActiveStates(getTextAreaHost(this));
  }

  /** Returns the generated brand theme for the current `brand` setting, or `null` if unset. */
  getBrandTheme(): WarTextAreaBrandTheme | null {
    return getBrandTheme(getTextAreaHost(this));
  }

  /** Returns interpolated/cycled colors for the active `palette` and `colorScale`. */
  getPaletteColors(count = 5): string[] {
    return getPaletteColors(getTextAreaHost(this), count);
  }

  /** Returns `--war-palette-*` and limit tokens for the active `palette` and `colorScale`. */
  getPaletteTokens(count = 5): Record<string, string> {
    return getPaletteTokens(getTextAreaHost(this), count);
  }

  /** Returns the combined active custom-property overrides from `brand`, `palette`, `fontScale`, and `tokens`. */
  getTokens(): Record<string, string> {
    return getTokens(getTextAreaHost(this));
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
    return getForm(getTextAreaHost(this));
  }

  private get isEffectivelyDisabled(): boolean {
    return this.disabled || this.isFieldsetDisabled;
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
  async getShortcutReference(): Promise<readonly WarTextAreaShortcutDoc[]> {
    return (await handleApiFeature(getTextAreaHost(this))).getShortcutReference(this);
  }

  /** Current dictation state (`idle`, `listening`, or `error`). */
  getDictationState(): WarTextAreaDictationState {
    return this.dictationState;
  }

  /** Current read-aloud state (`idle`, `speaking`, or `error`). */
  getSpeakingState(): WarTextAreaSpeakingState {
    return this.speakingState;
  }

  /** Computed accessible name from `aria-labelledby`, `label` (prop or slot), `aria-label`, or `title`. */
  get accessibleName(): string {
    return getAccessibleName(getTextAreaHost(this));
  }

  /** Computed accessible description summarising purpose, text, limits, and validation state. */
  get accessibleDescription(): string {
    return getAccessibleDescription(getTextAreaHost(this));
  }

  /** Complete keyboard binding map for the current configuration. */
  get keymap(): readonly WarTextAreaKeyBinding[] {
    return getKeymap(getTextAreaHost(this));
  }

  /** Formatted help text listing every active keyboard binding. */
  get keyHelp(): string {
    return getKeyHelp(getTextAreaHost(this));
  }

  /** Keyboard and button alternatives for every pointer-only interaction. */
  async getKeyboardAlternatives(): Promise<readonly WarTextAreaKeyboardAlternative[]> {
    return (await handleApiFeature(getTextAreaHost(this))).getKeyboardAlternatives(this);
  }

  /** True when animations and transitions are disabled by `motion="reduce"`, test mode, or OS preference. */
  get isMotionReduced(): boolean {
    return isMotionReduced(getTextAreaHost(this));
  }

  /** Item-level semantic state for the host and active line. */
  getItemState(): Promise<{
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
  }> {
    return getItemState(getTextAreaHost(this));
  }

  /** Returns semantic line items (`name`, `value`, `position`, `setSize`, `level`, `state`). */
  getLineItems(): readonly WarTextAreaLineItem[] {
    return getLineItems(getTextAreaHost(this));
  }

  /** Moves selection/caret to the start of the 1-based `lineNumber`. */
  selectLine(lineNumber: number): boolean {
    return handleSelectLine(getTextAreaHost(this), lineNumber);
  }

  /** Returns a full readable text alternative matching the visual state and limits. */
  describe(): string {
    return this.accessibleDescription;
  }

  /** Summarises what changed since the last update in concise words and announces politely. */
  async describeChanges(options: { announce?: boolean } = {}): Promise<string> {
    return (await handleApiFeature(getTextAreaHost(this))).getChangesDescription(this, options);
  }

  /**
   * Queues a polite screen-reader announcement. Rapid bursts within 150 ms
   * are grouped into a single message. Does nothing when `announce-level="off"`.
   */
  announce(message: string): void {
    return handleAnnounce(getTextAreaHost(this), message);
  }

  /** Opens the tooltip if `tooltip` text or `slot="tooltip"` is configured. */
  showTooltip(): void {
    return handleShowTooltip(getTextAreaHost(this));
  }

  /** Dismisses the tooltip without moving focus away from the text area. */
  hideTooltip(markDismissed = true): void {
    return handleHideTooltip(getTextAreaHost(this), markDismissed);
  }

  protected override emit<T>(name: string, detail: T, options: { cancelable?: boolean } = {}): boolean {
    return emit(getTextAreaHost(this), name, detail, options);
  }

  private get now(): WithoutHost<typeof getNow> {
    return (...args) => getNow(getTextAreaHost(this), ...args);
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
    return resolveEffectiveBoxConfig(getTextAreaHost(this));
  }

  private get t(): WithoutHost<typeof getMessage> {
    return (...args) => getMessage(getTextAreaHost(this), ...args);
  }

  private get captureChangeSnapshot(): WithoutHost<typeof getChangeSnapshot> {
    return (...args) => getChangeSnapshot(getTextAreaHost(this), ...args);
  }

  private handleHostPointerEnter = (): void =>
    handleHostPointerEnter(getTextAreaHost(this));

  private handleHostPointerLeave = (): void =>
    handleHostPointerLeave(getTextAreaHost(this));

  private handleTooltipPointerEnter = (): void =>
    handleTooltipPointerEnter(getTextAreaHost(this));

  private handleTooltipPointerLeave = (): void =>
    handleTooltipPointerLeave(getTextAreaHost(this));

  private handleGlobalTooltipOpen = (event: Event): void =>
    handleGlobalTooltipOpen(getTextAreaHost(this), event);

  private handleMotionMediaChange = (event: MediaQueryListEvent): void =>
    handleMotionMediaChange(getTextAreaHost(this), event);

  private handleColorSchemeMediaChange = (event: MediaQueryListEvent): void =>
    handleColorSchemeMediaChange(getTextAreaHost(this), event);

  private handleHostKeyDownCapture = (): void =>
    handleHostKeyDownCapture(getTextAreaHost(this));

  private handleHostPointerDownCapture = (): void =>
    handleHostPointerDownCapture(getTextAreaHost(this));

  override attributeChangedCallback(
    name: string,
    oldValue: string | null,
    newValue: string | null,
  ): void {
    if (name === 'spellcheck') this.isSpellcheckSet = newValue !== null;
    if (name === 'autocorrect') this.isAutocorrectSet = newValue !== null;
    if (name === 'autocapitalize') this.isAutocapitalizeSet = newValue !== null;
    if (name === 'autocomplete') this.isAutocompleteSet = newValue !== null;
    if (name === 'rows') this.isRowsExplicitlySet = newValue !== null;
    if (name === 'auto-grow') this.isAutoGrowExplicitlySet = newValue !== null;
    if (name === 'max-rows') this.isMaxRowsExplicitlySet = newValue !== null;
    if (name === 'wrap') this.isWrapExplicitlySet = newValue !== null;
    if (name === 'line-numbers') this.isLineNumbersExplicitlySet = newValue !== null;
    if (name === 'copy-button') this.isCopyButtonExplicitlySet = newValue !== null;
    if (name === 'tab-behavior') this.isTabBehaviorExplicitlySet = newValue !== null;
    if (name === 'show-count') this.isShowCountExplicitlySet = newValue !== null;
    if (name === 'attachable') this.isAttachableExplicitlySet = newValue !== null;
    if (name === 'font-family') this.isFontFamilyExplicitlySet = newValue !== null;
    if (name === 'max-length') this.isMaxLengthExplicitlySet = newValue !== null;
    if (name === 'density' && (!this.isConnected || this.hasUpdated)) {
      this.isDensityExplicitlySet = newValue !== null;
    }
    if (name === 'data-theme-owner' && this.isConnected) {
      syncScopedInheritance(getTextAreaHost(this));
      applyThemeMutationObserver(getTextAreaHost(this));
    }
    if ((name === 'theme' || name === 'nonce') && this.isConnected) {
      syncScopedInheritance(getTextAreaHost(this));
      syncDynamicStyles(getTextAreaHost(this));
    }
    if (name === 'form' && this.isConnected) {
      syncFormFallbackBinding(getTextAreaHost(this));
    }
    super.attributeChangedCallback(name, oldValue, newValue);
  }

  override connectedCallback(): void {
    if (this.hasAttribute('density')) {
      this.isDensityExplicitlySet = true;
    }
    const ssrFallback = this.querySelector('textarea[data-war-ssr-fallback]');
    if (ssrFallback instanceof HTMLTextAreaElement) {
      if (this.value === '' && ssrFallback.value !== '') {
        this.value = ssrFallback.value;
      }
      ssrFallback.remove();
    }
    super.connectedCallback();
    this.isDestroyedState = false;
    WarTextArea.instances.add(this);
    this.lastNotifiedLocale = getLocale(getTextAreaHost(this));
    handlePreloadCatalogFor(getTextAreaHost(this), this.lastNotifiedLocale);
    if (!this.isInitializedDefault) {
      this.isInitializedDefault = true;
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
          timestamp: getNow(getTextAreaHost(this)),
          groupKind: 'discrete',
        },
      ];
      this.historyIndex = 0;
    }
    loadEmojiPreferences(getTextAreaHost(this));
    this.selectedEncoding = this.defaultEncoding;
    this.selectedLineEnding = this.defaultLineEnding;
    loadRecentValues(getTextAreaHost(this));
    syncSaveTimeTicker(getTextAreaHost(this));
    if (!this.isDraftRestoreChecked && (this.draftKey || this.draftStorage)) {
      void handleCheckAndRestoreDraft(getTextAreaHost(this));
    }
    syncFormValue(getTextAreaHost(this));
    syncHostFlags(getTextAreaHost(this));
    syncFormFallbackBinding(getTextAreaHost(this));
    this.disposables.add(
      watchLocale(this, () => {
        syncLocaleChange(getTextAreaHost(this));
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
      this.isSystemReducedMotion = this.motionMediaQuery.matches;
      this.motionMediaQuery.addEventListener?.(
        'change',
        this.handleMotionMediaChange,
      );
      this.colorSchemeMediaQuery = win.matchMedia('(prefers-color-scheme: dark)');
      this.isSystemDarkScheme = this.colorSchemeMediaQuery.matches;
      this.colorSchemeMediaQuery.addEventListener?.(
        'change',
        this.handleColorSchemeMediaChange,
      );
    }
    syncScopedInheritance(getTextAreaHost(this));
    applyThemeMutationObserver(getTextAreaHost(this));
    syncDynamicStyles(getTextAreaHost(this));

    applyResizeObservation(getTextAreaHost(this));
    applyLazyPartsObserver(getTextAreaHost(this));

    const fonts = this.ownerDocument.fonts as FontFaceSet | undefined;
    if (fonts) {
      void fonts.ready.then(() => {
        if (!this.isConnected) return;
        applyBatchedLayoutSync(getTextAreaHost(this), ['autogrow', 'scroll', 'gutter']);
      });
    }
  }

  override disconnectedCallback(): void {
    const activeShadowEl = getShadowActiveElement(getTextAreaHost(this));
    this.hasHadFocusOnDisconnect =
      this.focused ||
      Boolean(activeShadowEl) ||
      this.ownerDocument.activeElement === this;
    const restoreTarget = this.previouslyFocusedElement;
    handleCleanupResources(getTextAreaHost(this));
    super.disconnectedCallback();
    if (this.hasHadFocusOnDisconnect && restoreTarget) {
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
        applySelectionToElement(getTextAreaHost(this), 
          this.selectionStart ?? 0,
          this.selectionEnd ?? this.selectionStart ?? 0,
        );
      }
    }
    if (resolveEffectiveBoxConfig(getTextAreaHost(this)).autoGrow) syncAutoGrow(getTextAreaHost(this));
    syncScrollCues(getTextAreaHost(this));
    syncGutterHeights(getTextAreaHost(this));
    syncFormValidity(getTextAreaHost(this), computeValidationState(getTextAreaHost(this)));
    if (this.pendingFocus && !this.disabled) {
      const opts = this.pendingFocus;
      this.pendingFocus = undefined;
      focusTextarea(getTextAreaHost(this), opts, true);
    } else if (this.autofocus && !this.disabled) {
      focusTextarea(getTextAreaHost(this), undefined, false);
    }
  }

  override willUpdate(changed: PropertyValues<this>): void {
    return willUpdate(getTextAreaHost(this), changed);
  }

  override updated(changed: PropertyValues<this>): void {
    return updated(getTextAreaHost(this), changed);
  }

  /** Native form reset callback. */
  formResetCallback(): void {
    this.reset();
  }

  /** Native form disabled callback (e.g. `<fieldset disabled>`). */
  formDisabledCallback(disabled: boolean): void {
    this.isFieldsetDisabled = disabled;
    syncFormValue(getTextAreaHost(this));
  }

  /** Native form state restore callback (autofill & history navigation). */
  formStateRestoreCallback(state: string | File | FormData | null, mode?: 'restore' | 'autocomplete'): void {
    return handleFormStateRestoreCallback(getTextAreaHost(this), state, mode);
  }

  /** Checks validity against all validation rules without showing UI feedback. */
  checkValidity(): boolean {
    return handleCheckValidity(getTextAreaHost(this));
  }

  /** Checks validity, reveals error messages immediately, and focuses if invalid unless canceled. */
  reportValidity(): boolean {
    return handleReportValidity(getTextAreaHost(this));
  }

  /**
   * Restores `value` to `defaultValue`, clears `touched` and `reported`,
   * cancels pending async checks, raises one change event when the value
   * changes, and announces the reset to assistive technology.
   */
  reset(): void {
    return handleReset(getTextAreaHost(this));
  }

  /**
   * Sets the value programmatically. Non-string inputs are ignored safely.
   * Events emitted from this method carry `programmatic: true`.
   */
  setValue(nextValue: string): void {
    return setValue(getTextAreaHost(this), nextValue);
  }

  /** Focuses the inner textarea safely; announces programmatic focus. */
  override focus(options?: FocusOptions): void {
    return focus(getTextAreaHost(this), options);
  }

  /** Selects all text in the textarea. */
  select(): void {
    return handleSelect(getTextAreaHost(this));
  }

  /** Sets the caret or selection range safely, clamping to `[0, value.length]`. */
  setSelectionRange(start: number, end: number, direction?: 'forward' | 'backward' | 'none'): void {
    return setSelectionRange(getTextAreaHost(this), start, end, direction);
  }

  /** Scrolls the inner textarea to the given offsets safely. */
  scrollToPosition(top: number, left = 0): void {
    return handleScrollToPosition(getTextAreaHost(this), top, left);
  }

  /** Reverts to the previous edit in the undo history stack. */
  undo(): boolean {
    return handleUndo(getTextAreaHost(this));
  }

  /** Reapplies a previously undone edit from the history stack. */
  redo(): boolean {
    return handleRedo(getTextAreaHost(this));
  }

  /** Opens the find and replace bar and optionally focuses its search input. */
  openFind(focusInput = true): void {
    return openFind(getTextAreaHost(this), focusInput);
  }

  /** Closes the find and replace bar and clears find highlights. */
  closeFind(): void {
    return closeFind(getTextAreaHost(this));
  }

  /** Searches inside the text, highlights matches, and returns match summary. */
  find(query?: string, options?: WarTextAreaFindOptions): WarTextAreaFindResult {
    return handleFind(getTextAreaHost(this), query, options);
  }

  /** Moves to the next search match. */
  findNext(): WarTextAreaFindResult {
    return handleFindNext(getTextAreaHost(this));
  }

  /** Moves to the previous search match. */
  findPrevious(): WarTextAreaFindResult {
    return handleFindPrevious(getTextAreaHost(this));
  }

  /** Replaces the currently active match and advances to the next one. */
  replaceNext(replacement?: string): boolean {
    return handleReplaceNext(getTextAreaHost(this), replacement);
  }

  /** Replaces all matches of `query` with `replacement` and returns replacement count. */
  replaceAll(query?: string, replacement?: string, options?: WarTextAreaFindOptions): number {
    return handleReplaceAll(getTextAreaHost(this), query, replacement, options);
  }

  /** Inserts a snippet by ID or object at the current selection and activates placeholders. */
  insertSnippet(snippetOrId: string | WarTextAreaSnippet): boolean {
    return handleInsertSnippet(getTextAreaHost(this), snippetOrId);
  }

  /** Reads the field text (or provided text) aloud via browser speech synthesis when supported. */
  speak(text?: string): boolean {
    return handleSpeak(getTextAreaHost(this), text);
  }

  /** Stops active speech synthesis playback. */
  stopSpeaking(): void {
    return handleStopSpeaking(getTextAreaHost(this));
  }

  /** Starts browser speech recognition dictation when supported. */
  startDictation(): boolean {
    return handleStartDictation(getTextAreaHost(this));
  }

  /** Stops active speech recognition dictation. */
  stopDictation(): void {
    return handleStopDictation(getTextAreaHost(this));
  }

  /** Toggles dictation between listening and idle. */
  toggleDictation(): boolean {
    return toggleDictation(getTextAreaHost(this));
  }

  /** Clears the current text value when editable and non-empty. */
  clear(): boolean {
    return handleClear(getTextAreaHost(this));
  }

  /** Copies the current text value to the clipboard and shows feedback. */
  copy(): Promise<boolean> {
    return handleCopy(getTextAreaHost(this));
  }

  /** Opens the expanded fullscreen focus editor dialog. */
  openFullscreen(): void {
    return openFullscreen(getTextAreaHost(this));
  }

  /** Closes the expanded fullscreen editor dialog and restores focus. */
  closeFullscreen(): void {
    return closeFullscreen(getTextAreaHost(this));
  }

  /** Toggles fullscreen editor mode and returns the new open state. */
  toggleFullscreen(): boolean {
    return toggleFullscreen(getTextAreaHost(this));
  }

  /** Appends attachments (enforcing `maxFiles`, `maxImages`, `maxFileSize`, `acceptFiles`) and emits `war-text-area-attachments-change`. */
  addAttachments(files:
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
        }[]): void {
    return handleAddAttachments(getTextAreaHost(this), files);
  }

  /** Updates alternative text for an image attachment (and syncs inline marker if any). */
  setAttachmentAlt(id: string, alt: string): boolean {
    return setAttachmentAlt(getTextAreaHost(this), id, alt);
  }

  /** Removes a pending attachment by ID and revokes any generated preview URL. */
  removeAttachment(id: string): void {
    return handleRemoveAttachment(getTextAreaHost(this), id);
  }

  /** Clears all pending attachments and revokes generated preview URLs. */
  clearAttachments(): void {
    return handleClearAttachments(getTextAreaHost(this));
  }

  /** Saves the current text as a local draft immediately. */
  saveDraft(): Promise<boolean> {
    return handleSaveDraft(getTextAreaHost(this));
  }

  /** Restores a stored or conflicting draft into the editor and announces once. */
  restoreDraft(): Promise<boolean> {
    return handleRestoreDraft(getTextAreaHost(this));
  }

  /** Clears any stored draft from local/custom storage and dismisses the draft bar. */
  clearDraft(): Promise<void> {
    return handleClearDraft(getTextAreaHost(this));
  }

  /** Adds a comment/annotation on the current selection or provided range. */
  addAnnotation(input: {
    start?: number;
    end?: number;
    body: string;
    author?: string;
    id?: string;
  }): Promise<WarTextAreaAnnotation | undefined> {
    return handleAddAnnotation(getTextAreaHost(this), input);
  }

  /** Adds a reply to an existing annotation thread. */
  replyToAnnotation(id: string, body: string, author?: string): WarTextAreaAnnotationReply | undefined {
    return handleReplyToAnnotation(getTextAreaHost(this), id, body, author);
  }

  /** Marks an annotation thread resolved or reopened. */
  resolveAnnotation(id: string, resolved = true): boolean {
    return resolveAnnotation(getTextAreaHost(this), id, resolved);
  }

  /** Opens or closes an annotation thread by ID. */
  openAnnotation(id: string | null): void {
    return openAnnotation(getTextAreaHost(this), id);
  }

  /** Saves a revision snapshot locally, enforcing `maxVersions`. */
  async saveVersion(label?: string, author?: string): Promise<WarTextAreaVersion> {
    return (await handleApiFeature(getTextAreaHost(this))).createVersion(this, label, author);
  }

  /** Computes a local diff between two versions or raw text strings. */
  diff(fromValueOrVersionId?: string, toValueOrVersionId?: string): WarTextAreaDiffResult {
    return handleDiff(getTextAreaHost(this), fromValueOrVersionId, toValueOrVersionId);
  }

  /** Restores a previously saved revision version by ID. */
  async restoreVersion(versionId: string): Promise<boolean> {
    return (await handleApiFeature(getTextAreaHost(this))).restoreVersion(this, versionId);
  }

  /** Opens the revision history and diff panel. */
  openVersions(): void {
    return openVersions(getTextAreaHost(this));
  }

  /** Closes the revision history and diff panel. */
  closeVersions(): void {
    this.versionsOpen = false;
  }

  /** Applies a remote collaborator edit while keeping the local caret stable. */
  async applyRemoteChange(change: WarTextAreaRemoteChange): Promise<boolean> {
    return (await handleApiFeature(getTextAreaHost(this))).applyRemoteChange(this, change);
  }

  /** Resolves all mentions present in the text into stable IDs and display metadata. */
  resolveMentions(): readonly WarTextAreaResolvedMention[] {
    return resolveMentions(getTextAreaHost(this));
  }

  /** Returns unique stable IDs of mentions currently present in the text. */
  getMentionIds(): readonly string[] {
    return this.resolveMentions().map((m) => m.id);
  }

  /** Invokes the host-supplied transform/translate hook and opens a preview with undo support. */
  runTransform(options?: {
    action?: string;
    targetLanguage?: string;
  }): Promise<boolean> {
    return handleRunTransform(getTextAreaHost(this), options);
  }

  /** Applies the active transform preview text and supports undo via `undo()`. */
  applyTransformPreview(): boolean {
    return applyTransformPreview(getTextAreaHost(this));
  }

  /** Discards the active transform preview without altering text. */
  discardTransformPreview(): void {
    return handleDiscardTransformPreview(getTextAreaHost(this));
  }

  /** Imports text from a local File with encoding and line-ending options, warning on large files. */
  importFile(file: File, options?: {
      encoding?: WarTextAreaFileEncoding;
      lineEnding?: WarTextAreaLineEnding | 'preserve';
      mode?: 'replace' | 'insert';
    }): Promise<{ ok: boolean; text?: string; warning?: string; error?: string }> {
    return handleImportFile(getTextAreaHost(this), file, options);
  }

  /** Exports current text as a local file download with encoding and line-ending options. */
  exportFile(options?: {
    fileName?: string;
    encoding?: WarTextAreaFileEncoding;
    lineEnding?: WarTextAreaLineEnding;
    mimeType?: string;
  }): Promise<{
    ok: boolean;
    fileName: string;
    encoding: WarTextAreaFileEncoding;
    lineEnding: WarTextAreaLineEnding;
    size: number;
    content: string;
    error?: string;
  }> {
    return handleExportFile(getTextAreaHost(this), options);
  }

  /** Returns the current per-field list of recent values. */
  getRecentValues(): readonly string[] {
    return getRecentValues(getTextAreaHost(this));
  }

  /** Saves a value into the per-field recent values list when enabled and not sensitive. */
  saveRecentValue(value = this.value): void {
    return handleSaveRecentValue(getTextAreaHost(this), value);
  }

  /** Clears per-field recent values from local storage and state. */
  clearRecentValues(): void {
    return handleClearRecentValues(getTextAreaHost(this));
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
  async getEventOrderReference(): Promise<readonly string[]> {
    return (await handleApiFeature(getTextAreaHost(this))).getEventOrderReference();
  }

  /** Emits a chat or email send event and clears the draft when `clearOnSend` is enabled. */
  send(trigger: 'enter' | 'shortcut' | 'button' | 'method' = 'method'): boolean {
    return handleSend(getTextAreaHost(this), trigger);
  }

  private focusTextarea(options: FocusOptions | undefined, announce: boolean): void {
    return focusTextarea(getTextAreaHost(this), options, announce);
  }

  private applySelectionToElement(start: number, end: number, direction?: 'forward' | 'backward' | 'none'): void {
    return applySelectionToElement(getTextAreaHost(this), start, end, direction);
  }

  private handleExternalFormData = (event: FormDataEvent): void =>
    handleExternalFormData(getTextAreaHost(this), event);

  private handleExternalFormReset = (): void =>
    handleExternalFormReset(getTextAreaHost(this));

  private syncFormValue(): void {
    return syncFormValue(getTextAreaHost(this));
  }

  /** Returns the current payload submitted to a parent or associated form. */
  getFormValue(): string | File | FormData | null {
    return handleBuildFormSubmissionValue(getTextAreaHost(this));
  }

  private syncHostFlags(snapshot?: ValidationSnapshot): void {
    return syncHostFlags(getTextAreaHost(this), snapshot);
  }

  private computeValidationState(): ValidationSnapshot {
    return computeValidationState(getTextAreaHost(this));
  }

  private syncAutoGrow(): void {
    return syncAutoGrow(getTextAreaHost(this));
  }

  private handleCompositionStart = (): void =>
    handleCompositionStart(getTextAreaHost(this));

  private handleCompositionEnd = (event: CompositionEvent): void =>
    handleCompositionEnd(getTextAreaHost(this), event);

  private handleInput = (event: Event): void =>
    handleInput(getTextAreaHost(this), event);

  private handleTextareaScroll = (): void =>
    handleTextareaScroll(getTextAreaHost(this));

  private getActiveSelectionRange(): { start: number; end: number } {
    return getActiveSelectionRange(getTextAreaHost(this));
  }

  private get commitEditedValue(): WithoutHost<typeof applyEditedValue> {
    return (...args) => applyEditedValue(getTextAreaHost(this), ...args);
  }

  private get saveEmojiPreferences(): WithoutHost<typeof updateEmojiPreferences> {
    return (...args) => updateEmojiPreferences(getTextAreaHost(this), ...args);
  }

  private get recordRecentEmoji(): WithoutHost<typeof updateRecentEmoji> {
    return (...args) => updateRecentEmoji(getTextAreaHost(this), ...args);
  }

  private get refreshFindMatches(): WithoutHost<typeof updateFindMatches> {
    return (...args) => updateFindMatches(getTextAreaHost(this), ...args);
  }

  private handleTextareaKeyDown = (event: KeyboardEvent): void =>
    handleTextareaKeyDown(getTextAreaHost(this), event);

  private handlePaste = (event: ClipboardEvent): void =>
    handlePaste(getTextAreaHost(this), event);

  private handleDragEnter = (event: DragEvent): void =>
    handleDragEnter(getTextAreaHost(this), event);

  private handleDragOver = (event: DragEvent): void =>
    handleDragOver(getTextAreaHost(this), event);

  private handleDragLeave = (event: DragEvent): void =>
    handleDragLeave(getTextAreaHost(this), event);

  private handleDrop = (event: DragEvent): void =>
    handleDrop(getTextAreaHost(this), event);

  private handleFileInputChange = (event: Event): void =>
    handleFileInputChange(getTextAreaHost(this), event);

  private handleChange = (): void =>
    handleChange(getTextAreaHost(this));

  private handleFocus = (event?: FocusEvent): void =>
    handleFocus(getTextAreaHost(this), event);

  private handleBlur = (event: FocusEvent): void =>
    handleBlur(getTextAreaHost(this), event);

  private handleSelectionActivity = (): void =>
    handleSelectionActivity(getTextAreaHost(this));

  private handleResizePointerDown = (event: PointerEvent): void =>
    handleResizePointerDown(getTextAreaHost(this), event);

  private handleResizePointerMove = (event: PointerEvent): void =>
    handleResizePointerMove(getTextAreaHost(this), event);

  private handleResizePointerUp = (event: PointerEvent): void =>
    handleResizePointerUp(getTextAreaHost(this), event);

  private handleResizeKeyDown = (event: KeyboardEvent): void =>
    handleResizeKeyDown(getTextAreaHost(this), event);

  private handleSlotChange = (slotName:
      | 'prefix'
      | 'suffix'
      | 'actions'
      | 'header'
      | 'footer'
      | 'label'
      | 'tooltip'
      | 'empty', event: Event): void =>
    handleSlotChange(getTextAreaHost(this), slotName, event);

  private handleFullscreenDialogKeyDown = (event: KeyboardEvent): void =>
    handleFullscreenDialogKeyDown(getTextAreaHost(this), event);

  private handleChatAttachChange = (event: Event): void =>
    handleChatAttachChange(getTextAreaHost(this), event);

  private emitMentionsIfChanged(): void {
    return emitMentionsIfChanged(getTextAreaHost(this));
  }

  private handleToolbarKeyDown = (event: KeyboardEvent): void =>
    handleToolbarKeyDown(getTextAreaHost(this), event);

  /** Switches between `'write'` and `'preview'` tabs in comment preview mode. */
  setPreviewMode(mode: WarTextAreaPreviewMode): void {
    return setPreviewMode(getTextAreaHost(this), mode);
  }

  /** Toggles between `'write'` and `'preview'` tabs. */
  togglePreview(): WarTextAreaPreviewMode {
    return togglePreview(getTextAreaHost(this));
  }

  /** Inserts an email signature block without duplicating an existing signature. */
  insertSignature(sig = this.signature): boolean {
    return handleInsertSignature(getTextAreaHost(this), sig);
  }

  /** Returns the composed email body including quoted reply text when active. */
  getEmailBody(): string {
    return getEmailBody(getTextAreaHost(this));
  }

  /** Returns the combined review structure (`{ rating, tags, text, complete }`). */
  getReviewValue(): WarTextAreaReviewValue {
    return getReviewValue(getTextAreaHost(this));
  }

  /** Derives note title, summary, and full body according to `deriveTitle` rules. */
  getNoteParts(): WarTextAreaNoteParts {
    return getNoteParts(getTextAreaHost(this));
  }

  /** Returns a map of all configured language codes to their current translated text. */
  getTranslations(): Record<string, string> {
    return getTranslations(getTextAreaHost(this));
  }

  /** Replaces the multi-language translation map and updates the active language text. */
  setTranslations(map: Record<string, string>): void {
    return setTranslations(getTextAreaHost(this), map);
  }

  /** Switches the active language tab in multi-language mode. */
  selectLanguage(code: string): boolean {
    return handleSelectLanguage(getTextAreaHost(this), code);
  }

  /** Returns detected `http(s)` / `www.` links in the current text (useful in bio mode). */
  getDetectedLinks(): readonly string[] {
    return getDetectedLinks(getTextAreaHost(this));
  }

  /** Switches `pattern="inline"` into active editing mode. */
  enterInlineEdit(): boolean {
    return handleEnterInlineEdit(getTextAreaHost(this));
  }

  /** Validates and saves the current value in `pattern="inline"` mode. */
  saveInlineEdit(returnFocusToDisplay = true): boolean {
    return handleSaveInlineEdit(getTextAreaHost(this), returnFocusToDisplay);
  }

  /** Cancels editing in `pattern="inline"` mode and restores the pre-edit value. */
  cancelInlineEdit(returnFocusToDisplay = true): void {
    return handleCancelInlineEdit(getTextAreaHost(this), returnFocusToDisplay);
  }

  /** Returns the structured payload for form `submitAs="json"` or host inspection. */
  getStructuredValue(): unknown {
    return getStructuredValue(getTextAreaHost(this));
  }

  /** Returns a full debug/testing snapshot of the current control state. */
  getState(): WarTextAreaDebugState {
    return getState(getTextAreaHost(this));
  }

  override render(): TemplateResult<1> {
    return render(getTextAreaHost(this));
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
