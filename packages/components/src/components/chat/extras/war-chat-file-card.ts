import { WarChatExtra, extraStyles } from './base.js';
import { css, html, nothing } from 'lit';
import { formatBytes } from './core.js';

/**
 * File card of a message: name, type and size with a download link (CHAT-A08-F05).
 * @tag war-chat-file-card
 * @attr name - File name.
 * @attr size - Size in bytes.
 * @attr type - MIME type.
 * @attr href - Download URL (only http, https, blob and relative URLs are used).
 * @csspart icon - The type badge.
 * @csspart name - File name.
 * @csspart meta - Type and size.
 * @csspart download - Download link.
 */
export class WarChatFileCard extends WarChatExtra {
  static override styles = [
    WarChatExtra.styles,
    extraStyles,
    css`
      :host {
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-md, 0.5rem);
        padding: var(--war-space-sm, 0.5rem);
      }
      [part='icon'] {
        font-weight: var(--war-font-weight-bold, 700);
        text-transform: uppercase;
        min-inline-size: 2.5rem;
        text-align: center;
      }
      [part='meta'] {
        color: var(--war-color-on-surface-muted);
        font-size: var(--war-font-size-sm, 0.875rem);
      }
      a {
        color: var(--war-color-primary);
      }
    `,
  ];
  static override properties = {
    ...WarChatExtra.properties,
    name: { type: String },
    size: { type: Number },
    type: { type: String },
    href: { type: String },
  };
  declare name: string;
  declare size: number;
  declare type: string;
  declare href: string;

  constructor() {
    super();
    this.name = '';
    this.size = 0;
    this.type = '';
    this.href = '';
  }

  private get safeHref(): string {
    return /^(https?:|blob:|\/|\.|#)/i.test(this.href) ? this.href : '';
  }

  protected override render() {
    const ext = this.name.includes('.') ? this.name.split('.').pop()! : this.type.split('/').pop() ?? '';
    return html`<span part="icon" aria-hidden="true">${ext.slice(0, 4)}</span>
      <span
        ><span part="name">${this.name}</span><br /><span part="meta"
          >${this.type} ${this.size ? formatBytes(this.size, this.tongue) : ''}</span
        ></span
      >
      ${this.safeHref
        ? html`<a
            part="download"
            href=${this.safeHref}
            download=${this.name}
            rel="noopener noreferrer"
            >${this.t.download}<span class="sr-only"> ${this.name}</span></a
          >`
        : nothing}`;
  }
}
