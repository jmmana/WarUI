import { html, nothing } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import '../copy-button/war-copy-button.js';
import { chatMessages } from './chat-messages.js';
import type { WarChatMessages } from './chat-messages.js';
import { codeBlockStyles } from './chat-styles.js';

/**
 * Standalone code block (CHAT-A04-F04, A04-F06): usable outside messages.
 * @tag war-chat-code-block
 * @attr code - Displayed text.
 * @attr value - Text copied; defaults to `code` (it may differ, for example unformatted SQL).
 * @attr language - Label shown when there is no `header` slot content.
 * @attr open - Whether the code is visible; controlled by the host.
 * @attr collapsible - Shows a toggle that fires `chat-code-toggle`; the host decides by setting `open`.
 * @slot header - Replaces the language label (badges, origin, filters).
 * @fires chat-code-toggle - Cancelable; detail `{ open }` is the requested state.
 * @fires chat-code-copy - Detail `{ text, language }`.
 * @csspart header
 * @csspart title
 * @csspart toggle
 * @csspart code
 */
export class WarChatCodeBlock extends WarElement {
  static override styles = [WarElement.styles, codeBlockStyles];
  static override properties = {
    code: { type: String },
    value: { type: String },
    language: { type: String },
    open: { type: Boolean, reflect: true },
    collapsible: { type: Boolean, reflect: true },
    strings: { attribute: false },
    locale: { type: String },
  };
  declare code: string;
  declare value: string | undefined;
  declare language: string;
  declare open: boolean;
  declare collapsible: boolean;
  declare strings: Partial<WarChatMessages>;
  declare locale: string;

  constructor() {
    super();
    this.code = '';
    this.value = undefined;
    this.language = '';
    this.open = true;
    this.collapsible = false;
    this.strings = {};
    this.locale = '';
  }

  #toggle = () => {
    this.emit('chat-code-toggle', { open: !this.open }, { cancelable: true });
  };

  protected override render() {
    const lang = this.locale || this.ownerDocument.documentElement.lang || 'en';
    const t = chatMessages(lang, this.strings);
    const bodyId = 'code-body';
    return html`<div part="header">
        <span part="title"
          ><slot name="header">${this.language || t.codeLabel}</slot></span
        >
        ${
          this.collapsible
            ? html`<button
                type="button"
                part="toggle"
                aria-expanded=${this.open ? 'true' : 'false'}
                aria-controls=${bodyId}
                @click=${this.#toggle}
              >
                ${this.open ? t.codeHide : t.codeShow}
              </button>`
            : nothing
        }
        <war-copy-button
          .value=${this.value ?? this.code}
          @war-copy-success=${() =>
            this.emit('chat-code-copy', {
              text: this.value ?? this.code,
              language: this.language,
            })}
          >${t.copy}</war-copy-button
        >
      </div>
      ${
        this.open || !this.collapsible
          ? html`<pre part="code" id=${bodyId}><code>${this.code}</code></pre>`
          : nothing
      }`;
  }
}

defineWarElement('chat-code-block', WarChatCodeBlock);

declare global {
  interface HTMLElementTagNameMap {
    'war-chat-code-block': WarChatCodeBlock;
  }
}
