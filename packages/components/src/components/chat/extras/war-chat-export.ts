import { WarChatExtra, extraStyles } from './base.js';
import { type ChatExportFormat, exportConversation } from './core.js';
import type { ChatMessage } from '../chat-core.js';
import { html } from 'lit';

/**
 * Downloads or hands over the serialized conversation (CHAT-A06-F10).
 * @tag war-chat-export
 * @attr format - `markdown`, `json`, `text` or `html`.
 * @fires war-chat-export - Cancelable; `detail: { format, content, filename }`. When not canceled the file is downloaded.
 * @csspart button - The export button.
 */
export class WarChatExport extends WarChatExtra {
  static override styles = [WarChatExtra.styles, extraStyles];
  static override properties = {
    ...WarChatExtra.properties,
    format: { type: String },
    messages: { attribute: false },
    filename: { type: String },
  };
  declare format: ChatExportFormat;
  declare messages: ChatMessage[];
  declare filename: string;

  constructor() {
    super();
    this.format = 'markdown';
    this.messages = [];
    this.filename = 'conversation';
  }

  run(): string {
    const { you: user, assistant, system } = this.t;
    const content = exportConversation(this.messages, this.format, { names: { user, assistant, system } });
    const ext = { markdown: 'md', json: 'json', text: 'txt', html: 'html' }[this.format];
    const filename = `${this.filename}.${ext}`;
    const go = this.emit(
      'chat-export',
      { format: this.format, content, filename },
      { cancelable: true },
    );
    if (go && typeof URL.createObjectURL === 'function') {
      const url = URL.createObjectURL(new Blob([content]));
      const a = this.ownerDocument.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    }
    return content;
  }

  protected override render() {
    return html`<button part="button" type="button" @click=${() => this.run()}>
      ${this.t.exportChat}
    </button>`;
  }
}
