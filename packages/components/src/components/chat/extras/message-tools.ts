import { html, css, nothing } from 'lit';
import { defineWarElement } from '../../../base/registration.js';
import { WarChatExtra, extraStyles } from './base.js';
import {
  exportConversation,
  nextFeedback,
  quoteText,
  speechChunks,
  stepVersion,
  feedbackReasons,
  type ChatExportFormat,
  type ChatFeedbackValue,
} from './core.js';
import type { ChatMessage } from '../chat-core.js';

/**
 * Inline editor for a sent user message (CHAT-A06-F04). Enter saves, Escape cancels.
 * @tag war-chat-edit
 * @attr value - Text being edited.
 * @attr message-id - Id of the edited message, echoed in events.
 * @fires war-chat-edit-submit - Cancelable; `detail: { id, text }`.
 * @fires war-chat-edit-cancel - `detail: { id }`.
 * @csspart field - The textarea.
 * @csspart actions - The button row.
 * @csspart save - The save button.
 * @csspart cancel - The cancel button.
 */
export class WarChatEdit extends WarChatExtra {
  static override styles = [
    WarChatExtra.styles,
    extraStyles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        align-items: stretch;
      }
      textarea {
        font: inherit;
        color: inherit;
        background: var(--war-color-surface);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-sm, 0.375rem);
        padding: var(--war-space-sm, 0.5rem);
        min-block-size: 4rem;
        resize: vertical;
      }
      [part='actions'] {
        display: flex;
        gap: var(--war-space-xs, 0.25rem);
        justify-content: flex-end;
      }
    `,
  ];
  static override properties = {
    ...WarChatExtra.properties,
    value: { type: String },
    messageId: { type: String, attribute: 'message-id' },
  };
  declare value: string;
  declare messageId: string;

  constructor() {
    super();
    this.value = '';
    this.messageId = '';
  }

  /** Moves focus into the field, selecting nothing. */
  focusField(): void {
    this.shadowRoot?.querySelector('textarea')?.focus();
  }

  private submit(): void {
    const text = this.value.trim();
    if (!text) return;
    this.emit('chat-edit-submit', { id: this.messageId, text }, { cancelable: true });
  }

  private cancel(): void {
    this.emit('chat-edit-cancel', { id: this.messageId });
  }

  protected override render() {
    return html`<textarea
        part="field"
        aria-label=${this.t.editLabel}
        .value=${this.value}
        @input=${(e: Event) => {
          this.value = (e.target as HTMLTextAreaElement).value;
        }}
        @keydown=${(e: KeyboardEvent) => {
          if (e.key === 'Escape') {
            e.preventDefault();
            this.cancel();
          } else if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
            e.preventDefault();
            this.submit();
          }
        }}
      ></textarea>
      <span part="actions"
        ><button part="cancel" type="button" @click=${() => this.cancel()}>
          ${this.t.cancel}</button
        ><button
          part="save"
          type="button"
          ?disabled=${!this.value.trim()}
          @click=${() => this.submit()}
        >
          ${this.t.save}
        </button></span
      >`;
  }
}

/**
 * Thumbs up and down with an optional reason (CHAT-A06-F05).
 * @tag war-chat-feedback
 * @attr value - `up`, `down` or empty.
 * @attr message-id - Id of the rated message.
 * @attr ask-reason - Ask for a reason after a thumbs down.
 * @fires war-chat-feedback - `detail: { id, value, reason? }`.
 * @csspart up - Thumbs up button.
 * @csspart down - Thumbs down button.
 * @csspart reason - The reason group.
 * @csspart send - Send reason button.
 * @csspart thanks - Confirmation text.
 */
export class WarChatFeedback extends WarChatExtra {
  static override styles = [
    WarChatExtra.styles,
    extraStyles,
    css`
      [part='reason'] {
        display: inline-flex;
        gap: var(--war-space-xs, 0.25rem);
      }
    `,
  ];
  static override properties = {
    ...WarChatExtra.properties,
    value: { reflect: true },
    messageId: { type: String, attribute: 'message-id' },
    askReason: { type: Boolean, attribute: 'ask-reason' },
    reasons: { attribute: false },
    sent: { state: true },
    choosing: { state: true },
  };
  declare value: ChatFeedbackValue | '';
  declare messageId: string;
  declare askReason: boolean;
  declare reasons: readonly string[];
  declare sent: boolean;
  declare choosing: boolean;

  constructor() {
    super();
    this.value = '';
    this.messageId = '';
    this.askReason = false;
    this.reasons = feedbackReasons;
    this.sent = false;
    this.choosing = false;
  }

  private press(which: 'up' | 'down'): void {
    const next = nextFeedback(this.value || null, which);
    this.value = next ?? '';
    this.sent = false;
    this.choosing = which === 'down' && next === 'down' && this.askReason;
    if (!this.choosing)
      this.emit('chat-feedback', { id: this.messageId, value: next });
  }

  private reason(reason: string): void {
    this.emit('chat-feedback', {
      id: this.messageId,
      value: 'down',
      reason,
    });
    this.choosing = false;
    this.sent = true;
  }

  protected override render() {
    return html`<button
        part="up"
        type="button"
        aria-pressed=${this.value === 'up' ? 'true' : 'false'}
        aria-label=${this.t.goodResponse}
        @click=${() => this.press('up')}
      >
        <span aria-hidden="true">+1</span></button
      ><button
        part="down"
        type="button"
        aria-pressed=${this.value === 'down' ? 'true' : 'false'}
        aria-label=${this.t.badResponse}
        @click=${() => this.press('down')}
      >
        <span aria-hidden="true">-1</span>
      </button>
      ${this.choosing
        ? html`<span part="reason" role="group" aria-label=${this.t.feedbackReason}
            >${this.reasons.map(
              (r) =>
                html`<button type="button" @click=${() => this.reason(r)}>
                  ${r}
                </button>`,
            )}</span
          >`
        : nothing}
      <span part="thanks" role="status" aria-live="polite"
        >${this.sent ? this.t.feedbackThanks : ''}</span
      >`;
  }
}

/**
 * Previous and next buttons for the versions of one message (CHAT-A06-F06).
 * @tag war-chat-branch-picker
 * @attr index - Zero-based selected version.
 * @attr count - Number of versions.
 * @fires war-chat-branch - `detail: { index, count }`.
 * @csspart previous - Previous button.
 * @csspart next - Next button.
 * @csspart label - The "2 / 3" label.
 */
export class WarChatBranchPicker extends WarChatExtra {
  static override styles = [WarChatExtra.styles, extraStyles];
  static override properties = {
    ...WarChatExtra.properties,
    index: { type: Number, reflect: true },
    count: { type: Number, reflect: true },
  };
  declare index: number;
  declare count: number;

  constructor() {
    super();
    this.index = 0;
    this.count = 1;
  }

  private go(direction: 1 | -1): void {
    const next = stepVersion(this.index, this.count, direction);
    if (next === this.index) return;
    this.index = next;
    this.emit('chat-branch', { index: next, count: this.count });
  }

  protected override render() {
    if (this.count < 2) return nothing;
    return html`<button
        part="previous"
        type="button"
        aria-label=${this.t.previousVersion}
        ?disabled=${this.index <= 0}
        @click=${() => this.go(-1)}
      >
        <span aria-hidden="true">&lsaquo;</span></button
      ><span part="label" role="status" aria-live="polite"
        aria-label=${this.f(this.t.versionOf, { index: this.index + 1, count: this.count })}
        >${this.index + 1} / ${this.count}</span
      ><button
        part="next"
        type="button"
        aria-label=${this.t.nextVersion}
        ?disabled=${this.index >= this.count - 1}
        @click=${() => this.go(1)}
      >
        <span aria-hidden="true">&rsaquo;</span>
      </button>`;
  }
}

/**
 * Reads text aloud with the Web Speech API, sentence by sentence (CHAT-A06-F08).
 * @tag war-chat-read-aloud
 * @attr text - Text to read.
 * @attr rate - Speech rate, 0.5 to 2.
 * @fires war-chat-read-start
 * @fires war-chat-read-end
 * @csspart button - The toggle button.
 */
export class WarChatReadAloud extends WarChatExtra {
  static override styles = [WarChatExtra.styles, extraStyles];
  static override properties = {
    ...WarChatExtra.properties,
    text: { type: String },
    rate: { type: Number },
    speaking: { state: true },
    synth: { attribute: false },
  };
  declare text: string;
  declare rate: number;
  declare speaking: boolean;
  /** Injectable speech engine; defaults to `speechSynthesis`. */
  declare synth: SpeechSynthesis | undefined;

  constructor() {
    super();
    this.text = '';
    this.rate = 1;
    this.speaking = false;
  }

  private get engine(): SpeechSynthesis | undefined {
    return this.synth ?? (globalThis as { speechSynthesis?: SpeechSynthesis }).speechSynthesis;
  }

  toggle(): void {
    const engine = this.engine;
    if (!engine) return;
    if (this.speaking) {
      engine.cancel();
      this.speaking = false;
      this.emit('chat-read-end', { reason: 'stopped' });
      return;
    }
    const chunks = speechChunks(this.text);
    this.speaking = true;
    this.emit('chat-read-start', { chunks: chunks.length });
    chunks.forEach((chunk, i) => {
      const u = new SpeechSynthesisUtterance(chunk);
      u.rate = this.rate;
      u.lang = this.tongue;
      if (i === chunks.length - 1)
        u.onend = () => {
          this.speaking = false;
          this.emit('chat-read-end', { reason: 'finished' });
        };
      engine.speak(u);
    });
  }

  override disconnectedCallback(): void {
    if (this.speaking) this.engine?.cancel();
    super.disconnectedCallback();
  }

  protected override render() {
    if (!this.engine) return nothing;
    const label = this.speaking ? this.t.stopReading : this.t.readAloud;
    return html`<button
      part="button"
      type="button"
      aria-pressed=${this.speaking ? 'true' : 'false'}
      aria-label=${label}
      @click=${() => this.toggle()}
    >
      ${label}
    </button>`;
  }
}

/**
 * Shows a Quote button next to a text selection made inside `target` (CHAT-A06-F09).
 * @tag war-chat-quote
 * @attr target - CSS selector (in the same root) of the area to watch.
 * @fires war-chat-quote - `detail: { text, markdown }`.
 * @csspart button - The quote button.
 */
export class WarChatQuote extends WarChatExtra {
  static override styles = [WarChatExtra.styles, extraStyles];
  static override properties = {
    ...WarChatExtra.properties,
    target: { type: String },
    selected: { state: true },
  };
  declare target: string;
  declare selected: string;

  constructor() {
    super();
    this.target = '';
    this.selected = '';
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const doc = this.ownerDocument;
    const handler = () => this.sync();
    doc.addEventListener('selectionchange', handler);
    this.disposables.add(() => doc.removeEventListener('selectionchange', handler));
  }

  private sync(): void {
    const sel = this.ownerDocument.getSelection();
    const root = this.getRootNode() as Document | ShadowRoot;
    const area = this.target ? root.querySelector(this.target) : null;
    const text = sel?.toString().trim() ?? '';
    const inside =
      !!area && !!sel?.anchorNode && area.contains(sel.anchorNode);
    this.selected = inside ? text : '';
  }

  protected override render() {
    if (!this.selected) return nothing;
    return html`<button
      part="button"
      type="button"
      @mousedown=${(e: Event) => e.preventDefault()}
      @click=${() => {
        this.emit('chat-quote', {
          text: this.selected,
          markdown: quoteText(this.selected),
        });
        this.selected = '';
      }}
    >
      ${this.t.quote}
    </button>`;
  }
}

/**
 * Downloads or hands over the serialized conversation (CHAT-A06-F10).
 * @tag war-chat-export
 * @attr format - `markdown`, `json`, `text` or `html`.
 * @fires war-chat-export - Cancelable; `detail: { format, content, filename }`. When not canceled the file is downloaded.
 * @csspart button - The export button.
 */
export class WarChatExport extends WarChatExtra {
  static override styles = [WarChatExtra.styles, extraStyles];
  static override properties = {
    ...WarChatExtra.properties,
    format: { type: String },
    messages: { attribute: false },
    filename: { type: String },
  };
  declare format: ChatExportFormat;
  declare messages: ChatMessage[];
  declare filename: string;

  constructor() {
    super();
    this.format = 'markdown';
    this.messages = [];
    this.filename = 'conversation';
  }

  run(): string {
    const content = exportConversation(this.messages, this.format);
    const ext = { markdown: 'md', json: 'json', text: 'txt', html: 'html' }[this.format];
    const filename = `${this.filename}.${ext}`;
    const go = this.emit(
      'chat-export',
      { format: this.format, content, filename },
      { cancelable: true },
    );
    if (go && typeof URL.createObjectURL === 'function') {
      const url = URL.createObjectURL(new Blob([content]));
      const a = this.ownerDocument.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    }
    return content;
  }

  protected override render() {
    return html`<button part="button" type="button" @click=${() => this.run()}>
      ${this.t.exportChat}
    </button>`;
  }
}

defineWarElement('chat-edit', WarChatEdit);
defineWarElement('chat-feedback', WarChatFeedback);
defineWarElement('chat-branch-picker', WarChatBranchPicker);
defineWarElement('chat-read-aloud', WarChatReadAloud);
defineWarElement('chat-quote', WarChatQuote);
defineWarElement('chat-export', WarChatExport);

declare global {
  interface HTMLElementTagNameMap {
    'war-chat-edit': WarChatEdit;
    'war-chat-feedback': WarChatFeedback;
    'war-chat-branch-picker': WarChatBranchPicker;
    'war-chat-read-aloud': WarChatReadAloud;
    'war-chat-quote': WarChatQuote;
    'war-chat-export': WarChatExport;
  }
}
