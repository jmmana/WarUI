import { html, css, nothing } from 'lit';
import { defineWarElement } from '../../../base/registration.js';
import { WarElement } from '../../../base/war-element.js';
import { resolveChatMotion, type WarChatMotion } from '../war-chat-typing-indicator.js';

/** Minimum gap between two screen-reader announcements of the activity text. */
export const ACTIVITY_ANNOUNCE_GAP_MS = 2000;

/**
 * Rotating one-line activity text with a shimmer sweep (CHAT-A02-F04).
 * A new text slides in while the old one slides out; at most two lines exist at any time.
 * @tag war-chat-activity
 * @attr activity - The current activity; an empty string clears the line.
 * @attr shimmer - Shimmer sweep, on by default.
 * @attr motion - `auto | full | reduced | none`.
 * @cssprop --war-chat-shimmer-duration - Duration of one shimmer sweep.
 * @csspart line - One activity line.
 * @event war-chat-activity-change - Fired when the text changes; detail `{ activity, previous }`.
 */
export class WarChatActivity extends WarElement {
  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: block;
        position: relative;
        overflow: hidden;
        min-block-size: 1.5em;
        white-space: nowrap;
      }
      [part='line'] {
        display: block;
        overflow: hidden;
        text-overflow: ellipsis;
        color: var(--war-color-text-muted, inherit);
        animation: enter calc(200ms * var(--war-chat-motion-scale, 1)) ease-out;
      }
      [part='line'][data-leaving] {
        position: absolute;
        inset-inline: 0;
        inset-block-start: 0;
        animation: leave calc(200ms * var(--war-chat-motion-scale, 1)) ease-in forwards;
      }
      :host([shimmer]) [part='line']:not([data-leaving]) {
        background: linear-gradient(
          90deg,
          currentcolor 40%,
          var(--war-color-text, currentcolor) 50%,
          currentcolor 60%
        );
        background-size: 250% 100%;
        -webkit-background-clip: text;
        background-clip: text;
        animation:
          enter calc(200ms * var(--war-chat-motion-scale, 1)) ease-out,
          shimmer var(--war-chat-shimmer-duration, 1.8s) linear infinite;
      }
      :host([data-motion='reduced']) [part='line'] {
        animation: fade 100ms linear;
      }
      :host([data-motion='reduced'][shimmer]) [part='line']:not([data-leaving]) {
        animation: fade 100ms linear;
        background: none;
      }
      :host([data-motion='none']) [part='line'],
      :host([data-motion='none'][shimmer]) [part='line']:not([data-leaving]) {
        animation: none;
        background: none;
      }
      :host([data-motion='none']) [part='line'][data-leaving] {
        display: none;
      }
      [part='announcer'] {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
      @keyframes enter {
        from { transform: translateY(100%); opacity: 0; }
      }
      @keyframes leave {
        to { transform: translateY(-100%); opacity: 0; }
      }
      @keyframes fade {
        from { opacity: 0; }
      }
      @keyframes shimmer {
        from { background-position: 100% 0; }
        to { background-position: -100% 0; }
      }
    `,
  ];
  static override properties = {
    activity: { type: String, reflect: true },
    shimmer: { type: Boolean, reflect: true },
    motion: { reflect: true },
    announcement: { state: true },
  };
  declare activity: string;
  declare shimmer: boolean;
  declare motion: WarChatMotion;
  declare announcement: string;
  /** The line that is sliding out, if any. */
  private leaving = '';
  private leaveTimer: ReturnType<typeof setTimeout> | undefined;
  private lastAnnounce = Number.NEGATIVE_INFINITY;
  private announceTimer: ReturnType<typeof setTimeout> | undefined;
  private shown = '';

  constructor() {
    super();
    this.activity = '';
    this.shimmer = true;
    this.motion = 'auto';
    this.announcement = '';
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this.leaveTimer);
    clearTimeout(this.announceTimer);
  }

  protected override willUpdate(): void {
    const level = resolveChatMotion(this.motion);
    this.setAttribute('data-motion', level);
    const next = this.activity ?? '';
    if (next === this.shown) return;
    const previous = this.shown;
    // Latest wins: a still-leaving line is dropped, so two lines is the maximum.
    this.leaving = level === 'none' ? '' : previous;
    this.shown = next;
    clearTimeout(this.leaveTimer);
    if (this.leaving)
      this.leaveTimer = setTimeout(() => {
        this.leaving = '';
        this.requestUpdate();
      }, 200);
    this.dispatchEvent(
      new CustomEvent('war-chat-activity-change', {
        bubbles: true,
        composed: true,
        detail: { activity: next, previous },
      }),
    );
    this.announce(next);
  }

  private announce(text: string): void {
    clearTimeout(this.announceTimer);
    if (!text) {
      this.announcement = '';
      return;
    }
    const wait = Math.max(0, this.lastAnnounce + ACTIVITY_ANNOUNCE_GAP_MS - Date.now());
    const say = () => {
      this.lastAnnounce = Date.now();
      this.announcement = this.shown;
    };
    if (wait === 0) say();
    else this.announceTimer = setTimeout(say, wait);
  }

  protected override render() {
    return html`${this.leaving
      ? html`<span part="line" data-leaving aria-hidden="true">${this.leaving}</span>`
      : nothing}${this.shown
      ? html`<span part="line" title=${this.shown}>${this.shown}</span>`
      : nothing}<span part="announcer" role="status" aria-live="polite">${this.announcement}</span>`;
  }
}

defineWarElement('chat-activity', WarChatActivity);
