import { html, css, nothing, type PropertyValues } from 'lit';
import { defineWarElement } from '../../../base/registration.js';
import { WarChatExtra } from './base.js';

export type WarChatDisplayMode = 'inline' | 'popup' | 'panel' | 'fullscreen';
export const chatDisplayModes: readonly WarChatDisplayMode[] = ['inline', 'popup', 'panel', 'fullscreen'];

/**
 * Shows the slotted chat inline, in a popup with a launcher button, in a side panel or full screen (CHAT-A10-F07).
 * The chat stays mounted across modes, so the conversation and scroll position survive. The chat itself has no
 * fixed positioning; every mode is composition around it.
 * @tag war-chat-launcher
 * @attr mode - `inline | popup | panel | fullscreen`.
 * @attr open - Whether the chat is visible (not used by `inline`).
 * @attr label - Accessible name of the launcher and the dialog.
 * @slot - The `war-chat` element.
 * @csspart button - The launcher button.
 * @csspart badge - The unread badge.
 * @csspart dialog - The container of the chat.
 * @event war-chat-open-change - Fired when `open` changes; detail `{ open }`.
 */
export class WarChatLauncher extends WarChatExtra {
  static override styles = [
    WarChatExtra.styles,
    css`
      :host { display: contents; }
      [part='button'] {
        position: fixed;
        inset-block-end: var(--war-space-md, 1rem);
        inset-inline-end: var(--war-space-md, 1rem);
        padding: var(--war-space-sm, 0.5rem) var(--war-space-md, 1rem);
        border-radius: 999px;
        border: 0;
        cursor: pointer;
        font: inherit;
        background: var(--war-color-primary);
        color: var(--war-color-on-primary, var(--war-color-surface));
      }
      [part='badge'] {
        position: absolute;
        inset-block-start: -0.25rem;
        inset-inline-end: -0.25rem;
        min-inline-size: 1.25rem;
        border-radius: 999px;
        text-align: center;
        font-size: 0.75rem;
        background: var(--war-color-error);
        color: var(--war-color-on-error, var(--war-color-surface));
      }
      [part='dialog'] {
        background: var(--war-color-surface);
        color: var(--war-color-text);
        border: 1px solid var(--war-color-border);
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      [part='dialog'][hidden] { display: none; }
      :host([mode='popup']) [part='dialog'] {
        position: fixed;
        inset-block-end: 4.5rem;
        inset-inline-end: var(--war-space-md, 1rem);
        inline-size: min(26rem, 100vw);
        block-size: min(36rem, 80vh);
        border-radius: var(--war-radius-lg, 0.75rem);
      }
      :host([mode='panel']) [part='dialog'] {
        position: fixed;
        inset-block: 0;
        inset-inline-end: 0;
        inline-size: min(28rem, 100vw);
      }
      :host([mode='fullscreen']) [part='dialog'] {
        position: fixed;
        inset: 0;
      }
      @media (max-width: 40em) {
        :host([mode='popup']) [part='dialog'],
        :host([mode='panel']) [part='dialog'] {
          inset: 0;
          inline-size: auto;
          block-size: auto;
          border-radius: 0;
        }
      }
      ::slotted(*) { flex: 1; min-block-size: 0; }
    `,
  ];
  static override properties = {
    ...WarChatExtra.properties,
    mode: { reflect: true },
    open: { type: Boolean, reflect: true },
    label: { type: String },
    unread: { type: Number, reflect: true },
  };
  declare mode: WarChatDisplayMode;
  declare open: boolean;
  declare label: string;
  declare unread: number;
  private seen = new Set<string>();
  private primed = false;

  constructor() {
    super();
    this.mode = 'popup';
    this.open = false;
    this.label = 'Chat';
    this.unread = 0;
  }

  /** `inline` has no launcher: the chat is always shown. */
  private get always(): boolean {
    return this.mode === 'inline';
  }

  private get chat(): (HTMLElement & { focusComposer?: () => boolean }) | null {
    return this.querySelector('war-chat');
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('war-chat-messages-change', this.onMessages as EventListener);
    this.addEventListener('keydown', this.onKey);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('war-chat-messages-change', this.onMessages as EventListener);
    this.removeEventListener('keydown', this.onKey);
  }

  /** Counts new assistant messages that arrive while the chat is closed. */
  private readonly onMessages = (e: CustomEvent<{ messages?: { id: string; role: string }[] }>): void => {
    const list = e.detail?.messages ?? [];
    for (const m of list) {
      if (this.seen.has(m.id)) continue;
      this.seen.add(m.id);
      if (this.primed && m.role === 'assistant' && !this.open && !this.always) this.unread += 1;
    }
    this.primed = true;
  };

  private readonly onKey = (e: KeyboardEvent): void => {
    if (e.key === 'Escape' && this.open && !this.always) {
      e.stopPropagation();
      this.setOpen(false);
    }
  };

  /** Opens or closes the chat and fires `war-chat-open-change`. */
  setOpen(open: boolean): void {
    if (this.open === open) return;
    this.open = open;
    this.dispatchEvent(
      new CustomEvent('war-chat-open-change', { bubbles: true, composed: true, detail: { open } }),
    );
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (!changed.has('open') || changed.get('open') === undefined) return;
    if (this.open) {
      this.unread = 0;
      const chat = this.chat;
      if (!chat?.focusComposer?.()) chat?.focus();
    } else {
      this.shadowRoot?.querySelector<HTMLElement>('[part="button"]')?.focus();
    }
  }

  protected override render() {
    const shown = this.always || this.open;
    return html`${this.always
        ? nothing
        : html`<button
            type="button"
            part="button"
            aria-expanded=${String(this.open)}
            aria-haspopup="dialog"
            @click=${() => this.setOpen(!this.open)}
          >
            ${this.label}${this.unread
              ? html`<span part="badge" aria-label=${this.f(this.t.unreadCount, { count: this.unread })}>${this.unread}</span>`
              : nothing}
          </button>`}
      <div
        part="dialog"
        role=${this.always ? 'group' : 'dialog'}
        aria-modal=${this.always ? nothing : 'false'}
        aria-label=${this.label}
        ?hidden=${!shown}
      >
        <slot></slot>
      </div>`;
  }
}

defineWarElement('chat-launcher', WarChatLauncher);
