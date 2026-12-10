import { html, css, nothing, type TemplateResult } from 'lit';
import { defineWarElement } from '../../../base/registration.js';
import { WarChatExtra, extraStyles } from './base.js';
import {
  formatBytes,
  formatChatDate,
  formatChatNumber,
  groupMessages,
  highlightChatCode,
  normalizeProgress,
  planProgress,
  renderChatMath,
  type ChatPlanTask,
  type StreamMetrics,
} from './core.js';
import { messageText, type ChatMessage } from '../chat-core.js';

/**
 * Plan and task checklist with progress (CHAT-A07-F06).
 * @tag war-chat-plan
 * @csspart summary - "2 of 5 done".
 * @csspart task - One task row.
 * @csspart state - The state mark.
 */
export class WarChatPlan extends WarChatExtra {
  static override styles = [
    WarChatExtra.styles,
    css`
      :host {
        display: block;
      }
      ul {
        list-style: none;
        margin: 0;
        padding-inline-start: var(--war-space-md, 1rem);
      }
      [data-state='done'] > [part='state'] {
        color: var(--war-color-success);
      }
      [data-state='doing'] > [part='state'] {
        color: var(--war-color-primary);
      }
      [data-state='error'] > [part='state'] {
        color: var(--war-color-error);
      }
    `,
  ];
  static override properties = { ...WarChatExtra.properties, tasks: { attribute: false } };
  declare tasks: ChatPlanTask[];

  constructor() {
    super();
    this.tasks = [];
  }

  private list(tasks: readonly ChatPlanTask[]): TemplateResult {
    const mark = { todo: '○', doing: '◐', done: '●', error: '✕' };
    const words = { todo: 'to do', doing: 'in progress', done: 'done', error: 'failed' };
    return html`<ul>
      ${tasks.map(
        (t) => html`<li part="task" data-state=${t.state}>
          <span part="state" role="img" aria-label=${words[t.state]}>${mark[t.state]}</span>
          ${t.label}${t.children?.length ? this.list(t.children) : nothing}
        </li>`,
      )}
    </ul>`;
  }

  protected override render() {
    const p = planProgress(this.tasks);
    return html`<div part="summary" role="status" aria-label=${this.t.planLabel}>
        ${this.f(this.t.planProgress, { done: p.done, total: p.total })}
      </div>
      ${this.list(this.tasks)}`;
  }
}

/**
 * Determinate or indeterminate progress for long-running tools (CHAT-A07-F08).
 * @tag war-chat-progress
 * @attr value - 0 to 1; omit for indeterminate.
 * @attr label - Accessible name.
 * @csspart track - The track.
 * @csspart bar - The filled part.
 * @csspart label - The text.
 */
export class WarChatProgress extends WarChatExtra {
  static override styles = [
    WarChatExtra.styles,
    css`
      :host {
        display: flex;
        gap: var(--war-space-sm, 0.5rem);
        align-items: center;
      }
      progress {
        accent-color: var(--war-color-primary);
        inline-size: 10rem;
      }
    `,
  ];
  static override properties = { ...WarChatExtra.properties, value: { attribute: false }, label: { type: String } };
  declare value: number | undefined;
  declare label: string;

  constructor() {
    super();
    this.label = '';
  }

  protected override render() {
    const v = normalizeProgress(this.value);
    const name = this.label || this.t.progressLabel;
    return html`<progress
        part="track"
        max="1"
        aria-label=${name}
        .value=${v ?? 0}
        ?indeterminate=${v === null}
      ></progress
      ><span part="label">${v === null ? '' : `${Math.round(v * 100)}%`}</span>`;
  }
}

/**
 * Math hook: renders through the renderer registered with `registerChatMath` (CHAT-A04-F08).
 * Without a renderer the source is shown as text, never as HTML.
 * @tag war-chat-math
 * @attr source - TeX or any source text.
 * @attr display - Block layout.
 */
export class WarChatMath extends WarChatExtra {
  static override styles = [WarChatExtra.styles, css`:host([display]) { display: block; text-align: center; }`];
  static override properties = { ...WarChatExtra.properties, source: { type: String }, display: { type: Boolean, reflect: true } };
  declare source: string;
  declare display: boolean;

  constructor() {
    super();
    this.source = '';
    this.display = false;
  }

  protected override render() {
    const out = renderChatMath(this.source, this.display);
    return html`<span role="math" aria-label=${this.source}>${out}</span>`;
  }
}

/**
 * Code with a pluggable highlighter that returns tokens, never HTML (CHAT-A04-F05).
 * @tag war-chat-code
 * @attr code - Source text.
 * @attr language - Language name passed to the highlighter.
 */
export class WarChatCode extends WarChatExtra {
  static override styles = [
    WarChatExtra.styles,
    css`
      pre {
        margin: 0;
        padding: var(--war-space-sm, 0.5rem);
        overflow-x: auto;
        background: var(--war-color-surface-variant);
        border-radius: var(--war-radius-md, 0.5rem);
      }
      [data-token='keyword'] {
        color: var(--war-color-primary);
      }
      [data-token='string'] {
        color: var(--war-color-success);
      }
      [data-token='comment'] {
        color: var(--war-color-on-surface-muted);
      }
    `,
  ];
  static override properties = { ...WarChatExtra.properties, code: { type: String }, language: { type: String } };
  declare code: string;
  declare language: string;

  constructor() {
    super();
    this.code = '';
    this.language = '';
  }

  protected override render() {
    const tokens = highlightChatCode(this.code, this.language);
    return html`<pre><code>${tokens.map((t) => (t.token ? html`<span data-token=${t.token}>${t.text}</span>` : t.text))}</code></pre>`;
  }
}

export interface WarChatShortcut {
  keys: string;
  label: string;
  action: string;
}

const defaultShortcuts: WarChatShortcut[] = [
  { keys: '?', label: 'Show shortcuts', action: 'help' },
  { keys: 'Escape', label: 'Stop generating', action: 'stop' },
  { keys: '/', label: 'Focus the composer', action: 'focus-composer' },
  { keys: 'Alt+ArrowUp', label: 'Previous message', action: 'previous' },
  { keys: 'Alt+ArrowDown', label: 'Next message', action: 'next' },
];

/**
 * Keyboard shortcuts with a help dialog (CHAT-A11-F05). Shortcuts never fire while typing in a field.
 * @tag war-chat-shortcuts
 * @attr scope - CSS selector of the element to listen on; defaults to the document.
 * @fires war-chat-shortcut - `detail: { action }`.
 * @csspart dialog - The help dialog.
 * @csspart row - One shortcut.
 * @csspart key - The key label.
 */
export class WarChatShortcuts extends WarChatExtra {
  static override styles = [WarChatExtra.styles, extraStyles, css`kbd { font-family: var(--war-font-family-mono, monospace); border: 1px solid var(--war-color-border); border-radius: var(--war-radius-sm, 0.375rem); padding-inline: var(--war-space-xs, 0.25rem); }`];
  static override properties = {
    ...WarChatExtra.properties,
    scope: { type: String },
    shortcuts: { attribute: false },
    open: { type: Boolean, reflect: true },
  };
  declare scope: string;
  declare shortcuts: WarChatShortcut[];
  declare open: boolean;

  constructor() {
    super();
    this.scope = '';
    this.shortcuts = defaultShortcuts;
    this.open = false;
  }

  private readonly onKey = (e: KeyboardEvent): void => {
    const t = e.target as HTMLElement | null;
    const typing = !!t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
    const combo = `${e.altKey ? 'Alt+' : ''}${e.key}`;
    if (e.key === 'Escape' && this.open) {
      this.open = false;
      return;
    }
    if (typing && e.key !== 'Escape') return;
    const hit = this.shortcuts.find((s) => s.keys === combo);
    if (!hit) return;
    e.preventDefault();
    if (hit.action === 'help') this.open = !this.open;
    this.emit('chat-shortcut', { action: hit.action });
  };

  override connectedCallback(): void {
    super.connectedCallback();
    const root = (this.scope ? (this.getRootNode() as Document | ShadowRoot).querySelector(this.scope) : null) ?? this.ownerDocument;
    root.addEventListener('keydown', this.onKey as EventListener);
    this.disposables.add(() => root.removeEventListener('keydown', this.onKey as EventListener));
  }

  protected override render() {
    return html`<span class="sr-only">${this.t.shortcutsHelp}</span>
      ${this.open
        ? html`<div part="dialog" role="dialog" aria-label=${this.t.shortcuts}>
            <h2>${this.t.shortcuts}</h2>
            <ul>
              ${this.shortcuts.map((s) => html`<li part="row"><kbd part="key">${s.keys}</kbd> ${s.label}</li>`)}
            </ul>
            <button type="button" @click=${() => { this.open = false; }}>${this.t.closeHelp}</button>
          </div>`
        : nothing}`;
  }
}

/**
 * Message bubble with theming tokens, tail, optimistic state and a settle transition
 * (CHAT-A12-F05, CHAT-A02-F10, CHAT-A02-F12, CHAT-A11-F08).
 * @tag war-chat-bubble
 * @attr role-kind - `user`, `assistant` or `system`.
 * @attr variant - `filled`, `outlined` or `plain`.
 * @attr tail - Show a tail.
 * @attr pending - Optimistic: not confirmed yet.
 * @attr settle - Plays a short settle transition when set.
 * @cssprop --war-chat-bubble-background
 * @cssprop --war-chat-bubble-color
 * @cssprop --war-chat-bubble-radius
 * @cssprop --war-chat-bubble-max-width
 * @csspart bubble - The bubble.
 * @csspart meta - Timestamp row.
 * @slot - Message content.
 * @slot meta - Timestamp or status.
 */
export class WarChatBubble extends WarChatExtra {
  static override styles = [
    WarChatExtra.styles,
    css`
      :host {
        display: block;
      }
      [part='bubble'] {
        max-inline-size: var(--war-chat-bubble-max-width, 40rem);
        padding: var(--war-space-sm, 0.5rem) var(--war-space-md, 1rem);
        border-radius: var(--war-chat-bubble-radius, var(--war-radius-lg, 1rem));
        background: var(--war-chat-bubble-background, var(--war-color-surface-variant));
        color: var(--war-chat-bubble-color, var(--war-color-on-surface));
        border: 1px solid transparent;
        overflow-wrap: anywhere;
      }
      :host([role-kind='user']) [part='bubble'] {
        margin-inline-start: auto;
        background: var(--war-chat-bubble-background, var(--war-color-primary-container, var(--war-color-primary)));
        color: var(--war-chat-bubble-color, var(--war-color-on-primary-container, var(--war-color-on-primary)));
      }
      :host([variant='outlined']) [part='bubble'] {
        background: transparent;
        border-color: var(--war-color-border);
      }
      :host([variant='plain']) [part='bubble'] {
        background: transparent;
        padding-inline: 0;
      }
      :host([tail][role-kind='user']) [part='bubble'] {
        border-end-end-radius: var(--war-radius-xs, 0.125rem);
      }
      :host([tail]:not([role-kind='user'])) [part='bubble'] {
        border-end-start-radius: var(--war-radius-xs, 0.125rem);
      }
      :host([pending]) [part='bubble'] {
        opacity: 0.6;
      }
      :host([settle]) [part='bubble'] {
        animation: settle var(--war-duration-normal, 200ms) ease-out;
      }
      @keyframes settle {
        from {
          transform: translateY(0.5rem) scale(0.98);
          opacity: 0;
        }
      }
      @media (forced-colors: active) {
        [part='bubble'] {
          border-color: CanvasText;
          background: Canvas;
          color: CanvasText;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host([settle]) [part='bubble'] {
          animation: none;
        }
      }
    `,
  ];
  static override properties = {
    ...WarChatExtra.properties,
    roleKind: { type: String, attribute: 'role-kind', reflect: true },
    variant: { reflect: true },
    tail: { type: Boolean, reflect: true },
    pending: { type: Boolean, reflect: true },
    settle: { type: Boolean, reflect: true },
  };
  declare roleKind: 'user' | 'assistant' | 'system';
  declare variant: 'filled' | 'outlined' | 'plain';
  declare tail: boolean;
  declare pending: boolean;
  declare settle: boolean;

  constructor() {
    super();
    this.roleKind = 'assistant';
    this.variant = 'filled';
    this.tail = false;
    this.pending = false;
    this.settle = false;
  }

  protected override render() {
    return html`<div part="bubble" aria-busy=${this.pending ? 'true' : 'false'}>
      <slot></slot>
      <div part="meta"><slot name="meta"></slot>${this.pending ? html`<span class="sr-only">${this.t.queued}</span>` : nothing}</div>
    </div>`;
  }
}

/**
 * Locale-aware value formatter for dates, numbers and sizes (CHAT-A12-F09).
 * @tag war-chat-format
 * @attr kind - `date`, `number` or `bytes`.
 * @attr value - The value (epoch milliseconds for dates).
 */
export class WarChatFormat extends WarChatExtra {
  static override styles = [WarChatExtra.styles];
  static override properties = { ...WarChatExtra.properties, kind: { type: String }, value: { type: Number } };
  declare kind: 'date' | 'number' | 'bytes';
  declare value: number;

  constructor() {
    super();
    this.kind = 'number';
    this.value = 0;
  }

  protected override render() {
    const l = this.tongue;
    const text =
      this.kind === 'date'
        ? formatChatDate(this.value, l, Date.now(), { today: this.t.today, yesterday: this.t.yesterday })
        : this.kind === 'bytes'
          ? formatBytes(this.value, l)
          : formatChatNumber(this.value, l);
    return html`<time datetime=${this.kind === 'date' ? new Date(this.value).toISOString() : nothing}>${text}</time>`;
  }
}

/**
 * Plain transcript with grouping of consecutive messages, day separators and system notices
 * (CHAT-A01-F07, CHAT-A01-F09).
 * @tag war-chat-transcript
 * @attr group-window - Minutes within which same-role messages group.
 * @csspart group - One group.
 * @csspart message - One message.
 * @csspart day - Day separator.
 * @csspart notice - System notice row.
 */
export class WarChatTranscript extends WarChatExtra {
  static override styles = [
    WarChatExtra.styles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-md, 1rem);
      }
      [part='group'] {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-2xs, 0.125rem);
      }
      [part='notice'],
      [part='day'] {
        text-align: center;
        color: var(--war-color-on-surface-muted);
        font-size: var(--war-font-size-sm, 0.875rem);
      }
    `,
  ];
  static override properties = { ...WarChatExtra.properties, messages: { attribute: false }, groupWindow: { type: Number, attribute: 'group-window' } };
  declare messages: ChatMessage[];
  declare groupWindow: number;

  constructor() {
    super();
    this.messages = [];
    this.groupWindow = 5;
  }

  protected override render() {
    let day = '';
    return html`${groupMessages(this.messages, this.groupWindow * 60_000).map((g) => {
      const first = g.messages[0]!;
      const label = first.createdAt ? formatChatDate(first.createdAt, this.tongue, Date.now(), { today: this.t.today, yesterday: this.t.yesterday }) : '';
      const sep = label && label !== day ? ((day = label), html`<div part="day">${label}</div>`) : nothing;
      if (g.role === 'system')
        return html`${sep}<div part="notice" role="status" aria-label=${this.t.systemNotice}>${messageText(first)}</div>`;
      return html`${sep}<div part="group" data-role=${g.role}>
        ${g.messages.map((m) => html`<war-chat-bubble part="message" role-kind=${m.role} ?tail=${m === g.messages[g.messages.length - 1]}>${messageText(m)}</war-chat-bubble>`)}
      </div>`;
    })}`;
  }
}

/**
 * Queue of prompts typed while the assistant is busy (CHAT-A03-F08).
 * @tag war-chat-queue
 * @fires war-chat-queue-remove - `detail: { index }`.
 * @csspart item - One queued prompt.
 */
export class WarChatQueue extends WarChatExtra {
  static override styles = [WarChatExtra.styles, extraStyles, css`:host { display: block; }`];
  static override properties = { ...WarChatExtra.properties, items: { attribute: false } };
  declare items: string[];

  constructor() {
    super();
    this.items = [];
  }

  protected override render() {
    if (!this.items.length) return nothing;
    return html`<ol aria-label=${this.t.queued}>
      ${this.items.map(
        (text, index) => html`<li part="item">${text}
          <button type="button" aria-label=${this.f(this.t.removeFile, { name: text })} @click=${() => this.emit('chat-queue-remove', { index })}><span aria-hidden="true">&times;</span></button></li>`,
      )}
    </ol>`;
  }
}

/**
 * Stream metrics line: time to first token, tokens and speed (CHAT-A03-F10).
 * @tag war-chat-metrics
 * @csspart value - The metrics text.
 */
export class WarChatMetrics extends WarChatExtra {
  static override styles = [WarChatExtra.styles, css`:host { color: var(--war-color-on-surface-muted); font-size: var(--war-font-size-sm, 0.875rem); }`];
  static override properties = { ...WarChatExtra.properties, metrics: { attribute: false } };
  declare metrics: StreamMetrics | undefined;

  protected override render() {
    const m = this.metrics;
    if (!m) return nothing;
    const n = new Intl.NumberFormat(this.tongue, { maximumFractionDigits: 1 });
    const parts = [
      m.timeToFirstTokenMs === null ? '' : `${n.format(m.timeToFirstTokenMs / 1000)} s`,
      this.f(this.t.metricsTokens, { count: m.tokens }),
      m.tokensPerSecond === null ? '' : `${n.format(m.tokensPerSecond)}/s`,
    ].filter(Boolean);
    return html`<span part="value">${parts.join(' · ')}</span>`;
  }
}

defineWarElement('chat-plan', WarChatPlan);
defineWarElement('chat-progress', WarChatProgress);
defineWarElement('chat-math', WarChatMath);
defineWarElement('chat-code', WarChatCode);
defineWarElement('chat-shortcuts', WarChatShortcuts);
defineWarElement('chat-bubble', WarChatBubble);
defineWarElement('chat-format', WarChatFormat);
defineWarElement('chat-transcript', WarChatTranscript);
defineWarElement('chat-queue', WarChatQueue);
defineWarElement('chat-metrics', WarChatMetrics);

declare global {
  interface HTMLElementTagNameMap {
    'war-chat-plan': WarChatPlan;
    'war-chat-progress': WarChatProgress;
    'war-chat-math': WarChatMath;
    'war-chat-code': WarChatCode;
    'war-chat-shortcuts': WarChatShortcuts;
    'war-chat-bubble': WarChatBubble;
    'war-chat-format': WarChatFormat;
    'war-chat-transcript': WarChatTranscript;
    'war-chat-queue': WarChatQueue;
    'war-chat-metrics': WarChatMetrics;
  }
}
