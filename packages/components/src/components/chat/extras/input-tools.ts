import { html, css, nothing } from 'lit';
import { defineWarElement } from '../../../base/registration.js';
import { WarChatExtra, extraStyles } from './base.js';
import {
  charsLeft,
  filterMenu,
  formatBytes,
  validateAttachment,
  type AttachmentProblem,
  type AttachmentRules,
  type ChatAttachment,
} from './core.js';

const listStyles = css`
  ul {
    display: flex;
    flex-wrap: wrap;
    gap: var(--war-space-xs, 0.25rem);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  [part='chip'] {
    display: inline-flex;
    align-items: center;
    gap: var(--war-space-xs, 0.25rem);
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-md, 0.5rem);
    padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
    background: var(--war-color-surface-variant, var(--war-color-surface));
  }
  [part='name'] {
    max-inline-size: 12rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  [part='error'] {
    color: var(--war-color-error);
  }
  progress {
    inline-size: 4rem;
    accent-color: var(--war-color-primary);
  }
  [part='drop'] {
    display: none;
    border: 2px dashed var(--war-color-primary);
    border-radius: var(--war-radius-md, 0.5rem);
    padding: var(--war-space-md, 1rem);
    text-align: center;
  }
  :host([dragging]) [part='drop'] {
    display: block;
  }
  input[type='file'] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    opacity: 0;
    pointer-events: none;
  }
`;

/**
 * Attachment chips with pick, paste and drop, validation and upload progress (CHAT-A05-F05, F06).
 * The component never uploads: the host sets `progress` and `error` on each attachment.
 * @tag war-chat-attachments
 * @attr accept - Accepted types, e.g. `image/*,.pdf`.
 * @attr max-size - Largest file in bytes.
 * @attr max-count - Largest number of attachments.
 * @fires war-chat-attach - `detail: { files: File[] }` for the accepted files.
 * @fires war-chat-attach-rejected - `detail: { name, problem }`.
 * @fires war-chat-attach-remove - `detail: { id }`.
 * @csspart list - The chip list.
 * @csspart chip - One attachment.
 * @csspart name - File name.
 * @csspart remove - Remove button.
 * @csspart progress - Upload progress bar.
 * @csspart error - Error text.
 * @csspart drop - Drop hint.
 * @csspart pick - Attach button.
 */
export class WarChatAttachments extends WarChatExtra {
  static override styles = [WarChatExtra.styles, extraStyles, listStyles];
  static override properties = {
    ...WarChatExtra.properties,
    items: { attribute: false },
    accept: { type: String },
    maxSize: { type: Number, attribute: 'max-size' },
    maxCount: { type: Number, attribute: 'max-count' },
    multiple: { type: Boolean },
    dragging: { type: Boolean, reflect: true },
    notice: { state: true },
  };
  declare items: ChatAttachment[];
  declare accept: string;
  declare maxSize: number | undefined;
  declare maxCount: number | undefined;
  declare multiple: boolean;
  declare dragging: boolean;
  declare notice: string;

  constructor() {
    super();
    this.items = [];
    this.accept = '';
    this.multiple = true;
    this.dragging = false;
    this.notice = '';
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('dragover', this.onDragOver);
    this.addEventListener('dragleave', this.onDragLeave);
    this.addEventListener('drop', this.onDrop);
    this.addEventListener('paste', this.onPaste);
  }

  override disconnectedCallback(): void {
    this.removeEventListener('dragover', this.onDragOver);
    this.removeEventListener('dragleave', this.onDragLeave);
    this.removeEventListener('drop', this.onDrop);
    this.removeEventListener('paste', this.onPaste);
    super.disconnectedCallback();
  }

  private readonly onDragOver = (e: DragEvent) => {
    if (!e.dataTransfer?.types.includes('Files')) return;
    e.preventDefault();
    this.dragging = true;
  };
  private readonly onDragLeave = () => {
    this.dragging = false;
  };
  private readonly onDrop = (e: DragEvent) => {
    if (!e.dataTransfer?.files.length) return;
    e.preventDefault();
    this.dragging = false;
    this.add([...e.dataTransfer.files]);
  };
  private readonly onPaste = (e: ClipboardEvent) => {
    const files = [...(e.clipboardData?.files ?? [])];
    if (!files.length) return;
    e.preventDefault();
    this.add(files);
  };

  private rules(): AttachmentRules {
    return {
      accept: this.accept,
      maxSize: this.maxSize,
      maxCount: this.maxCount,
    };
  }

  /** Validates and announces the files; accepted ones are reported through `war-chat-attach`. */
  add(files: File[]): File[] {
    const accepted: File[] = [];
    const problems: string[] = [];
    for (const file of files) {
      const problem = validateAttachment(
        file,
        this.rules(),
        this.items.length + accepted.length,
      );
      if (problem) {
        problems.push(this.problemText(file, problem));
        this.emit('chat-attach-rejected', { name: file.name, problem });
      } else accepted.push(file);
    }
    this.notice = problems.join('. ');
    if (accepted.length) this.emit('chat-attach', { files: accepted });
    return accepted;
  }

  private problemText(
    file: { name: string },
    problem: AttachmentProblem,
  ): string {
    const t = this.t;
    return problem === 'too-large'
      ? this.f(t.tooLarge, { name: file.name, max: formatBytes(this.maxSize ?? 0, this.tongue) })
      : problem === 'wrong-type'
        ? this.f(t.wrongType, { name: file.name })
        : this.f(t.tooMany, { max: this.maxCount ?? 0 });
  }

  protected override render() {
    const t = this.t;
    return html`<button
        part="pick"
        type="button"
        @click=${() => this.shadowRoot?.querySelector<HTMLInputElement>('input')?.click()}
      >
        ${t.attach}</button
      ><input
        type="file"
        tabindex="-1"
        aria-hidden="true"
        .accept=${this.accept}
        ?multiple=${this.multiple}
        @change=${(e: Event) => {
          const input = e.target as HTMLInputElement;
          this.add([...(input.files ?? [])]);
          input.value = '';
        }}
      />
      <span part="drop">${t.dropHere}</span>
      <ul part="list">
        ${this.items.map(
          (a) => html`<li part="chip" data-id=${a.id}>
            <span part="name" title=${a.name}>${a.name}</span>
            <span>${formatBytes(a.size, this.tongue)}</span>
            ${a.progress !== undefined && !a.error
              ? html`<progress
                  part="progress"
                  max="1"
                  .value=${a.progress}
                  aria-label=${this.f(t.uploading, {
                    name: a.name,
                    percent: Math.round(a.progress * 100),
                  })}
                ></progress>`
              : nothing}
            ${a.error
              ? html`<span part="error" role="alert"
                  >${this.f(t.uploadFailed, { name: a.name })}</span
                >`
              : nothing}
            <button
              part="remove"
              type="button"
              aria-label=${this.f(t.removeFile, { name: a.name })}
              @click=${() => this.emit('chat-attach-remove', { id: a.id })}
            >
              <span aria-hidden="true">&times;</span>
            </button>
          </li>`,
        )}
      </ul>
      <span role="status" aria-live="polite">${this.notice}</span>`;
  }
}

/**
 * File card of a message: name, type and size with a download link (CHAT-A08-F05).
 * @tag war-chat-file-card
 * @attr name - File name.
 * @attr size - Size in bytes.
 * @attr type - MIME type.
 * @attr href - Download URL (only http, https, blob and relative URLs are used).
 * @csspart icon - The type badge.
 * @csspart name - File name.
 * @csspart meta - Type and size.
 * @csspart download - Download link.
 */
export class WarChatFileCard extends WarChatExtra {
  static override styles = [
    WarChatExtra.styles,
    extraStyles,
    css`
      :host {
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-md, 0.5rem);
        padding: var(--war-space-sm, 0.5rem);
      }
      [part='icon'] {
        font-weight: var(--war-font-weight-bold, 700);
        text-transform: uppercase;
        min-inline-size: 2.5rem;
        text-align: center;
      }
      [part='meta'] {
        color: var(--war-color-on-surface-muted);
        font-size: var(--war-font-size-sm, 0.875rem);
      }
      a {
        color: var(--war-color-primary);
      }
    `,
  ];
  static override properties = {
    ...WarChatExtra.properties,
    name: { type: String },
    size: { type: Number },
    type: { type: String },
    href: { type: String },
  };
  declare name: string;
  declare size: number;
  declare type: string;
  declare href: string;

  constructor() {
    super();
    this.name = '';
    this.size = 0;
    this.type = '';
    this.href = '';
  }

  private get safeHref(): string {
    return /^(https?:|blob:|\/|\.|#)/i.test(this.href) ? this.href : '';
  }

  protected override render() {
    const ext = this.name.includes('.') ? this.name.split('.').pop()! : this.type.split('/').pop() ?? '';
    return html`<span part="icon" aria-hidden="true">${ext.slice(0, 4)}</span>
      <span
        ><span part="name">${this.name}</span><br /><span part="meta"
          >${this.type} ${this.size ? formatBytes(this.size, this.tongue) : ''}</span
        ></span
      >
      ${this.safeHref
        ? html`<a
            part="download"
            href=${this.safeHref}
            download=${this.name}
            rel="noopener noreferrer"
            >${this.t.download}<span class="sr-only"> ${this.name}</span></a
          >`
        : nothing}`;
  }
}

/**
 * Character counter with a hard limit (CHAT-A05-F08). Announces only when the limit is crossed.
 * @tag war-chat-counter
 * @attr value - Current text.
 * @attr limit - Maximum characters (code points).
 * @attr warn-at - Characters left at which the counter turns to a warning.
 * @csspart count - The counter text.
 */
export class WarChatCounter extends WarChatExtra {
  static override styles = [
    WarChatExtra.styles,
    extraStyles,
    css`
      :host([state='warning']) [part='count'] {
        color: var(--war-color-warning);
      }
      :host([state='over']) [part='count'] {
        color: var(--war-color-error);
        font-weight: var(--war-font-weight-bold, 700);
      }
    `,
  ];
  static override properties = {
    ...WarChatExtra.properties,
    value: { type: String },
    limit: { type: Number },
    warnAt: { type: Number, attribute: 'warn-at' },
    state: { reflect: true },
  };
  declare value: string;
  declare limit: number;
  declare warnAt: number;
  declare state: 'ok' | 'warning' | 'over';

  constructor() {
    super();
    this.value = '';
    this.limit = 0;
    this.warnAt = 20;
    this.state = 'ok';
  }

  protected override willUpdate(): void {
    const left = this.limit ? charsLeft(this.value, this.limit) : Infinity;
    this.state = left < 0 ? 'over' : left <= this.warnAt ? 'warning' : 'ok';
  }

  protected override render() {
    if (!this.limit) return nothing;
    const left = charsLeft(this.value, this.limit);
    const text =
      left < 0
        ? this.f(this.t.overLimit, { count: -left })
        : this.f(this.t.charsLeft, { count: left });
    return html`<span part="count">${this.state === 'ok' ? left : text}</span
      ><span role="status" aria-live="polite" class="sr-only"
        >${this.state === 'ok' ? '' : text}</span
      >`;
  }
}

export interface WarChatMenuItem {
  id: string;
  label: string;
  description?: string;
}

/**
 * Slash command and mention menu (CHAT-A05-F09). Feed it the text and caret of the composer.
 * @tag war-chat-menu
 * @attr trigger - Active trigger character, set from the text.
 * @fires war-chat-menu-select - `detail: { item, trigger, start, end }`.
 * @csspart list - The listbox.
 * @csspart item - One option.
 * @csspart empty - The "no matches" row.
 */
export class WarChatMenu extends WarChatExtra {
  static override styles = [
    WarChatExtra.styles,
    css`
      :host {
        display: block;
      }
      ul {
        margin: 0;
        padding: var(--war-space-xs, 0.25rem);
        list-style: none;
        background: var(--war-color-surface);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-md, 0.5rem);
        max-block-size: 12rem;
        overflow-y: auto;
      }
      [role='option'] {
        padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
        border-radius: var(--war-radius-sm, 0.375rem);
        cursor: pointer;
      }
      [role='option'][aria-selected='true'] {
        background: var(--war-color-primary-container, var(--war-color-surface-variant));
      }
      small {
        color: var(--war-color-on-surface-muted);
      }
    `,
  ];
  static override properties = {
    ...WarChatExtra.properties,
    text: { type: String },
    caret: { type: Number },
    commands: { attribute: false },
    mentions: { attribute: false },
    active: { state: true },
  };
  declare text: string;
  declare caret: number;
  declare commands: WarChatMenuItem[];
  declare mentions: WarChatMenuItem[];
  declare active: number;

  constructor() {
    super();
    this.text = '';
    this.caret = 0;
    this.commands = [];
    this.mentions = [];
    this.active = 0;
  }

  private match() {
    const head = this.text.slice(0, this.caret || this.text.length);
    const m = /(?:^|\s)([/@])([^\s]*)$/.exec(head);
    if (!m) return null;
    const trigger = m[1]!;
    const start = head.length - m[0].trimStart().length;
    const source = trigger === '/' ? this.commands : this.mentions;
    return { trigger, start, items: filterMenu(source, m[2]!), end: head.length };
  }

  /** Moves the highlight (`ArrowDown`, `ArrowUp`) or picks (`Enter`, `Tab`); returns true when handled. */
  handleKey(key: string): boolean {
    const m = this.match();
    if (!m) return false;
    if (key === 'ArrowDown') this.active = (this.active + 1) % Math.max(m.items.length, 1);
    else if (key === 'ArrowUp')
      this.active = (this.active - 1 + m.items.length) % Math.max(m.items.length, 1);
    else if ((key === 'Enter' || key === 'Tab') && m.items[this.active]) this.pick(m.items[this.active]!);
    else return false;
    return true;
  }

  private pick(item: WarChatMenuItem): void {
    const m = this.match();
    if (!m) return;
    this.emit('chat-menu-select', { item, trigger: m.trigger, start: m.start, end: m.end });
    this.active = 0;
  }

  protected override render() {
    const m = this.match();
    if (!m) return nothing;
    return html`<ul part="list" role="listbox" aria-label=${m.trigger === '/' ? 'Commands' : 'Mentions'}>
      ${m.items.length
        ? m.items.map(
            (item, i) => html`<li
              part="item"
              role="option"
              aria-selected=${i === this.active ? 'true' : 'false'}
              @mousedown=${(e: Event) => e.preventDefault()}
              @click=${() => this.pick(item)}
            >
              ${item.label}
              ${item.description ? html`<small>${item.description}</small>` : nothing}
            </li>`,
          )
        : html`<li part="empty" role="option" aria-disabled="true">${this.t.noMatches}</li>`}
    </ul>`;
  }
}

export type WarChatVoiceRecognitionCtor = new () => {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  start(): void;
  stop(): void;
};

/**
 * Voice dictation hook over the Web Speech recognition API (CHAT-A05-F10). Hidden when unsupported.
 * @tag war-chat-voice
 * @fires war-chat-voice-interim - `detail: { text }`.
 * @fires war-chat-voice-final - `detail: { text }`.
 * @fires war-chat-voice-error - `detail: { error }`.
 * @csspart button - The microphone toggle.
 * @csspart interim - Live transcript.
 */
export class WarChatVoice extends WarChatExtra {
  static override styles = [WarChatExtra.styles, extraStyles];
  static override properties = {
    ...WarChatExtra.properties,
    recognition: { attribute: false },
    listening: { state: true },
    interim: { state: true },
  };
  /** Injectable recognition constructor; defaults to `SpeechRecognition` or `webkitSpeechRecognition`. */
  declare recognition: WarChatVoiceRecognitionCtor | undefined;
  declare listening: boolean;
  declare interim: string;
  private session: InstanceType<WarChatVoiceRecognitionCtor> | null = null;

  constructor() {
    super();
    this.listening = false;
    this.interim = '';
  }

  private get ctor(): WarChatVoiceRecognitionCtor | undefined {
    const g = globalThis as { SpeechRecognition?: WarChatVoiceRecognitionCtor; webkitSpeechRecognition?: WarChatVoiceRecognitionCtor };
    return this.recognition ?? g.SpeechRecognition ?? g.webkitSpeechRecognition;
  }

  toggle(): void {
    if (this.listening) {
      this.session?.stop();
      return;
    }
    const Ctor = this.ctor;
    if (!Ctor) return;
    const s = new Ctor();
    s.lang = this.tongue;
    s.interimResults = true;
    s.continuous = true;
    s.onresult = (e) => {
      const last = e.results[e.results.length - 1];
      const text = last?.[0]?.transcript ?? '';
      if (last?.isFinal) {
        this.interim = '';
        this.emit('chat-voice-final', { text });
      } else {
        this.interim = text;
        this.emit('chat-voice-interim', { text });
      }
    };
    s.onend = () => {
      this.listening = false;
      this.interim = '';
    };
    s.onerror = (e) => this.emit('chat-voice-error', { error: e.error });
    this.session = s;
    this.listening = true;
    s.start();
  }

  override disconnectedCallback(): void {
    this.session?.stop();
    super.disconnectedCallback();
  }

  protected override render() {
    if (!this.ctor)
      return html`<span part="interim" role="status">${this.t.voiceUnsupported}</span>`;
    const label = this.listening ? this.t.stopDictation : this.t.dictate;
    return html`<button
        part="button"
        type="button"
        aria-pressed=${this.listening ? 'true' : 'false'}
        aria-label=${label}
        @click=${() => this.toggle()}
      >
        ${label}</button
      ><span part="interim" aria-live="polite">${this.interim}</span>`;
  }
}

defineWarElement('chat-attachments', WarChatAttachments);
defineWarElement('chat-file-card', WarChatFileCard);
defineWarElement('chat-counter', WarChatCounter);
defineWarElement('chat-menu', WarChatMenu);
defineWarElement('chat-voice', WarChatVoice);

declare global {
  interface HTMLElementTagNameMap {
    'war-chat-attachments': WarChatAttachments;
    'war-chat-file-card': WarChatFileCard;
    'war-chat-counter': WarChatCounter;
    'war-chat-menu': WarChatMenu;
    'war-chat-voice': WarChatVoice;
  }
}
