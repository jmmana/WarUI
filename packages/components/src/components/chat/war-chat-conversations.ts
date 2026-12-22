import { extraMessages } from './extras/i18n.js';
import { css, html, nothing } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';

export interface WarChatConversation {
  id: string;
  title: string;
  subtitle?: string;
}

const styles = css`
  :host {
    display: block;
    color: var(--war-color-on-surface, inherit);
  }
  [part='new'],
  [part='item'] {
    font: inherit;
    inline-size: 100%;
    text-align: start;
    cursor: pointer;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--war-space-sm, 0.5rem);
    padding: var(--war-space-sm, 0.5rem) var(--war-space-md, 1rem);
    border: 0;
    border-radius: var(--war-radius-md, 0.5rem);
    color: inherit;
    background: transparent;
  }
  :host([compact]) [part='new'],
  :host([compact]) [part='item'] {
    padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
  }
  :host([compact]) [part='subtitle'] {
    display: none;
  }
  [part='new'] {
    border: 1px dashed var(--war-color-border, currentColor);
  }
  [part='item']:hover,
  [part='new']:hover {
    background: var(--war-color-surface-hover, transparent);
  }
  [part='item'][aria-current='true'] {
    background: var(
      --war-color-surface-selected,
      var(--war-color-surface-hover, transparent)
    );
    font-weight: 600;
  }
  button:focus-visible {
    outline: 2px solid var(--war-color-focus-ring, currentColor);
    outline-offset: -2px;
  }
  ul {
    list-style: none;
    margin: var(--war-space-xs, 0.25rem) 0 0;
    padding: 0;
  }
  [part='subtitle'] {
    display: block;
    color: var(--war-color-on-surface-muted, inherit);
  }
  kbd {
    font: inherit;
    color: var(--war-color-on-surface-muted, inherit);
  }
  [part='state'] {
    margin: var(--war-space-sm, 0.5rem) 0 0;
    padding: var(--war-space-sm, 0.5rem);
    color: var(--war-color-on-surface-muted, inherit);
  }
`;

const isMac = () =>
  typeof navigator !== 'undefined' &&
  /mac|iphone|ipad/i.test(navigator.platform ?? '');

/**
 * Conversation list (CHAT-A10-F06) with loading, error and empty states, a New chat item with a
 * Ctrl/Cmd+K hint, and a `compact` variant for sheets and drawers on narrow screens.
 * @tag war-chat-conversations
 * @attr compact - Compact layout; the host sets it, for example from a media query.
 * @attr selected - Id of the current conversation.
 * @attr loading - Shows the loading state.
 * @attr error - Error text; shows the error state.
 * @attr shortcut - Enables the document-level Ctrl/Cmd+K shortcut (default on; set `shortcut="off"` to disable).
 * @slot loading - Loading state; defaults to "Loading conversations".
 * @slot error - Error state; defaults to the error text.
 * @slot empty - Empty state; defaults to "No conversations yet".
 * @fires war-chat-new - New chat requested.
 * @fires war-chat-conversation-select - `{id}` of the chosen conversation.
 * @csspart new
 * @csspart item
 * @csspart state
 */
export class WarChatConversations extends WarElement {
  static override styles = [WarElement.styles, styles];
  static override properties = {
    items: { attribute: false },
    selected: { type: String, reflect: true },
    loading: { type: Boolean, reflect: true },
    error: { type: String, reflect: true },
    compact: { type: Boolean, reflect: true },
    shortcut: { type: String },
    newLabel: { type: String, attribute: 'new-label' },
  };
  declare items: WarChatConversation[];
  declare selected: string;
  declare loading: boolean;
  declare error: string;
  declare compact: boolean;
  declare shortcut: string;
  declare newLabel: string;

  constructor() {
    super();
    this.items = [];
    this.selected = '';
    this.loading = false;
    this.error = '';
    this.compact = false;
    this.shortcut = 'on';
    this.newLabel = 'New chat';
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const doc = this.ownerDocument;
    doc.addEventListener('keydown', this.#onKey);
    this.disposables.add(() => doc.removeEventListener('keydown', this.#onKey));
  }

  #onKey = (event: KeyboardEvent) => {
    if (this.shortcut === 'off' || event.defaultPrevented) return;
    if (event.key.toLowerCase() !== 'k' || !(event.ctrlKey || event.metaKey))
      return;
    // Shortcut is page-wide; the composed path lets it work when this element sits in a shadow root.
    if (!event.composedPath().includes(this) && !this.isConnected) return;
    event.preventDefault();
    this.#new();
  };

  #new() {
    this.emit('chat-new', {});
  }

  /** Marks the chosen conversation and tells the host. */
  #handleSelect(id: string) {
    this.selected = id;
    this.emit('chat-conversation-select', { id });
  }

  protected override render() {
    const lang = this.lang || this.ownerDocument.documentElement.lang || 'en';
    const t = { ...extraMessages('en'), ...extraMessages(lang) };
    const hint = isMac() ? '⌘K' : 'Ctrl+K';
    return html`<button type="button" part="new" @click=${() => this.#new()}>
        <span>${this.newLabel === 'New chat' ? t.newChat : this.newLabel}</span
        >${
          this.shortcut === 'off'
            ? nothing
            : html`<kbd aria-hidden="true">${hint}</kbd>`
        }
      </button>
      ${
        this.loading
          ? html`<div part="state" role="status">
              <slot name="loading">${t.loadingConversations}</slot>
            </div>`
          : this.error
            ? html`<div part="state" role="alert">
                <slot name="error">${this.error}</slot>
              </div>`
            : this.items.length === 0
              ? html`<div part="state">
                  <slot name="empty">${t.noConversations}</slot>
                </div>`
              : html`<ul>
                  ${this.items.map(
                    (c) =>
                      html`<li>
                        <button
                          type="button"
                          part="item"
                          aria-current=${c.id === this.selected ? 'true' : nothing}
                          @click=${() => this.#handleSelect(c.id)}
                        >
                          <span
                            >${c.title}${
                              c.subtitle
                                ? html`<span part="subtitle"
                                    >${c.subtitle}</span
                                  >`
                                : nothing
                            }</span
                          >
                        </button>
                      </li>`,
                  )}
                </ul>`
      }`;
  }
}

defineWarElement('chat-conversations', WarChatConversations);

declare global {
  interface HTMLElementTagNameMap {
    'war-chat-conversations': WarChatConversations;
  }
}
