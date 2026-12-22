import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import {
  summarizeSteps,
  type ChatPart,
  type WarChatStepStatus,
} from './chat-core.js';
import {
  chatMessages,
  formatChat,
  type WarChatMessages,
} from './chat-messages.js';
import { stepsStyles } from './chat-styles.js';
import {
  resolveChatMotion,
  type WarChatMotion,
} from './war-chat-typing-indicator.js';

export type WarChatStep = Extract<ChatPart, { type: 'step' }>;

const icons: Record<WarChatStepStatus, string> = {
  running: '◌',
  done: '✓',
  warning: '⚠',
  error: '✕',
};

/**
 * Steps timeline of one answer (CHAT-A07-F05, A07-F02). Statuses are icon plus text, never colour alone.
 * @tag war-chat-steps
 * @attr motion - `auto | full | reduced | none`.
 * @attr open - Host-controlled expansion; unset, it is open while a step runs and collapsed afterwards.
 * @csspart steps
 * @csspart summary
 * @csspart step
 * @csspart step-icon
 * @csspart step-status
 * @csspart step-detail
 */
export class WarChatSteps extends WarElement {
  static override styles = [WarElement.styles, stepsStyles];
  static override properties = {
    steps: { attribute: false },
    strings: { attribute: false },
    locale: { type: String },
    motion: { reflect: true },
    open: { type: Boolean, reflect: true },
  };
  declare steps: WarChatStep[];
  declare strings: Partial<WarChatMessages>;
  declare locale: string;
  declare motion: WarChatMotion;
  declare open: boolean | undefined;
  #manual: boolean | undefined;

  constructor() {
    super();
    this.steps = [];
    this.strings = {};
    this.locale = '';
    this.motion = 'auto';
    this.open = undefined;
  }

  protected override willUpdate(): void {
    this.setAttribute('data-motion', resolveChatMotion(this.motion));
  }

  /** The `locale` property, else the page language. */
  #getLocale(): string {
    return this.locale || this.ownerDocument.documentElement.lang || 'en';
  }

  /** Text such as `5 steps · 1 warning · 1 error · 3 s`. */
  summaryText(): string {
    const loc = this.#getLocale();
    const t = chatMessages(loc, this.strings);
    const s = summarizeSteps(this.steps);
    const bits = [formatChat(t.stepsCount, { count: s.total }, loc)];
    if (s.warning)
      bits.push(formatChat(t.stepsWarnings, { count: s.warning }, loc));
    if (s.error) bits.push(formatChat(t.stepsErrors, { count: s.error }, loc));
    if (s.durationMs > 0) {
      const sec = s.durationMs / 1000;
      bits.push(
        t.seconds.replace(
          '{n}',
          sec < 10 ? sec.toFixed(1) : String(Math.round(sec)),
        ),
      );
    }
    return bits.join(' · ');
  }

  protected override render() {
    if (this.steps.length === 0) return nothing;
    const t = chatMessages(this.#getLocale(), this.strings);
    const label = {
      running: t.stepRunning,
      done: t.stepDone,
      warning: t.stepWarning,
      error: t.stepError,
    };
    const running = this.steps.some((s) => s.status === 'running');
    const open = this.open ?? this.#manual ?? running;
    return html`<details
      part="steps"
      ?open=${open}
      @toggle=${(e: Event) => {
        const next = (e.currentTarget as HTMLDetailsElement).open;
        if (next !== open) {
          this.#manual = next;
          this.emit('chat-steps-toggle', { open: next });
        }
      }}
    >
      <summary part="summary">${this.summaryText()}</summary>
      <ol aria-label=${t.stepsLabel}>
        ${repeat(
          this.steps,
          (s, i) => s.id ?? i,
          (s) =>
            html`<li part="step" data-status=${s.status}>
              <span part="step-icon" aria-hidden="true"
                >${icons[s.status]}</span
              >
              <span
                >${s.label}<span part="step-status"
                  >(${label[s.status]})</span
                ></span
              >
              ${
                s.detail
                  ? html`<span part="step-detail">${s.detail}</span>`
                  : nothing
              }
            </li>`,
        )}
      </ol>
    </details>`;
  }
}

defineWarElement('chat-steps', WarChatSteps);

declare global {
  interface HTMLElementTagNameMap {
    'war-chat-steps': WarChatSteps;
  }
}
