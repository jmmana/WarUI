import { getResolvedTagPrefix, applyExternalUpdate, handleFlushExternalUpdate } from './text-area-host-utilities.js';
import { getTextAreaHost } from './text-area-host.js';
import { getLocale } from './text-area-i18n-messages.js';
import { getResolvedDirection, getFormattedDate, formatNumber, formatQuantity, formatDateValue, formatMessageTemplate, handlePluralCategory } from './text-area-i18n-formatting.js';
import { getLocaleWeekStart } from './text-area-i18n-helpers.js';
import type { Message, MessageValues } from '@warlockcode/warui-core';
import { safeString } from './text-area-helpers.js';
import { TextAreaBaseTimers } from './text-area-base-timers.js';

/** External updates, locale and number formatting, and the empty-state accessors of the text area.
 *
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
export abstract class TextAreaBaseLocale extends TextAreaBaseTimers {
  /** Effective tag prefix for this instance (explicit `tagPrefix`, tag name prefix, or `'war'`). */
  get resolvedTagPrefix(): string {
    return getResolvedTagPrefix(getTextAreaHost(this));
  }

  /** Whether an external update is waiting until the user finishes editing. */
  get hasPendingExternalUpdate(): boolean {
    const host = getTextAreaHost(this);
    return host.pendingExternalValue !== undefined;
  }

  /** Pending external value queued while `deferExternalUpdates` is active, if any. */
  get pendingExternalUpdateValue(): string | undefined {
    const host = getTextAreaHost(this);
    return host.pendingExternalValue;
  }

  /** Returns the active portal host element when `container` is used, or `null`. */
  getPortalElement(): HTMLElement | null {
    const host = getTextAreaHost(this);
    return host.portalHost;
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

  /** Active canonical BCP 47 locale resolved from `locale`, ancestor `lang`, or document `lang`. */
  get effectiveLocale(): string {
    return getLocale(getTextAreaHost(this));
  }

  /** Active writing direction (`ltr` or `rtl`) resolved from `dir`, `auto`, ancestor `dir`, or `locale`. @exception default-path */
  get resolvedDirection(): 'ltr' | 'rtl' {
    return getResolvedDirection(getTextAreaHost(this));
  }

  /** Formatted date string derived from `date`, `dateFormat`, `calendar`, `timeZone`, and `locale`. @exception default-path */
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
    const host = getTextAreaHost(this);
    return host.emptyMessage;
  }

  /** @private */
  set emptyContent(value: string) {
    const host = getTextAreaHost(this);
    host.emptyMessage = safeString(value) ?? '';
  }
}
