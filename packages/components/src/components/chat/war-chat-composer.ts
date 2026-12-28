import { html, noChange } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { chatIcons } from './chat-icons.js';
import { chatMessages, type WarChatMessages } from './chat-messages.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import '../icon-button/war-icon-button.js';
import {
  emitInputEvent,
  renderResizeHandle,
  applyInputHeight,
  createWidthWatcher,
  getEditDetail,
  isSubmitKey,
  renderDisabledReason,
  emitChange,
} from './composer-input.js';
import { composerStyles } from './composer-styles.js';
import { loadDraft, setDraft } from './composer-draft.js';
import { composerInputStyles } from './composer-input-styles.js';
import {
  resolveChatMotion,
  type WarChatMotion,
} from './war-chat-typing-indicator.js';

export type WarChatSubmitKey = 'enter' | 'mod+enter';

export interface WarChatSendDetail {
  text: string;
  attachments: unknown[];
}

export { composerStyles };

/**
 * Message composer (CHAT-A05-F01..F03). A native textarea that grows with the text; works alone or beside `war-chat`.
 * @tag war-chat-composer
 * @attr value - The draft text.
 * @attr placeholder - Hint shown when empty.
 * @attr min-rows - Initial rows (default 1).
 * @attr max-rows - Rows after which the input scrolls (default 8).
 * @attr submit-key - `enter` (Shift+Enter inserts a line) or `mod+enter` (Enter inserts a line).
 * @attr busy - Generation is running: the send button becomes stop.
 * @attr disabled - Blocks typing and sending.
 * @attr label - Accessible name of the input (default: localized "Message").
 * @attr locale - Locale of the built-in strings.
 * @attr motion - `auto | full | reduced | none` for the send/stop morph.
 * @slot start - Content before the input (for example an attach button).
 * @slot end - Content after the input, before send.
 * @slot toolbar - Extra controls beside the input.
 * @slot above - Content above the input (for example chips).
 * @slot send - Replaces the send/stop button; keyboard submission keeps working.
 * @fires war-chat-send - Cancelable, detail `{ text, attachments }`. The draft clears unless cancelled.
 * @fires war-chat-stop - Cancelable, from the stop button while `busy`.
 * @fires war-chat-draft-change - Detail `{ text }`.
 * @csspart composer
 * @csspart action
 */
export class WarChatComposer extends WarElement {
  static override styles = [
    WarElement.styles,
    composerStyles,
    composerInputStyles,
  ];
  static override properties = {
    value: { type: String, reflect: true },
    placeholder: { type: String },
    minRows: { type: Number, attribute: 'min-rows' },
    maxRows: { type: Number, attribute: 'max-rows' },
    submitKey: { attribute: 'submit-key', reflect: true },
    busy: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    label: { type: String },
    locale: { type: String },
    strings: { attribute: false },
    motion: { reflect: true },
    attachments: { attribute: false },
    readonly: { type: Boolean, reflect: true },
    disabledReason: { type: String, attribute: 'disabled-reason' },
    draftKey: { type: String, attribute: 'draft-key' },
  };
  declare readonly: boolean;
  declare disabledReason: string;
  declare draftKey: string;
  declare value: string;
  declare placeholder: string;
  declare minRows: number;
  declare maxRows: number;
  declare submitKey: WarChatSubmitKey;
  declare busy: boolean;
  declare disabled: boolean;
  declare label: string;
  declare locale: string;
  declare strings: Partial<WarChatMessages>;
  declare motion: WarChatMotion;
  declare attachments: unknown[];

  constructor() {
    super();
    this.value = '';
    this.placeholder = '';
    this.minRows = 1;
    this.maxRows = 8;
    this.submitKey = 'enter';
    this.busy = false;
    this.disabled = false;
    this.label = '';
    this.locale = '';
    this.strings = {};
    this.motion = 'auto';
    this.attachments = [];
    this.readonly = false;
    this.disabledReason = '';
    this.draftKey = '';
  }

  /** Inserts text at the caret (replacing the selection), or appends when the input is not focused. */
  insertText(text: string): void {
    const native = this.#getInput();
    const start = native?.selectionStart ?? this.value.length;
    const end = native?.selectionEnd ?? this.value.length;
    this.#setValue(this.value.slice(0, start) + text + this.value.slice(end));
    void this.updateComplete.then(() => {
      this.focus();
      this.#getInput()?.setSelectionRange(
        start + text.length,
        start + text.length,
      );
    });
  }

  #getInput(): HTMLTextAreaElement | null {
    return this.shadowRoot?.querySelector('textarea') ?? null;
  }

  #watcher?: ResizeObserver;

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#watcher?.disconnect();
    this.#watcher = undefined;
    this.#handleCompositionEnd();
  }

  protected override updated(): void {
    const area = this.#getInput();
    if (!area) return;
    applyInputHeight(area, this.maxRows);
    this.#watcher ??= createWidthWatcher(area, () => this.maxRows);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // A moved element renders nothing new, so observe again here.
    if (this.hasUpdated) this.requestUpdate();
    if (this.draftKey && !this.value) this.value = loadDraft(this.draftKey);
  }

  /** Moves focus into the input. */
  override focus(): void {
    this.#getInput()?.focus();
  }

  get canSend(): boolean {
    return (
      !this.disabled &&
      !this.readonly &&
      (this.value.trim().length > 0 || this.attachments.length > 0)
    );
  }

  /** Sends the draft when allowed; returns whether a send went through. */
  submit(): boolean {
    if (!this.canSend) return false;
    const ok = this.emit<WarChatSendDetail>(
      'chat-send',
      { text: this.value, attachments: [...this.attachments] },
      { cancelable: true },
    );
    if (!ok) return false;
    this.#setValue('');
    this.attachments = [];
    void this.updateComplete.then(() => this.focus());
    return true;
  }

  #setValue(text: string) {
    if (text === this.value) return;
    this.value = text;
    if (this.draftKey) setDraft(this.draftKey, text);
    this.emit('chat-draft-change', { text });
  }

  /** The text an IME composition started from; unset outside one. */
  #composingFrom?: string;

  #handleCompositionStart = (event: Event) => {
    this.#composingFrom = (event.currentTarget as HTMLTextAreaElement).value;
  };

  /** An IME text is taken once, when it is done; with none, `value` shows again. */
  #handleCompositionEnd = () => {
    const from = this.#composingFrom;
    const area = this.#getInput();
    if (from === undefined || !area) return;
    this.#composingFrom = undefined;
    if (area.value === from) this.requestUpdate();
    else this.#handleInput();
  };

  #handleInput = () => {
    const area = this.#getInput()!;
    applyInputHeight(area, this.maxRows);
    // Some browsers repeat `input` after the composition ends.
    if (this.#composingFrom !== undefined || area.value === this.value) return;
    const detail = getEditDetail(this, area, this.value);
    if (!detail) return;
    this.#setValue(area.value);
    applyInputHeight(area, this.maxRows);
    emitChange(this, detail);
  };

  /** Leaving the input ends a composition that reported no end. */
  #handleBlur = () => {
    this.#handleCompositionEnd();
    emitInputEvent(this, 'blur', { value: this.value });
  };

  #handleKeydown = (event: KeyboardEvent) => {
    if (!isSubmitKey(event, this.submitKey)) return;
    event.preventDefault();
    if (!event.repeat) this.submit();
  };

  #action = () => {
    if (this.busy) this.emit('chat-stop', {}, { cancelable: true });
    else this.submit();
  };

  protected override willUpdate(): void {
    this.setAttribute('data-motion', resolveChatMotion(this.motion));
  }

  protected override render() {
    const stop = this.busy;
    const t = chatMessages(
      this.locale || this.ownerDocument.documentElement.lang || 'en',
      this.strings,
    );
    return html`<slot name="above"></slot>
      ${renderDisabledReason(this.disabled ? this.disabledReason : '')}
      <div part="composer">
        <slot name="start"></slot>
        <div class="field">
          <label for="input">${this.label || t.composerLabel}</label>
          <div class="box">
            <textarea
              id="input"
              .value=${this.#composingFrom === undefined ? this.value : noChange}
              placeholder=${this.placeholder}
              rows=${this.minRows}
              ?disabled=${this.disabled || this.readonly}
              @input=${this.#handleInput}
              @compositionstart=${this.#handleCompositionStart}
              @compositionend=${this.#handleCompositionEnd}
              @focus=${() => emitInputEvent(this, 'focus', { value: this.value })}
              @blur=${this.#handleBlur}
              @keydown=${this.#handleKeydown}
            ></textarea>
            ${renderResizeHandle(
              t.composerResize,
              this.maxRows,
              this.disabled || this.readonly,
            )}
          </div>
        </div>
        <slot name="toolbar"></slot><slot name="end"></slot>
        <span part="action" @click=${this.#action}
          ><slot name="send"
            >${keyed(
              stop,
              html`<war-icon-button
                .icon=${stop ? chatIcons.stop : chatIcons.send}
                .label=${stop ? t.stop : t.send}
                ?disabled=${stop ? false : !this.canSend}
              ></war-icon-button>`,
            )}</slot
          ></span
        >
      </div>`;
  }
}

defineWarElement('chat-composer', WarChatComposer);

declare global {
  interface HTMLElementTagNameMap {
    'war-chat-composer': WarChatComposer;
  }
}
