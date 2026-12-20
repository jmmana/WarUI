import { WarChatExtra } from './base.js';
import { css, html } from 'lit';
import { renderChatMath } from './core.js';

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
