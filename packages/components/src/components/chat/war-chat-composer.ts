import { css, html, nothing } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { chatIcons } from './chat-icons.js';
import { chatMessages, type WarChatMessages } from './chat-messages.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import '../icon-button/war-icon-button.js';
import '../text-area/war-text-area.js';
import {
  resolveChatMotion,
  type WarChatMotion,
} from './war-chat-typing-indicator.js';

export type WarChatSubmitKey = 'enter' | 'mod+enter';

export interface WarChatSendDetail {
  text: string;
  attachments: unknown[];
}

export const composerStyles = css`
  :host {
    display: block;
  }
  [part='composer'] {
    display: flex;
    align-items: flex-end;
    gap: var(--war-space-sm, 0.5rem);
    padding: var(--war-space-sm, 0.5rem);
    border: var(--war-border-width, 1px) solid
      var(--war-color-border, currentColor);
    border-radius: var(--war-radius-md, 0.5rem);
    background: var(
      --war-chat-composer-background,
      var(--war-color-surface, transparent)
    );
  }
  war-text-area {
    flex: 1 1 auto;
    min-inline-size: 0;
  }
  [part='action'] {
    flex: none;
    display: inline-flex;
  }
  :host([data-motion='full']) [part='action'] > * {
    animation: war-chat-morph 120ms ease-out;
  }
  :host([data-motion='reduced']) [part='action'] > * {
    animation: war-chat-morph-fade 120ms linear;
  }
  @keyframes war-chat-morph {
    from {
      opacity: 0;
      transform: scale(0.8);
    }
  }
  @keyframes war-chat-morph-fade {
    from {
      opacity: 0;
    }
  }
`;

/**
 * Message composer (CHAT-A05-F01..F03). Wraps `war-text-area`; works alone or beside `war-chat`.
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
  static override styles = [WarElement.styles, composerStyles];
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
    const area = this.shadowRoot?.querySelector('war-text-area');
    const native = area?.shadowRoot?.querySelector(
      'textarea',
    ) as HTMLTextAreaElement | null;
    const start = native?.selectionStart ?? this.value.length;
    const end = native?.selectionEnd ?? this.value.length;
    this.#setValue(this.value.slice(0, start) + text + this.value.slice(end));
    void this.updateComplete.then(() => {
      this.focus();
      const n = this.shadowRoot
        ?.querySelector('war-text-area')
        ?.shadowRoot?.querySelector('textarea') as HTMLTextAreaElement | null;
      n?.setSelectionRange?.(start + text.length, start + text.length);
    });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.draftKey && !this.value) {
      try {
        this.value =
          sessionStorage.getItem(`war-chat-draft:${this.draftKey}`) ?? '';
      } catch {
        /* storage blocked */
      }
    }
  }

  /** Moves focus into the input. */
  override focus(): void {
    this.shadowRoot?.querySelector<HTMLElement>('war-text-area')?.focus();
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
    if (this.draftKey) {
      try {
        if (text)
          sessionStorage.setItem(`war-chat-draft:${this.draftKey}`, text);
        else sessionStorage.removeItem(`war-chat-draft:${this.draftKey}`);
      } catch {
        /* storage blocked */
      }
    }
    this.emit('chat-draft-change', { text });
  }

  #input = (event: Event) => {
    const area = event.currentTarget as HTMLElement & { value: string };
    this.#setValue(area.value ?? '');
  };

  #keydown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter') return;
    if (event.isComposing || event.keyCode === 229) return;
    const mod = event.ctrlKey || event.metaKey;
    const wants =
      this.submitKey === 'mod+enter'
        ? mod
        : !event.shiftKey && !event.altKey && !mod;
    if (!wants) return;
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
    const coarse =
      typeof matchMedia === 'function' &&
      matchMedia('(pointer: coarse)').matches;
    return html`<slot name="above"></slot>
      ${
        this.disabled && this.disabledReason
          ? html`<p part="disabled-reason" id="reason" role="note">
              ${this.disabledReason}
            </p>`
          : nothing
      }
      <div part="composer">
        <slot name="start"></slot>
        <war-text-area
          .value=${this.value}
          .placeholder=${this.placeholder}
          .label=${this.label || t.composerLabel}
          font-size=${coarse ? '16px' : nothing}
          .minRows=${this.minRows}
          .maxRows=${this.maxRows}
          .rows=${this.minRows}
          auto-grow
          ?disabled=${this.disabled || this.readonly}
          @war-change=${this.#input}
          @keydown=${this.#keydown}
        ></war-text-area>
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
