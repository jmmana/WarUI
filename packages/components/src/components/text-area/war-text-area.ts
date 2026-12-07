import { css, html, nothing, type PropertyValues } from 'lit';
import {
  formatMessage,
  Messages,
  resolveLocale,
} from '@warlockcode/warui-core';
import { watchLocale } from '../../base/locale-watch.js';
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
 * @slot prefix - Leading icon, text, or control placed before the textarea.
 * @slot suffix - Trailing icon, text, or action button placed after the textarea.
 * @slot header - Optional custom content rendered in the header toolbar area.
 * @slot footer - Optional custom content rendered in the footer toolbar area.
 * @slot actions - Optional corner action buttons (e.g., send or attach).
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
 */
export class WarTextArea extends WarElement {
  static formAssociated = true;

  static override properties = {
    value: { type: String },
    defaultValue: { type: String, attribute: 'default-value' },
    name: { type: String, reflect: true },
    label: { type: String },
    floatingLabel: { type: Boolean, attribute: 'floating-label', reflect: true },
    labelPlacement: { type: String, attribute: 'label-placement', reflect: true },
    placeholder: { type: String },
    rows: { type: Number },
    minRows: { type: Number, attribute: 'min-rows' },
    maxRows: { type: Number, attribute: 'max-rows' },
    autoGrow: { type: Boolean, attribute: 'auto-grow', reflect: true },
    resize: { type: String, reflect: true },
    minHeight: { type: String, attribute: 'min-height' },
    maxHeight: { type: String, attribute: 'max-height' },
    minWidth: { type: String, attribute: 'min-width' },
    maxWidth: { type: String, attribute: 'max-width' },
    cols: { type: Number },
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
    maxLength: { type: Number, attribute: 'max-length' },
    showCount: { type: Boolean, attribute: 'show-count', reflect: true },
    countMode: { type: String, attribute: 'count-mode', reflect: true },
    warnThreshold: { type: Number, attribute: 'warn-threshold' },
    showWords: { type: Boolean, attribute: 'show-words', reflect: true },
    showLines: { type: Boolean, attribute: 'show-lines', reflect: true },
    required: { type: Boolean, reflect: true },
    minLength: { type: Number, attribute: 'min-length' },
    softLimit: { type: Number, attribute: 'soft-limit' },
    hardLimit: { type: Number, attribute: 'hard-limit' },
    maxLines: { type: Number, attribute: 'max-lines' },
    maxLineLength: { type: Number, attribute: 'max-line-length' },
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
    focused: { state: true },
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
  };

  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: block;
        inline-size: 100%;
        max-inline-size: 100%;
      }

      :host([hidden]),
      [hidden] {
        display: none;
      }

      .base {
        display: flex;
        flex-direction: column;
        gap: var(--_field-gap, var(--war-space-xs, 0.25rem));
        inline-size: 100%;
        max-inline-size: 100%;
        --_pad-y: var(
          --war-textarea-padding-y,
          var(--war-text-area-padding-y, var(--war-space-sm, 0.5rem))
        );
        --_pad-x: var(
          --war-textarea-padding-x,
          var(--war-text-area-padding-x, var(--war-space-sm, 0.75rem))
        );
        --_control-min: var(--war-textarea-control-min-size, 24px);
        --_floating-offset: 0px;
      }

      .base.size-sm {
        --_pad-y: var(
          --war-textarea-padding-y-sm,
          var(--war-space-xs, 0.25rem)
        );
        --_pad-x: var(
          --war-textarea-padding-x-sm,
          var(--war-space-xs, 0.5rem)
        );
        --_field-gap: var(--war-space-2xs, 0.125rem);
      }

      .base.size-lg {
        --_pad-y: var(
          --war-textarea-padding-y-lg,
          var(--war-space-md, 0.75rem)
        );
        --_pad-x: var(
          --war-textarea-padding-x-lg,
          var(--war-space-md, 1rem)
        );
        --_field-gap: var(--war-space-sm, 0.5rem);
      }

      .base.density-compact {
        --_pad-y: var(
          --war-textarea-padding-y-compact,
          var(--war-space-2xs, 0.25rem)
        );
        --_pad-x: var(
          --war-textarea-padding-x-compact,
          var(--war-space-xs, 0.5rem)
        );
        --_field-gap: var(--war-space-2xs, 0.125rem);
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
          --war-textarea-label-color,
          var(--war-text-area-label-color, var(--war-color-on-surface))
        );
        font-size: var(--war-font-size-sm, 0.875rem);
        font-weight: var(--war-font-weight-medium, 500);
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
        border: var(--war-textarea-border-width, var(--war-border-width, 1px))
          solid
          var(
            --war-textarea-border-color,
            var(--war-text-area-border-color, var(--war-color-border))
          );
        border-radius: var(
          --war-textarea-radius,
          var(--war-text-area-radius, var(--war-radius-md, 0.375rem))
        );
        background: var(
          --war-textarea-bg,
          var(--war-text-area-bg, var(--war-color-surface))
        );
        transition:
          border-color var(--war-duration-fast, 150ms) ease,
          background-color var(--war-duration-fast, 150ms) ease,
          box-shadow var(--war-duration-fast, 150ms) ease;
      }

      .container.variant-filled {
        border-color: transparent;
        border-block-end-color: var(
          --war-textarea-border-color,
          var(--war-text-area-border-color, var(--war-color-border))
        );
        background: var(
          --war-textarea-filled-bg,
          var(--war-color-surface-subtle, var(--war-color-surface))
        );
      }

      .container.variant-underline {
        border-width: 0;
        border-block-end-width: var(--war-textarea-underline-width, 1px);
        border-block-end-style: solid;
        border-block-end-color: var(
          --war-textarea-border-color,
          var(--war-text-area-border-color, var(--war-color-border))
        );
        border-radius: 0;
        background: transparent;
      }

      .container.variant-borderless {
        border-color: transparent;
        background: transparent;
      }

      .container:hover:not(.disabled):not(.focused):not(.state-error) {
        border-color: var(
          --war-textarea-hover-border-color,
          var(
            --war-text-area-hover-border-color,
            var(--war-color-on-surface-muted, GrayText)
          )
        );
      }

      .container.variant-underline:hover:not(.disabled):not(.focused):not(.state-error) {
        border-block-end-color: var(
          --war-textarea-hover-border-color,
          var(--war-color-on-surface-muted, GrayText)
        );
      }

      .container.focused {
        border-color: var(
          --war-textarea-focus-border-color,
          var(
            --war-text-area-focus-border-color,
            var(--war-color-primary, Highlight)
          )
        );
        outline: var(--war-textarea-focus-ring-width, 2px) solid
          var(
            --war-textarea-focus-ring-color,
            var(
              --war-text-area-focus-ring-color,
              var(--war-color-focus-ring, var(--war-color-primary, Highlight))
            )
          );
        outline-offset: var(--war-textarea-focus-ring-offset, 1px);
      }

      .container.variant-underline.focused {
        border-block-end-width: 2px;
      }

      .container.state-error {
        border-color: var(
          --war-textarea-error-border-color,
          var(--war-color-danger)
        );
        box-shadow: inset 0 0 0 1px
          var(--war-textarea-error-border-color, var(--war-color-danger));
      }

      .container.variant-underline.state-error {
        box-shadow: none;
        border-block-end-width: 2px;
      }

      .container.state-warning {
        border-color: var(--war-color-warning);
      }

      .container.state-success {
        border-color: var(--war-color-success);
      }

      .container.disabled {
        background: var(
          --war-textarea-disabled-bg,
          var(
            --war-text-area-disabled-bg,
            var(--war-color-surface-disabled, var(--war-color-surface-subtle))
          )
        );
        border-color: var(
          --war-textarea-disabled-border-color,
          var(
            --war-text-area-disabled-border-color,
            var(--war-color-border-subtle, var(--war-color-border))
          )
        );
        opacity: var(--war-opacity-disabled, 0.6);
        cursor: not-allowed;
      }

      .container.readonly {
        background: var(
          --war-textarea-readonly-bg,
          var(
            --war-text-area-readonly-bg,
            var(--war-color-surface-subtle, var(--war-color-surface))
          )
        );
        border-style: dashed;
      }

      .container.placement-inside .label {
        padding-block: var(--war-space-xs, 0.25rem) 0;
        padding-inline: var(--_pad-x);
      }

      .container.placement-floating {
        --_floating-offset: var(--war-textarea-floating-offset, 1.25rem);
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

      :host(:dir(rtl)) .container.placement-floating .label {
        transform-origin: top right;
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
        min-inline-size: 2.25rem;
        padding-block: calc(var(--_pad-y) + var(--_floating-offset, 0px))
          var(--_pad-y);
        padding-inline: var(--war-space-xs, 0.375rem);
        border-inline-end: var(--war-border-width, 1px) solid
          var(--war-color-border-subtle, var(--war-color-border));
        background: var(
          --war-textarea-gutter-bg,
          var(--war-color-surface-subtle, var(--war-color-surface))
        );
        color: var(
          --war-textarea-gutter-color,
          var(--war-color-on-surface-muted, GrayText)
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
        font-variant-numeric: tabular-nums;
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
      .snippet-option:hover,
      .snippet-option:focus-visible {
        background: var(--war-color-primary-container);
        color: var(--war-color-on-primary-container, var(--war-color-on-surface));
        outline: none;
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

      .emoji-option:hover,
      .emoji-option:focus-visible {
        background: var(--war-color-primary-container);
        border-color: var(--war-color-primary);
        outline: none;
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
          --war-textarea-color,
          var(--war-text-area-color, var(--war-color-on-surface))
        );
        font-family: var(--_font-family);
        font-size: var(--_font-size);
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
        color: var(--war-text-area-placeholder-color, var(--war-color-on-surface-muted, GrayText));
      }

      .textarea:disabled {
        cursor: not-allowed;
        color: var(--war-color-on-surface-disabled, GrayText);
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
        inline-size: 1.25rem;
        block-size: 1.25rem;
        padding: 0;
        border: 0;
        background: transparent;
        color: var(--war-color-on-surface-muted, GrayText);
        touch-action: none;
        user-select: none;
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

      :host(:dir(rtl)) .resize-handle.dir-both {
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
        color: var(--war-color-on-surface-muted, GrayText);
        font-variant-numeric: tabular-nums;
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
        .label,
        .container,
        .textarea,
        .scroll-fade {
          transition: none;
        }
        .busy-spinner {
          animation: none;
        }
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

        .container.focused {
          outline: 2px solid Highlight;
          border-color: Highlight;
        }

        .container.state-error {
          border-color: LinkText;
        }

        .action-btn,
        .tool-btn {
          border-color: ButtonText;
          color: ButtonText;
        }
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
  declare density: 'comfortable' | 'compact';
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
  }[];
  declare clearOnSend: boolean;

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

  private readonly textareaId = `war-text-area-${++nextId}`;
  private readonly reasonId = `${this.textareaId}-reason`;
  private readonly errorId = `${this.textareaId}-error`;
  private readonly warningId = `${this.textareaId}-warning`;
  private readonly successId = `${this.textareaId}-success`;
  private readonly hintId = `${this.textareaId}-hint`;
  private readonly tabHintId = `${this.textareaId}-tab-hint`;
  private readonly busyId = `${this.textareaId}-busy`;
  private readonly counterId = `${this.textareaId}-counter`;
  private readonly mentionListId = `${this.textareaId}-mentions`;
  private readonly chatHintId = `${this.textareaId}-chat-hint`;
  private readonly internals: ElementInternals | undefined;
  private readonly live: LiveRegionController;
  private committedValue = '';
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
  private lastValidateKey = '';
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
    this.internals =
      typeof this.attachInternals === 'function'
        ? this.attachInternals()
        : undefined;
    this.live = new LiveRegionController(this);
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
    sendMode: ReturnType<typeof resolveSendOnEnter>;
  } {
    const isChat = this.pattern === 'chat';
    const autoGrow = this.autoGrow || (isChat && !this.autoGrowExplicitlySet);
    const rows =
      isChat && !this.rowsExplicitlySet ? 1 : this.rows;
    const maxRows =
      isChat && !this.maxRowsExplicitlySet && this.maxRows === undefined
        ? 6
        : this.maxRows;
    const sendMode = resolveSendOnEnter(this.sendOnEnter, isChat);
    return { autoGrow, rows, maxRows, isChat, sendMode };
  }

  private activeLocale(): string {
    return resolveLocale(
      this.locale ||
        this.closest('[lang]')?.getAttribute('lang') ||
        this.ownerDocument.documentElement.lang ||
        'en',
    );
  }

  private t(
    key: keyof WarTextAreaStrings,
    values: Readonly<Record<string, string | number>> = {},
  ): string {
    const locale = this.activeLocale();
    const override = this.i18n?.[key];
    if (override) return formatMessage(override, locale, values);
    if (!catalog.has(key, locale)) {
      void catalog.load(locale).then(() => {
        if (this.isConnected && catalog.has(key, locale)) this.requestUpdate();
      });
    }
    return catalog.format(key, locale, values);
  }

  private resolvedAccessibleName(): string {
    if (this.label) return this.label;
    if (this.ariaLabel) return this.ariaLabel;
    return this.t('textAreaField');
  }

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
    super.attributeChangedCallback(name, oldValue, newValue);
  }

  override connectedCallback(): void {
    super.connectedCallback();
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
          timestamp: Date.now(),
          groupKind: 'discrete',
        },
      ];
      this.historyIndex = 0;
    }
    this.loadEmojiPreferences();
    this.syncFormValue();
    this.syncHostFlags();
    this.disposables.add(watchLocale(this, () => this.requestUpdate()));

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        if (this.resolveEffectiveBoxConfig().autoGrow) this.syncAutoGrow();
        this.syncScrollCues();
        this.syncGutterHeights();
      });
      this.resizeObserver.observe(this);
      this.disposables.add(() => {
        this.resizeObserver?.disconnect();
        this.resizeObserver = undefined;
      });
    }

    const fonts = this.ownerDocument.fonts as FontFaceSet | undefined;
    if (fonts) {
      void fonts.ready.then(() => {
        if (!this.isConnected) return;
        if (this.resolveEffectiveBoxConfig().autoGrow) this.syncAutoGrow();
        this.syncScrollCues();
        this.syncGutterHeights();
      });
    }
  }

  override disconnectedCallback(): void {
    this.cancelAsyncValidation();
    if (this.copyResetTimer !== undefined) {
      clearTimeout(this.copyResetTimer);
      this.copyResetTimer = undefined;
    }
    this.gutterMirror?.remove();
    this.gutterMirror = undefined;
    this.stopDictation();
    this.stopSpeaking();
    super.disconnectedCallback();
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
    const textarea = this.textareaElement;
    if (
      textarea &&
      this.shadowRoot?.activeElement === textarea &&
      !this.savedSelection
    ) {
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
    if (changed.has('value') && this.hasUpdated) {
      if (this.pendingInternalValue === this.value) {
        this.pendingInternalValue = undefined;
      } else {
        this.pendingInternalValue = undefined;
        this.applyProgrammaticHistoryRule(this.value);
        this.mentionTokens = reconcileMentionTokens(this.mentionTokens, this.value);
        if (this.findOpen && this.findQuery) {
          this.refreshFindMatches(false);
        }
      }
    }
    if (changed.has('historyLimit')) {
      this.trimHistoryToLimit();
    }
    if (changed.has('mentions') && this.mentionOpen && this.activeMention) {
      this.refreshActiveMentionItems();
    }
    if (changed.has('value') || changed.has('disabled')) {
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
        textarea.style.height = '';
        textarea.style.overflowY = '';
      }
    }

    this.syncScrollCues();
    if (
      this.lineNumbers &&
      (changed.has('value') ||
        changed.has('lineNumbers') ||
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

    const validation = this.computeValidationState();
    this.syncHostFlags();
    this.syncFormValidity(validation);
    this.emitValidationIfChanged(validation);
    this.announceValidationChanges(validation);
  }

  /** Native form reset callback. */
  formResetCallback(): void {
    this.reset();
  }

  /** Checks validity against all validation rules without showing UI feedback. */
  checkValidity(): boolean {
    const snapshot = this.computeValidationState();
    this.syncFormValidity(snapshot);
    return snapshot.valid;
  }

  /** Checks validity, reveals error messages immediately, and focuses if invalid. */
  reportValidity(): boolean {
    this.reported = true;
    const snapshot = this.computeValidationState();
    this.syncFormValidity(snapshot);
    this.announceValidationChanges(snapshot);
    if (!snapshot.valid && !this.disabled) {
      this.focusTextarea(undefined, false);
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
    this.pendingInternalValue = next;
    this.value = next;
    this.committedValue = next;
    this.historyEntries = [
      {
        value: next,
        selectionStart: 0,
        selectionEnd: 0,
        timestamp: Date.now(),
        groupKind: 'discrete',
      },
    ];
    this.historyIndex = 0;

    const textarea = this.textareaElement;
    if (textarea) textarea.value = next;
    this.syncFormValue();
    this.syncHostFlags();
    if (this.resolveEffectiveBoxConfig().autoGrow) this.syncAutoGrow();

    this.emit<WarTextAreaResetDetail>('text-area-reset', {
      value: next,
      previousValue: previous,
    });

    if (changed) {
      this.emit<WarTextAreaChangeDetail>('text-area-change', {
        value: next,
        previousValue: previous,
        programmatic: true,
        source: 'reset',
      });
    }

    this.live.announce(this.t('textAreaReset'));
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
      this.emit<WarTextAreaInputDetail>(
        'text-area-input',
        {
          value: valid,
          previousValue: previous,
          programmatic: true,
          source: 'programmatic',
        },
        { cancelable: true },
      );
      return;
    }

    this.transientNotice = '';
    this.pendingTypographyRevert = undefined;
    this.activePlaceholders = [];
    this.activePlaceholderIndex = -1;
    this.pendingInternalValue = valid;
    this.value = valid;
    this.committedValue = valid;
    this.applyProgrammaticHistoryRule(valid);
    this.mentionTokens = reconcileMentionTokens(this.mentionTokens, valid);
    if (this.findOpen && this.findQuery) {
      this.refreshFindMatches(false);
    }

    const textarea = this.textareaElement;
    if (textarea) textarea.value = valid;
    this.syncFormValue();
    this.syncHostFlags();
    if (this.resolveEffectiveBoxConfig().autoGrow) this.syncAutoGrow();
    if (this.asyncValidator) this.scheduleAsyncValidation(valid);

    this.emit<WarTextAreaInputDetail>(
      'text-area-input',
      {
        value: valid,
        previousValue: previous,
        programmatic: true,
        source: 'programmatic',
      },
      { cancelable: true },
    );

    if (valid !== previous) {
      this.emit<WarTextAreaChangeDetail>('text-area-change', {
        value: valid,
        previousValue: previous,
        programmatic: true,
        source: 'programmatic',
      });
    }
  }

  /** Focuses the inner textarea safely; announces programmatic focus. */
  override focus(options?: FocusOptions): void {
    if (!this.isConnected || this.disabled) return;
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
    this.live.announce(this.t('textAreaReplacedCount', { count: 1 }));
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
    this.live.announce(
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
        this.live.announce(message);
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
    this.commitEditedValue('', 0, 0, 'clear', { groupKind: 'discrete' });
    this.emit<WarTextAreaClearDetail>('text-area-clear', { previousValue });
    this.live.announce(this.t('textAreaCleared'));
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

    this.live.announce(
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

  /** Appends chat attachments and emits `war-text-area-attachments-change`. */
  addAttachments(
    files:
      | FileList
      | readonly {
          id?: string;
          name: string;
          size: number;
          type?: string;
          file?: File;
        }[],
  ): void {
    const list = Array.from(files as Iterable<File | WarTextAreaAttachment>);
    if (list.length === 0) return;
    const added: WarTextAreaAttachment[] = list.map((item, idx) => {
      if (typeof File !== 'undefined' && item instanceof File) {
        return {
          id: `att-${Date.now()}-${idx}-${item.name}`,
          name: item.name,
          size: item.size,
          type: item.type,
          file: item,
        };
      }
      const obj = item as {
        id?: string;
        name: string;
        size: number;
        type?: string;
        file?: File;
      };
      return {
        id: obj.id ?? `att-${Date.now()}-${idx}-${obj.name}`,
        name: obj.name,
        size: obj.size,
        type: obj.type,
        file: obj.file,
      };
    });
    this.attachments = [...this.attachments, ...added];
    this.emit<WarTextAreaAttachmentsChangeDetail>(
      'text-area-attachments-change',
      { attachments: [...this.attachments] },
    );
  }

  /** Removes a pending chat attachment by ID. */
  removeAttachment(id: string): void {
    const next = this.attachments.filter((item) => item.id !== id);
    if (next.length === this.attachments.length) return;
    this.attachments = next;
    this.emit<WarTextAreaAttachmentsChangeDetail>(
      'text-area-attachments-change',
      { attachments: [...this.attachments] },
    );
  }

  /** Clears all pending chat attachments. */
  clearAttachments(): void {
    if (this.attachments.length === 0) return;
    this.attachments = [];
    this.emit<WarTextAreaAttachmentsChangeDetail>(
      'text-area-attachments-change',
      { attachments: [] },
    );
  }

  /** Emits a chat send event and clears the draft when `clearOnSend` is enabled. */
  send(
    trigger: 'enter' | 'shortcut' | 'button' | 'method' = 'method',
  ): boolean {
    if (this.disabled || this.readOnly) return false;
    const trimmed = this.value.trim();
    if (!trimmed && this.attachments.length === 0) return false;

    const currentAttachments = [...this.attachments];
    const allowed = this.emit<WarTextAreaSendDetail>(
      'text-area-send',
      {
        value: this.value,
        attachments: currentAttachments,
        trigger,
      },
      { cancelable: true },
    );

    if (!allowed) return false;
    this.live.announce(this.t('textAreaChatSent'));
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
    textarea.focus(options);
    if (announce) {
      this.live.announce(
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

  private syncFormValue(): void {
    if (!this.internals) return;
    this.internals.setFormValue(this.disabled ? null : this.value);
  }

  private syncHostFlags(): void {
    this.toggleAttribute('data-dirty', this.dirty);
    this.toggleAttribute('data-pristine', this.pristine);
    this.toggleAttribute('data-touched', this.touched);
    const states = this.internals?.states;
    if (!states) return;
    try {
      if (this.dirty) states.add('dirty');
      else states.delete('dirty');
      if (this.pristine) states.add('pristine');
      else states.delete('pristine');
      if (this.touched) states.add('touched');
      else states.delete('touched');
    } catch {
      // Some environments do not support CustomStateSet mutations.
    }
  }

  private syncFormValidity(snapshot: ValidationSnapshot): void {
    if (!this.internals) return;
    if (this.disabled) {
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

    const softLim = normalizeNonNegativeLimit(this.softLimit);
    const hardLim =
      normalizeNonNegativeLimit(this.hardLimit) ??
      normalizeNonNegativeLimit(this.maxLength);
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
      this.pattern !== 'chat' &&
      this.value.length > 0 &&
      !testPatternAttribute(this.value, this.pattern)
    ) {
      patternMismatch = true;
      ruleErrors.push(
        this.patternMessage.trim() || this.t('textAreaPatternMismatch'),
      );
    }

    if (Array.isArray(this.validators) && this.validators.length > 0) {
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
        this.live.announce(
          this.t('textAreaSoftLimitExceeded', {
            over: snapshot.charCount - this.softLimit,
            count: snapshot.charCount,
            max: this.softLimit,
          }),
        );
      } else if (nextLimitState === 'at') {
        this.live.announce(
          this.t('textAreaLimitReached', { max: snapshot.activeLimit }),
        );
      } else if (
        nextLimitState === 'near' &&
        snapshot.remainingToLimit !== undefined
      ) {
        this.live.announce(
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
      this.live.announce(currentError);
    } else if (!currentError) {
      this.lastAnnouncedError = '';
    }

    const currentWarning = snapshot.warnings[0] ?? '';
    if (currentWarning && currentWarning !== this.lastAnnouncedWarning) {
      this.lastAnnouncedWarning = currentWarning;
      if (!currentError) this.live.announce(currentWarning);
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
      this.live.announce(this.t('textAreaValidating'));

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
    const maxScroll = textarea.scrollHeight - textarea.clientHeight;
    const canTop = textarea.scrollTop > 1;
    const canBottom = maxScroll > 1 && textarea.scrollTop < maxScroll - 1;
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
    if (wrapMode === 'off' || textarea.clientWidth <= 0) {
      for (const row of rows) row.style.blockSize = '';
      return;
    }

    const view = this.ownerDocument.defaultView;
    const computed = view ? view.getComputedStyle(textarea) : undefined;
    const padLeft = computed ? Number.parseFloat(computed.paddingLeft) || 0 : 0;
    const padRight = computed ? Number.parseFloat(computed.paddingRight) || 0 : 0;
    const innerWidth = textarea.clientWidth - padLeft - padRight;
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

    const lines = this.value ? this.value.split(/\r\n|\r|\n/) : [''];
    mirror.textContent = '';
    const probes: HTMLElement[] = [];
    for (const line of lines) {
      const div = this.ownerDocument.createElement('div');
      div.textContent = line || '\u200b';
      mirror.append(div);
      probes.push(div);
    }

    for (let i = 0; i < rows.length; i += 1) {
      const h = probes[i]?.getBoundingClientRect().height ?? 0;
      rows[i]!.style.blockSize = h > 0 ? `${h}px` : '';
    }
  }

  private getSyntaxHighlightData(): {
    active: boolean;
    spans: ReturnType<typeof collectSyntaxHighlightSpans>['spans'];
  } {
    if (
      this.syntaxCache &&
      this.syntaxCache.text === this.value &&
      this.syntaxCache.highlight === this.highlight
    ) {
      return {
        active: this.syntaxCache.active,
        spans: this.syntaxCache.spans,
      };
    }
    const result = collectSyntaxHighlightSpans(this.value, this.highlight);
    this.syntaxCache = {
      text: this.value,
      highlight: this.highlight,
      active: result.active,
      spans: result.spans,
    };
    return result;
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

    textarea.style.height = 'auto';
    const contentHeight = Math.max(textarea.scrollHeight, minHeightPx);
    const nextHeight =
      maxHeightPx !== undefined
        ? Math.min(contentHeight, maxHeightPx)
        : contentHeight;

    textarea.style.height = `${nextHeight}px`;
    textarea.style.overflowY =
      maxHeightPx !== undefined && contentHeight > maxHeightPx
        ? 'auto'
        : 'hidden';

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
        timestamp: Date.now(),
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
    const now = Date.now();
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
          timestamp: Date.now(),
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
            timestamp: Date.now(),
            groupKind: 'discrete',
          },
        ];
        this.historyIndex = 0;
      } else {
        this.historyEntries[this.historyIndex] = {
          value: nextValue,
          selectionStart: nextValue.length,
          selectionEnd: nextValue.length,
          timestamp: Date.now(),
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
    this.live.announce(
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
        normalizeNonNegativeLimit(this.maxLength);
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
        this.live.announce(
          this.t('textAreaLimitReached', { max: effectiveHardLimit }),
        );
      }
    }

    caretStart = clampSelectionIndex(caretStart, proposed.length);
    caretEnd = clampSelectionIndex(caretEnd, proposed.length);

    if (this.controlled) {
      this.emit<WarTextAreaInputDetail>(
        'text-area-input',
        {
          value: proposed,
          previousValue: previous,
          programmatic: source === 'programmatic',
          source,
        },
        { cancelable: true },
      );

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

    this.transientNotice = notice;
    this.pendingInternalValue = proposed;
    this.value = proposed;
    this.selectionStart = caretStart;
    this.selectionEnd = caretEnd;
    this.recordHistoryStep(
      proposed,
      caretStart,
      caretEnd,
      options.groupKind ?? 'discrete',
    );
    this.mentionTokens = reconcileMentionTokens(this.mentionTokens, proposed);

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

    this.emit<WarTextAreaInputDetail>(
      'text-area-input',
      {
        value: proposed,
        previousValue: previous,
        programmatic: source === 'programmatic',
        source,
      },
      { cancelable: true },
    );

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
      this.live.announce(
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
    this.live.announce(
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
    this.live.announce(this.t('textAreaEmojiInserted', { name }));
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
    this.live.announce(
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
      this.live.announce(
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
    if (this.isComposing || event.isComposing || event.keyCode === 229) return;
    const textarea = event.target as HTMLTextAreaElement;
    const mod = event.ctrlKey || event.metaKey;

    // 1. Undo / Redo keyboard shortcuts
    if (mod && !event.altKey && event.key.toLowerCase() === 'z') {
      event.preventDefault();
      if (event.shiftKey) this.redo();
      else this.undo();
      return;
    }
    if (event.ctrlKey && !event.metaKey && !event.altKey && event.key.toLowerCase() === 'y') {
      event.preventDefault();
      this.redo();
      return;
    }

    // 2. Find shortcut when findEnabled
    if (this.findEnabled && mod && !event.altKey && event.key.toLowerCase() === 'f') {
      event.preventDefault();
      this.openFind(true);
      return;
    }
    if (this.findEnabled && mod && !event.altKey && event.key.toLowerCase() === 'h') {
      event.preventDefault();
      this.openFind(true);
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

    // 5b. Chat / sendOnEnter submission
    const box = this.resolveEffectiveBoxConfig();
    if (matchesSendKey(event, box.sendMode)) {
      event.preventDefault();
      this.send(box.sendMode === 'enter' ? 'enter' : 'shortcut');
      return;
    }

    // 6. Tab behavior (`focus` vs `indent`) with Escape to leave
    if (normalizeTabBehavior(this.tabBehavior) === 'indent') {
      if (event.key === 'Escape' && !this.tabEscaped) {
        event.preventDefault();
        this.tabEscaped = true;
        this.live.announce(this.t('textAreaTabEscapedHint'));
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
      }
    }
  };

  private handlePaste = (event: ClipboardEvent): void => {
    if (this.disabled || this.readOnly) {
      event.preventDefault();
      return;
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
      this.live.announce(notice);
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
      (this.dropText || Boolean(this.acceptFiles.trim()))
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
      void this.processDroppedFile(dt.files[0]!);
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
      this.live.announce(msg);
      return;
    }
    const maxBytes =
      normalizeNonNegativeLimit(this.maxDropFileSize) ?? DEFAULT_DROP_MAX_BYTES;
    if (file.size > maxBytes) {
      const msg = this.t('textAreaDropTooLarge', {
        max: formatByteSize(maxBytes),
      });
      this.transientNotice = msg;
      this.live.announce(msg);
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
      this.live.announce(msg);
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
    this.live.announce(this.t('textAreaDropInserted'));
  }

  private handleChange = (): void => {
    const previous = this.committedValue;
    if (this.value === previous) return;
    this.committedValue = this.value;
    this.emit<WarTextAreaChangeDetail>('text-area-change', {
      value: this.value,
      previousValue: previous,
      programmatic: false,
      source: 'user',
    });
  };

  private handleFocus = (): void => {
    this.focused = true;
    if (this.selectOnFocus && this.value.length > 0) {
      this.select();
    }
    this.emit<WarTextAreaFocusDetail>('text-area-focus', {
      value: this.value,
    });
  };

  private handleBlur = (): void => {
    this.focused = false;
    this.touched = true;
    this.tabEscaped = false;
    this.pendingTypographyRevert = undefined;
    this.mentionOpen = false;
    this.syncHostFlags();
    this.emit<WarTextAreaFocusDetail>('text-area-blur', {
      value: this.value,
    });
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
    if (this.disabled || normalizeResize(this.resize) === 'none') return;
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
    const rtlFactor = this.direction === 'rtl' ? -1 : 1;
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

    if (event.key === 'Home') {
      event.preventDefault();
      this.manualWidth = undefined;
      this.manualHeight = undefined;
      this.emit<WarTextAreaResizeDetail>('text-area-resize', {
        width: 0,
        height: 0,
      });
      return;
    }

    const textarea = this.textareaElement;
    const rect = textarea?.getBoundingClientRect();
    const currentWidth = this.manualWidth ?? (rect?.width || 240);
    const currentHeight = this.manualHeight ?? (rect?.height || 80);
    const rtlFactor = this.direction === 'rtl' ? -1 : 1;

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

  private renderCounter(snapshot: ValidationSnapshot) {
    const hasCounter = this.showCount || this.showWords || this.showLines;
    if (!hasCounter) return nothing;

    const parts: string[] = [];
    const minLen = normalizeNonNegativeLimit(this.minLength);

    if (this.showCount) {
      if (snapshot.activeLimit !== undefined) {
        parts.push(
          this.t('textAreaCountLimit', {
            count: snapshot.charCount,
            max: snapshot.activeLimit,
          }),
        );
      } else if (minLen !== undefined && minLen > 0) {
        parts.push(
          this.t('textAreaCountMinimum', {
            count: snapshot.charCount,
            min: minLen,
          }),
        );
      } else {
        parts.push(this.t('textAreaCount', { count: snapshot.charCount }));
      }
    }

    if (this.showWords) {
      parts.push(this.t('textAreaWordsCount', { count: snapshot.wordCount }));
      const reading = estimateReadingTime(snapshot.wordCount);
      if (reading.bucket === 'zero') {
        parts.push(this.t('textAreaReadingTimeZero'));
      } else if (reading.bucket === 'under-one') {
        parts.push(this.t('textAreaReadingTimeUnderMinute'));
      } else {
        parts.push(
          this.t('textAreaReadingTimeMinutes', { minutes: reading.minutes }),
        );
      }
    }

    if (this.showLines) {
      parts.push(this.t('textAreaLinesCount', { count: snapshot.lineCount }));
    }

    const counterTone =
      snapshot.overSoftLimit || snapshot.atHardLimit
        ? 'danger'
        : snapshot.nearLimit
          ? 'warning'
          : '';
    const ruleNote = this.showCount ? this.countRuleLabel() : '';
    const accessibleSummary = [parts.join(' · '), ruleNote]
      .filter(Boolean)
      .join('. ');

    return html`<div
      part="counter"
      id=${this.counterId}
      class=${['counter', counterTone].filter(Boolean).join(' ')}
      title=${ruleNote || nothing}
      aria-label=${accessibleSummary}
    >
      ${parts.join(' · ')}
    </div>`;
  }

  private slotHasLightChild(name: string): boolean {
    for (const child of Array.from(this.children)) {
      if (child.getAttribute('slot') === name) return true;
    }
    return false;
  }

  private handleSlotChange = (
    slotName: 'prefix' | 'suffix' | 'actions' | 'header' | 'footer',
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
    else this.hasFooterSlot = hasContent;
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

  private renderToolbar(position: 'header' | 'footer') {
    const canDictate =
      this.dictation && Boolean(this.getSpeechRecognitionCtor());
    const canSpeak =
      this.readAloud &&
      Boolean(this.getSpeechSynthesis() && this.getSpeechSynthesisUtteranceCtor());
    const isChat = this.pattern === 'chat';
    const hasFileButton = !isChat && Boolean(this.acceptFiles.trim());
    const hasSnippets = Array.isArray(this.snippets) && this.snippets.length > 0;
    const hasBuiltinTools =
      this.historyControls ||
      this.emojiPicker ||
      hasSnippets ||
      this.findEnabled ||
      hasFileButton ||
      canDictate ||
      canSpeak;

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
                    this.emojiPickerOpen = !this.emojiPickerOpen;
                    this.snippetsMenuOpen = false;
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
                    this.snippetsMenuOpen = !this.snippetsMenuOpen;
                    this.emojiPickerOpen = false;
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
          `
        : nothing}
      ${this.renderDataToolbarItems(dataItems, position)}
      ${slotEl}
    </div>`;
  }

  private renderGutter() {
    if (!this.lineNumbers) return nothing;
    const lines: WarTextAreaGutterLine[] = computeGutterLines(
      this.value,
      this.gutterMarkers,
    );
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
          <span>${line.lineNumber}</span>
        </div>`,
      )}
    </div>`;
  }

  private renderCornerActions(isChat: boolean) {
    const showClear =
      this.clearable &&
      this.value.length > 0 &&
      !this.disabled &&
      !this.readOnly;
    const showCopy =
      this.copyButton && this.value.length > 0 && !this.disabled;
    const showFullscreenEnter = this.fullscreen && !this.fullscreenOpen;
    const showFullscreenClose = this.fullscreenOpen;
    const showAttach = isChat && !this.disabled && !this.readOnly;
    const showSend = isChat;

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
      !hasActionsContent
    ) {
      return html`<div hidden>${actionsSlotEl}</div>`;
    }

    const canSend =
      !this.disabled &&
      !this.readOnly &&
      (this.value.trim().length > 0 || this.attachments.length > 0);

    return html`<div
      part="actions"
      class=${`corner-actions ${isChat ? 'is-chat' : ''}`}
    >
      ${actionsSlotEl}
      ${showClear
        ? html`<button
            type="button"
            part="clear-button"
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
      ${this.attachments.map(
        (att) => html`<span
          part="attachment-chip"
          class="attachment-chip"
          role="listitem"
        >
          <span>${att.name}</span>
          <span class="option-meta">(${formatByteSize(att.size)})</span>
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
        </span>`,
      )}
    </div>`;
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

  override render() {
    const box = this.resolveEffectiveBoxConfig();
    const visibleRows = resolveVisibleRows(box.rows, this.minRows);
    const cols = normalizeCols(this.cols);
    const resizeMode = normalizeResize(this.resize);
    const wrapMode = normalizeWrap(this.wrap);
    const sizeMode = normalizeSize(this.size);
    const densityMode = normalizeDensity(this.density);
    const variantMode = normalizeVariant(this.variant);
    const scrollbarMode = normalizeScrollbar(this.scrollbar);
    const placement = resolveLabelPlacement(
      this.labelPlacement,
      this.floatingLabel,
    );
    const isFloated =
      placement === 'floating' &&
      (this.focused || this.value.length > 0 || this.placeholder.length > 0);
    const activeReason = this.disabled
      ? this.disabledReason
      : this.readOnly
        ? this.readOnlyReason
        : '';

    const isCodeDefaults =
      this.codeMode ||
      this.fontFamily === 'mono' ||
      this.fontFamily === 'monospace';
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

    const tabIndentActive = normalizeTabBehavior(this.tabBehavior) === 'indent';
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
    const hasCounter = this.showCount || this.showWords || this.showLines;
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

    const fontFamilyCss = resolveFontFamily(this.fontFamily);
    const fontSizeCss = resolveFontSize(this.fontSize || sizeMode);
    const lineHeightCss = resolveLineHeight(this.lineHeight);
    const numericLineHeight = Number.parseFloat(this.lineHeight);
    const lineHeightFactor =
      Number.isFinite(numericLineHeight) && numericLineHeight > 0
        ? numericLineHeight
        : this.lineHeight === 'tight'
          ? 1.25
          : this.lineHeight === 'relaxed'
            ? 1.75
            : 1.5;

    const sharedTypographyVars = [
      `--_min-rows:${visibleRows}`,
      `--_font-family:${fontFamilyCss}`,
      `--_font-size:${fontSizeCss}`,
      `--_line-height:${lineHeightCss}`,
      `--_line-height-factor:${lineHeightFactor}`,
    ];

    const textareaStyles = [
      ...sharedTypographyVars,
      `resize:${resizeMode}`,
      this.minHeight ? `min-block-size:${this.minHeight}` : '',
      this.maxHeight ? `max-block-size:${this.maxHeight}` : '',
      this.minWidth ? `min-inline-size:${this.minWidth}` : '',
      this.maxWidth ? `max-inline-size:${this.maxWidth}` : '',
      this.manualHeight !== undefined ? `block-size:${this.manualHeight}px` : '',
      this.manualWidth !== undefined ? `inline-size:${this.manualWidth}px` : '',
    ]
      .filter(Boolean)
      .join(';');

    const backdropStyles = sharedTypographyVars.join(';');

    const containerStyles =
      this.manualWidth !== undefined
        ? `inline-size:${this.manualWidth}px`
        : '';

    const labelTemplate = this.label
      ? html`<label part="label" class="label" for=${this.textareaId}
          >${this.label}</label
        >`
      : nothing;

    const needsAriaLabel = !this.label && !this.ariaLabelledby;
    const computedAriaLabel = needsAriaLabel
      ? this.ariaLabel || this.t('textAreaField')
      : nothing;

    const describedByIds = [
      activeReason ? this.reasonId : '',
      hasVisibleError ? this.errorId : '',
      hasWarning ? this.warningId : '',
      successText ? this.successId : '',
      hintText ? this.hintId : '',
      tabHintText ? this.tabHintId : '',
      chatHintText ? this.chatHintId : '',
      this.validating ? this.busyId : '',
      hasCounter ? this.counterId : '',
    ]
      .filter(Boolean)
      .join(' ');

    const highlightSegments =
      validation.highlights.length > 0
        ? buildHighlightSegments(this.value, validation.highlights)
        : [];
    const syntaxData = this.getSyntaxHighlightData();
    const showSyntaxOverlay =
      syntaxData.active && highlightSegments.length === 0 && this.value.length > 0;
    const syntaxSegments: WarTextAreaSyntaxSegment[] = showSyntaxOverlay
      ? buildSyntaxHighlightSegments(this.value, syntaxData.spans)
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
        class=${[
          'base',
          `size-${sizeMode}`,
          `density-${densityMode}`,
          cols !== undefined ? 'fixed-width' : '',
          this.fullscreenOpen ? 'is-fullscreen' : '',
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
        ${placement === 'above' ? labelTemplate : nothing}
        <div
          part="container"
          class=${[
            'container',
            `variant-${variantMode}`,
            `placement-${placement}`,
            isFloated ? 'floated' : '',
            this.focused ? 'focused' : '',
            this.disabled ? 'disabled' : '',
            this.readOnly ? 'readonly' : '',
            this.dragActive ? 'drag-over' : '',
            containerStateClass,
          ]
            .filter(Boolean)
            .join(' ')}
          style=${containerStyles}
          @dragenter=${this.handleDragEnter}
          @dragover=${this.handleDragOver}
          @dragleave=${this.handleDragLeave}
          @drop=${this.handleDrop}
        >
          ${placement === 'inside' ? labelTemplate : nothing}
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
          <div part="field-row" class="field-row">
            <div
              class="adornment adornment-prefix"
              ?hidden=${!(this.hasPrefixSlot || this.slotHasLightChild('prefix'))}
            >
              <slot
                name="prefix"
                @slotchange=${(e: Event) => this.handleSlotChange('prefix', e)}
              ></slot>
            </div>
            ${this.renderGutter()}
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
                    style=${backdropStyles}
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
                      style=${backdropStyles}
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
                  : nothing}
              <textarea
                part="textarea"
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
                style=${textareaStyles}
                name=${this.name || nothing}
                rows=${visibleRows}
                cols=${cols ?? nothing}
                wrap=${wrapMode}
                enterkeyhint=${enterKeyHint}
                placeholder=${this.placeholder || nothing}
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
                ?disabled=${this.disabled}
                ?readonly=${this.readOnly}
                ?required=${this.required}
                aria-label=${computedAriaLabel}
                aria-labelledby=${this.ariaLabelledby || nothing}
                aria-describedby=${describedByIds || nothing}
                aria-invalid=${hasVisibleError ? 'true' : nothing}
                aria-busy=${this.validating ? 'true' : nothing}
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
              class="adornment adornment-suffix"
              ?hidden=${!(this.hasSuffixSlot || this.slotHasLightChild('suffix'))}
            >
              <slot
                name="suffix"
                @slotchange=${(e: Event) => this.handleSlotChange('suffix', e)}
              ></slot>
            </div>
            ${this.renderCornerActions(box.isChat)}
          </div>
          ${this.renderAttachments()}
          ${this.renderToolbar('footer')}
          ${this.renderMentionList()}
          ${this.renderEmojiPicker()}
          ${this.renderSnippetsMenu()}
          ${resizeMode !== 'none' && !this.disabled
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
                <span class="resize-grip" aria-hidden="true"></span>
              </button>`
            : nothing}
        </div>
        ${hasFooterMessages || hasCounter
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
                          <span>${this.t('textAreaValidating')}</span>
                        </p>`
                      : nothing}
                    ${hasVisibleError
                      ? html`<p
                          part="error"
                          id=${this.errorId}
                          class="message message-error"
                        >
                          ${this.renderStatusIcon('error')}
                          <span>${validation.visibleErrors[0]}</span>
                        </p>`
                      : nothing}
                    ${hasWarning
                      ? html`<p
                          part="warning"
                          id=${this.warningId}
                          class="message message-warning"
                        >
                          ${this.renderStatusIcon('warning')}
                          <span>${validation.warnings[0]}</span>
                        </p>`
                      : nothing}
                    ${successText
                      ? html`<p
                          part="success"
                          id=${this.successId}
                          class="message message-success"
                        >
                          ${this.renderStatusIcon('success')}
                          <span>${successText}</span>
                        </p>`
                      : nothing}
                    ${hintText
                      ? html`<p
                          part="hint"
                          id=${this.hintId}
                          class="message message-hint"
                        >
                          ${hintText}
                        </p>`
                      : nothing}
                    ${tabHintText
                      ? html`<p
                          part="tab-hint"
                          id=${this.tabHintId}
                          class="message message-hint"
                        >
                          ${tabHintText}
                        </p>`
                      : nothing}
                    ${chatHintText
                      ? html`<p
                          part="chat-hint"
                          id=${this.chatHintId}
                          class="message message-hint"
                        >
                          ${chatHintText}
                        </p>`
                      : nothing}
                  </div>`
                : nothing}
              ${this.renderCounter(validation)}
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
  registry?: CustomElementRegistry;
}): string {
  return defineWarElement('text-area', WarTextArea, options);
}

registerWarTextArea();

declare global {
  interface HTMLElementTagNameMap {
    'war-text-area': WarTextArea;
  }
}
