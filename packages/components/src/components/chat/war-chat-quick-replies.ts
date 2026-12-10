import { css, html, nothing } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { deepActiveElement } from './chat-dom.js';

export interface WarChatQuickReply {
  value: string;
  label?: string;
}
export interface WarChatQuickReplyDetail {
  value: string;
  label: string;
  index: number;
}

const styles = css`
  :host {
    display: block;
  }
  [part='question'] {
    margin: 0 0 var(--war-space-xs, 0.25rem);
    color: var(--war-color-on-surface-muted, inherit);
  }
  [part='options'] {
    display: flex;
    flex-wrap: wrap;
    gap: var(--war-space-sm, 0.5rem);
  }
  button {
    font: inherit;
    cursor: pointer;
    padding: var(--war-space-xs, 0.25rem) var(--war-space-md, 1rem);
    border: 1px solid var(--war-color-border, currentColor);
    border-radius: var(--war-radius-full, 999px);
    color: var(--war-color-on-surface, inherit);
    background: var(--war-color-surface, transparent);
    transition: background-color 120ms;
  }
  button:hover:not([aria-disabled='true']) {
    background: var(
      --war-color-surface-hover,
      var(--war-color-surface, transparent)
    );
  }
  button:focus-visible {
    outline: 2px solid var(--war-color-focus-ring, currentColor);
    outline-offset: 2px;
  }
  button[aria-pressed='true'] {
    border-color: var(--war-color-primary, currentColor);
    background: var(--war-color-primary, transparent);
    color: var(--war-color-on-primary, inherit);
  }
  button[aria-disabled='true'] {
    cursor: default;
    opacity: 0.7;
  }
  @media (prefers-reduced-motion: reduce) {
    button {
      transition: none;
    }
  }
`;

/**
 * Quick replies as one real choice (CHAT-A10-F04): a `role="group"` named by the question,
 * roving tabindex, arrow/Home/End keys. Independent of the composer, so it works while the
 * composer is disabled; the chosen option stays visible.
 * @tag war-chat-quick-replies
 * @attr question - Group name and visible question.
 * @attr value - The chosen option value; once set, the other options are inert.
 * @attr focus-on-show - Moves focus to the first option when it renders. Hosts set it after a user-initiated send.
 * @fires war-chat-quick-reply - `{value, label, index}` when an option is chosen.
 * @csspart question
 * @csspart options
 * @csspart option
 */
export class WarChatQuickReplies extends WarElement {
  static override styles = [WarElement.styles, styles];
  static override properties = {
    question: { type: String },
    options: { attribute: false },
    value: { type: String, reflect: true },
    focusOnShow: { type: Boolean, attribute: 'focus-on-show' },
  };
  declare question: string;
  declare options: (string | WarChatQuickReply)[];
  declare value: string;
  declare focusOnShow: boolean;
  #active = 0;

  constructor() {
    super();
    this.question = '';
    this.options = [];
    this.value = '';
    this.focusOnShow = false;
  }

  get #items(): Required<WarChatQuickReply>[] {
    return this.options.map((o) =>
      typeof o === 'string'
        ? { value: o, label: o }
        : { value: o.value, label: o.label ?? o.value },
    );
  }

  /** Focuses the chosen option, or the first one. */
  focusFirst(): boolean {
    const buttons = this.#buttons();
    const target =
      buttons[
        Math.max(
          0,
          this.#items.findIndex((o) => o.value === this.value),
        )
      ] ?? buttons[0];
    target?.focus();
    return !!target;
  }

  #buttons(): HTMLButtonElement[] {
    return [...(this.shadowRoot?.querySelectorAll('button') ?? [])];
  }

  protected override firstUpdated(): void {
    if (this.focusOnShow && this.#items.length) this.focusFirst();
  }

  #choose(index: number) {
    const item = this.#items[index];
    if (!item || this.value) return;
    this.#active = index;
    this.value = item.value;
    this.emit('chat-quick-reply', { ...item, index });
  }

  #onKey = (event: KeyboardEvent) => {
    const buttons = this.#buttons();
    const at = buttons.indexOf(
      deepActiveElement(this.shadowRoot!) as HTMLButtonElement,
    );
    const from = at >= 0 ? at : this.#active;
    const last = buttons.length - 1;
    let next = from;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        next = from >= last ? 0 : from + 1;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        next = from <= 0 ? last : from - 1;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = last;
        break;
      default:
        return;
    }
    event.preventDefault();
    this.#active = next;
    this.requestUpdate();
    void this.updateComplete.then(() => buttons[next]?.focus());
  };

  protected override render() {
    const items = this.#items;
    const answered = !!this.value;
    const chosen = items.findIndex((o) => o.value === this.value);
    const rover =
      answered && chosen >= 0
        ? chosen
        : Math.min(this.#active, items.length - 1);
    return html`${
        this.question
          ? html`<p part="question" id="q">${this.question}</p>`
          : nothing
      }
      <div
        part="options"
        role="group"
        aria-labelledby=${this.question ? 'q' : nothing}
        @keydown=${this.#onKey}
      >
        ${items.map(
          (o, i) =>
            html`<button
              type="button"
              part="option"
              tabindex=${i === rover ? '0' : '-1'}
              aria-pressed=${o.value === this.value ? 'true' : 'false'}
              aria-disabled=${answered && o.value !== this.value ? 'true' : nothing}
              @click=${() => this.#choose(i)}
            >
              ${o.label}
            </button>`,
        )}
      </div>`;
  }
}

defineWarElement('chat-quick-replies', WarChatQuickReplies);

declare global {
  interface HTMLElementTagNameMap {
    'war-chat-quick-replies': WarChatQuickReplies;
  }
}
