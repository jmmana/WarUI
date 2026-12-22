import { getTextAreaHost, type WithoutHost } from './text-area-host.js';
import { safeString } from './text-area-helpers.js';
import { getForm } from './text-area-form-integration.js';
import type { WarTextAreaMentionToken, WarTextAreaShortcutDoc, WarTextAreaDictationState, WarTextAreaSpeakingState } from './text-area-editing-helpers.js';
import { handleApiFeature } from './text-area-lazy-features.js';
import { getAccessibleName, getAccessibleDescription, getKeymap, getKeyHelp, isMotionReduced } from './text-area-accessibility.js';
import type { WarTextAreaKeyBinding, WarTextAreaKeyboardAlternative, WarTextAreaLineItem } from './text-area-a11y-helpers.js';
import { getItemState, getLineItems, handleSelectLine, handleAnnounce, getChangeSnapshot } from './text-area-announcements.js';
import { handleShowTooltip, handleHideTooltip } from './text-area-tooltip.js';
import { emit, getNow } from './text-area-host-utilities.js';
import { resolveEffectiveBoxConfig } from './text-area-layout-sizing.js';
import { resolveSendOnEnter } from './text-area-presentation-helpers.js';
import { getMessage } from './text-area-i18n-messages.js';
import { TextAreaBaseTheme } from './text-area-base-theme.js';

/** Form state getters, accessible names, announcements, tooltip and element lookups of the text area. */
export abstract class TextAreaBaseAccessibility extends TextAreaBaseTheme {
  /** Whether the current value differs from `defaultValue`. @exception default-path */
  get dirty(): boolean {
    const host = getTextAreaHost(this);
    return host.value !== (safeString(host.defaultValue) ?? '');
  }

  /** Whether the current value matches `defaultValue`. @exception default-path */
  get pristine(): boolean {
    return !this.dirty;
  }

  /** Form validity state exposed through ElementInternals. */
  get validity(): ValidityState | undefined {
    const host = getTextAreaHost(this);
    return host.internals?.validity;
  }

  /** Current validation message exposed through ElementInternals. */
  get validationMessage(): string {
    const host = getTextAreaHost(this);
    return host.internals?.validationMessage ?? '';
  }

  /** Associated `<form>` element (via ElementInternals, `form` attribute, or ancestor). @exception default-path */
  get form(): HTMLFormElement | null {
    return getForm(getTextAreaHost(this));
  }

  /** Is effectively disabled. @exception default-path */
  private get isEffectivelyDisabled(): boolean {
    const host = getTextAreaHost(this);
    return host.disabled || host.isFieldsetDisabled;
  }

  /** Whether an undo step is currently available. */
  get canUndo(): boolean {
    const host = getTextAreaHost(this);
    return host.historyIndex > 0;
  }

  /** Whether a redo step is currently available. */
  get canRedo(): boolean {
    const host = getTextAreaHost(this);
    return host.historyIndex < host.historyEntries.length - 1;
  }

  /** Returns currently tracked mention/tag tokens still intact in the text. */
  getMentionTokens(): readonly WarTextAreaMentionToken[] {
    const host = getTextAreaHost(this);
    return [...host.mentionTokens];
  }

  /** Returns recently used emoji characters. */
  getRecentEmojis(): readonly string[] {
    const host = getTextAreaHost(this);
    return [...host.recentEmojis];
  }

  /** Returns documented quick formatting and interaction shortcuts. */
  async getShortcutReference(): Promise<readonly WarTextAreaShortcutDoc[]> {
    return (await handleApiFeature(getTextAreaHost(this))).getShortcutReference(this);
  }

  /** Current dictation state (`idle`, `listening`, or `error`). */
  getDictationState(): WarTextAreaDictationState {
    const host = getTextAreaHost(this);
    return host.dictationState;
  }

  /** Current read-aloud state (`idle`, `speaking`, or `error`). */
  getSpeakingState(): WarTextAreaSpeakingState {
    const host = getTextAreaHost(this);
    return host.speakingState;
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

  /** True when animations and transitions are disabled by `motion="reduce"`, test mode, or OS preference. @exception default-path */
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

  /** Returns semantic line items (`name`, `value`, `position`, `setSize`, `level`, `state`). @exception default-path */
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

  /** Emit. @exception default-path */
  protected override emit<T>(name: string, detail: T, options: { cancelable?: boolean } = {}): boolean {
    return emit(getTextAreaHost(this), name, detail, options);
  }

  private get now(): WithoutHost<typeof getNow> {
    return (...args) => getNow(getTextAreaHost(this), ...args);
  }

  /** Textarea element. @exception default-path */
  private get textareaElement(): HTMLTextAreaElement | null {
    return this.shadowRoot?.querySelector('textarea') ?? null;
  }

  /** Backdrop element. @exception default-path */
  private get backdropElement(): HTMLElement | null {
    return this.shadowRoot?.querySelector('[part="backdrop"]') ?? null;
  }

  /** Gutter element. @exception default-path */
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
}
