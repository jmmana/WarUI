import { WarChatExtra } from './base.js';
import { css, html } from 'lit';
import { normalizeProgress } from './core.js';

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
