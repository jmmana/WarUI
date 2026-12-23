import { WarChatExtra } from './base.js';
import { css, html, nothing } from 'lit';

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
