import { html } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { chatMessages } from './chat-messages.js';
import { indicatorStyles } from './chat-styles.js';

export type WarChatIndicatorVariant =
  'dots' | 'pulse' | 'wave' | 'bars' | 'ring';
export type WarChatMotion = 'auto' | 'full' | 'reduced' | 'none';

/** Resolves `auto` against the user's reduced-motion preference. */
export function resolveChatMotion(
  motion: WarChatMotion,
): 'full' | 'reduced' | 'none' {
  if (motion === 'full' || motion === 'reduced' || motion === 'none')
    return motion;
  const reduce =
    typeof matchMedia === 'function' &&
    matchMedia('(prefers-reduced-motion: reduce)').matches;
  return reduce ? 'reduced' : 'full';
}

/**
 * Three-dot typing indicator (CHAT-A02-F01).
 * @tag war-chat-typing-indicator
 * @attr {WarChatMotion} motion - `auto | full | reduced | none`.
 * @attr {WarChatIndicatorVariant} variant - `dots | pulse | wave | bars | ring`.
 * @attr label - Accessible name; defaults to the localized "Assistant is typing".
 * @csspart dot - One of the three dots.
 * @cssprop --war-chat-dot-size
 * @cssprop --war-chat-dot-color
 */
export class WarChatTypingIndicator extends WarElement {
  static override styles = [WarElement.styles, indicatorStyles];
  static override properties = {
    motion: { reflect: true },
    variant: { reflect: true },
    label: { type: String },
    locale: { type: String },
  };
  declare motion: WarChatMotion;
  declare variant: WarChatIndicatorVariant;
  declare label: string;
  declare locale: string;

  constructor() {
    super();
    this.motion = 'auto';
    this.variant = 'dots';
    this.label = '';
    this.locale = '';
  }

  protected override willUpdate(): void {
    this.setAttribute('data-motion', resolveChatMotion(this.motion));
  }

  protected override render() {
    const label =
      this.label ||
      chatMessages(
        this.locale || this.ownerDocument.documentElement.lang || 'en',
      ).typing;
    return html`<span part="track" role="status" aria-label=${label}
      ><span part="dot"></span><span part="dot"></span><span part="dot"></span
    ></span>`;
  }
}

defineWarElement('chat-typing-indicator', WarChatTypingIndicator);

declare global {
  interface HTMLElementTagNameMap {
    'war-chat-typing-indicator': WarChatTypingIndicator;
  }
}
