import { WarChatExtra } from './base.js';
import { css, nothing, html } from 'lit';
import { filterMenu } from './core.js';

export interface WarChatMenuItem {
  id: string;
  label: string;
  description?: string;
}


/**
 * Slash command and mention menu (CHAT-A05-F09). Feed it the text and caret of the composer.
 * @tag war-chat-menu
 * @attr trigger - Active trigger character, set from the text.
 * @fires war-chat-menu-select - `detail: { item, trigger, start, end }`.
 * @csspart list - The listbox.
 * @csspart item - One option.
 * @csspart empty - The "no matches" row.
 */
export class WarChatMenu extends WarChatExtra {
  static override styles = [
    WarChatExtra.styles,
    css`
      :host {
        display: block;
      }
      ul {
        margin: 0;
        padding: var(--war-space-xs, 0.25rem);
        list-style: none;
        background: var(--war-color-surface);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-md, 0.5rem);
        max-block-size: 12rem;
        overflow-y: auto;
      }
      [role='option'] {
        padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
        border-radius: var(--war-radius-sm, 0.375rem);
        cursor: pointer;
      }
      [role='option'][aria-selected='true'] {
        background: var(--war-color-primary-container, var(--war-color-surface-variant));
      }
      small {
        color: var(--war-color-on-surface-muted);
      }
    `,
  ];
  static override properties = {
    ...WarChatExtra.properties,
    text: { type: String },
    caret: { type: Number },
    commands: { attribute: false },
    mentions: { attribute: false },
    active: { state: true },
  };
  declare text: string;
  declare caret: number;
  declare commands: WarChatMenuItem[];
  declare mentions: WarChatMenuItem[];
  declare active: number;

  constructor() {
    super();
    this.text = '';
    this.caret = 0;
    this.commands = [];
    this.mentions = [];
    this.active = 0;
  }

  private match() {
    const head = this.text.slice(0, this.caret || this.text.length);
    const m = /(?:^|\s)([/@])([^\s]*)$/.exec(head);
    if (!m) return null;
    const trigger = m[1]!;
    const start = head.length - m[0].trimStart().length;
    const source = trigger === '/' ? this.commands : this.mentions;
    return { trigger, start, items: filterMenu(source, m[2]!), end: head.length };
  }

  /** Moves the highlight (`ArrowDown`, `ArrowUp`) or picks (`Enter`, `Tab`); returns true when handled. */
  handleKey(key: string): boolean {
    const m = this.match();
    if (!m) return false;
    if (key === 'ArrowDown') this.active = (this.active + 1) % Math.max(m.items.length, 1);
    else if (key === 'ArrowUp')
      this.active = (this.active - 1 + m.items.length) % Math.max(m.items.length, 1);
    else if ((key === 'Enter' || key === 'Tab') && m.items[this.active]) this.pick(m.items[this.active]!);
    else return false;
    return true;
  }

  private pick(item: WarChatMenuItem): void {
    const m = this.match();
    if (!m) return;
    this.emit('chat-menu-select', { item, trigger: m.trigger, start: m.start, end: m.end });
    this.active = 0;
  }

  protected override render() {
    const m = this.match();
    if (!m) return nothing;
    return html`<ul part="list" role="listbox" aria-label=${m.trigger === '/' ? this.t.commands : this.t.mentions}>
      ${m.items.length
        ? m.items.map(
            (item, i) => html`<li
              part="item"
              role="option"
              aria-selected=${i === this.active ? 'true' : 'false'}
              @mousedown=${(e: Event) => e.preventDefault()}
              @click=${() => this.pick(item)}
            >
              ${item.label}
              ${item.description ? html`<small>${item.description}</small>` : nothing}
            </li>`,
          )
        : html`<li part="empty" role="option" aria-disabled="true">${this.t.noMatches}</li>`}
    </ul>`;
  }
}
