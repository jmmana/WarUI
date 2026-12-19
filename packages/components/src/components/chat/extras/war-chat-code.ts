import { WarChatExtra } from './base.js';
import { css, html } from 'lit';
import { highlightChatCode } from './core.js';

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
