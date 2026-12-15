import { html, css, nothing } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarWindow } from './war-window.js';
import { windows } from './window-manager.js';
import { en as windowEnglish } from '@warlockcode/warui-core/i18n/messages/window';
import { registerMessages } from '../../base/messages.js';

registerMessages('window', 'en', windowEnglish);

/**
 * Bar with one entry per open `war-window`, and an optional keyboard switcher.
 * @tag war-window-taskbar
 */
export class WarWindowTaskbar extends WarElement {
  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: block;
      }
      ul {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px;
        margin: 0;
        padding: 4px;
        list-style: none;
      }
      button {
        min-block-size: 32px;
        padding: 4px 10px;
        border: 1px solid
          color-mix(in srgb, var(--war-color-on-surface) 25%, transparent);
        border-radius: 4px;
        background: var(--war-color-surface);
        color: inherit;
        font: inherit;
        cursor: pointer;
      }
      button[aria-current='true'] {
        border-width: 2px;
        font-weight: 600;
      }
      button[data-minimized] {
        font-style: italic;
      }
      .switcher {
        position: fixed;
        inset-block-start: 30%;
        inset-inline-start: 50%;
        translate: -50% 0;
        z-index: 9000;
        display: grid;
        gap: 4px;
        min-inline-size: 16rem;
        padding: 12px;
        border-radius: 8px;
        background: var(--war-color-surface);
        border: 2px solid var(--war-color-focus-ring);
      }
    `,
  ];

  static override properties = {
    switcher: { type: Boolean },
    sort: {},
    short: { type: Number },
    maxEntries: { type: Number, attribute: 'max-entries' },
    shortcut: {},
  };

  /** Enables the window switcher (`shortcut`, default Ctrl+`). */
  declare switcher: boolean;
  /** `KeyboardEvent.code` pressed with Ctrl to open the switcher. */
  declare shortcut: string;

  /** `opened` keeps opening order; `name` sorts by the locale's rules. */
  declare sort: 'opened' | 'name';
  /** Longest title shown before it is abbreviated; 0 shows it whole. */
  declare short: number;

  /** Entries drawn before the rest collapse into "+N"; 0 draws all. */
  declare maxEntries: number;
  private expanded = false;

  private abbreviate(text: string): string {
    if (!this.short) return text;
    const letters = [...new Intl.Segmenter(this.i18n.locale).segment(text)].map(
      (part) => part.segment,
    );
    return letters.length > this.short
      ? `${letters.slice(0, this.short - 1).join('')}\u2026`
      : text;
  }

  private readonly i18n = new LocalizeController(this);
  private selected = -1;

  constructor() {
    super();
    this.switcher = false;
    this.shortcut = 'Backquote';
    this.sort = 'opened';
    this.short = 0;
    this.maxEntries = 0;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const refresh = (): void => void this.requestUpdate();
    windows.addEventListener('change', refresh);
    const document = this.ownerDocument;
    document.addEventListener('keydown', this.onKeydown);
    document.addEventListener('keyup', this.onKeyup);
    this.disposables.add(() => {
      windows.removeEventListener('change', refresh);
      document.removeEventListener('keydown', this.onKeydown);
      document.removeEventListener('keyup', this.onKeyup);
    });
  }

  /** Opens the switcher, or moves the selection when it is already open. */
  cycle(by: 1 | -1 = 1): void {
    const count = windows.order().length;
    if (!count) return;
    const from = this.selected < 0 ? 0 : this.selected;
    this.selected = (from + by + count) % count;
    this.requestUpdate();
  }

  /** Activates the selected window and closes the switcher. */
  choose(index = this.selected): void {
    const window = windows.order()[index];
    this.selected = -1;
    this.requestUpdate();
    if (window) this.activate(window);
  }

  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (!this.switcher) return;
    if (event.ctrlKey && event.code === this.shortcut) {
      event.preventDefault();
      this.cycle(event.shiftKey ? -1 : 1);
    } else if (this.selected >= 0 && event.key === 'Escape') {
      this.selected = -1;
      this.requestUpdate();
    } else if (this.selected >= 0 && event.key === 'Enter') {
      event.preventDefault();
      this.choose();
    }
  };

  private readonly onKeyup = (event: KeyboardEvent): void => {
    if (event.key === 'Control' && this.selected >= 0) this.choose();
  };

  private activate(window: WarWindow): void {
    if (window.windowState === 'minimized') window.restore('user');
    if (window.group) window.select();
    window.focus();
  }

  override render() {
    const open = windows.getWindows(true);
    if (this.sort === 'name') {
      const collator = new Intl.Collator(this.i18n.locale, { numeric: true });
      open.sort((a, b) => collator.compare(a.heading, b.heading));
    }
    const order = windows.order();
    const limit =
      this.maxEntries > 0 && !this.expanded ? this.maxEntries : open.length;
    const hidden = open.length - Math.min(limit, open.length);
    return html`<nav aria-label=${this.i18n.message('windowTaskbar')}>
        <ul>
          <li><span part="count">${open.length}</span></li>
          ${open.slice(0, limit).map(
            (window, index) =>
              html`<li>
                <button
                  type="button"
                  part="entry"
                  title=${window.subtitle || window.heading}
                  aria-posinset=${index + 1}
                  aria-setsize=${open.length}
                  aria-current=${window.active ? 'true' : 'false'}
                  ?data-minimized=${window.windowState === 'minimized'}
                  @click=${() => this.activate(window)}
                >
                  ${window.icon}
                  <bdi>${this.abbreviate(window.heading || window.id)}</bdi>
                  ${
                    window.windowState === 'minimized'
                      ? `(${window.text('windowStateMinimized')})`
                      : ''
                  }
                  ${window.badge ? `(${window.badge})` : ''}
                  ${window.hasAttribute('data-flash') ? '!' : ''}
                </button>
              </li>`,
          )}
          ${
            hidden || this.expanded
              ? html`<li>
                  <button
                    type="button"
                    part="more"
                    aria-expanded=${this.expanded ? 'true' : 'false'}
                    @click=${() => {
                      this.expanded = !this.expanded;
                      this.requestUpdate();
                    }}
                  >
                    ${hidden ? `+${hidden}` : '\u2212'}
                  </button>
                </li>`
              : nothing
          }
        </ul>
      </nav>
      ${
        this.selected >= 0
          ? html`<div
              class="switcher"
              role="listbox"
              aria-label=${this.i18n.message('windowSwitcher')}
            >
              ${order.map(
                (window, index) =>
                  html`<button
                    type="button"
                    role="option"
                    aria-selected=${index === this.selected ? 'true' : 'false'}
                    aria-current=${index === this.selected ? 'true' : 'false'}
                    @click=${() => this.choose(index)}
                  >
                    ${window.icon} ${window.heading || window.id}
                    <small>${window.subtitle}</small>
                  </button>`,
              )}
            </div>`
          : nothing
      }`;
  }
}

defineWarElement('window-taskbar', WarWindowTaskbar);

declare global {
  interface HTMLElementTagNameMap {
    'war-window-taskbar': WarWindowTaskbar;
  }
}
