import { css, html, nothing, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { FocusRestoreController } from '../../controllers/focus-restore.js';
import { FocusTrapController } from '../../controllers/focus-trap.js';
import { LocalizeController } from '../../controllers/localize-controller.js';

export interface WarSidebarItem {
  id: string;
  label: string;
  href?: string;
  /** Section heading the item belongs to. */
  group?: string;
  /** Short text or emoji glyph; the `icon-{id}` slot replaces it. */
  icon?: string;
  image?: string;
  /** Rounds the image. */
  avatar?: boolean;
  /** Trailing text, for example "soon". */
  badge?: string;
  disabled?: boolean;
  hidden?: boolean;
}

export interface WarSidebarNavigateDetail {
  id: string;
  href: string | undefined;
  item: WarSidebarItem;
}

export interface WarSidebarToggleDetail {
  open: boolean;
  collapsed: boolean;
}

const safeUrl = (value: string | undefined): string | undefined => {
  if (!value) return undefined;
  const scheme = /^\s*([a-z][a-z\d+.-]*):/i.exec(value)?.[1]?.toLowerCase();
  return !scheme || ['http', 'https', 'mailto', 'tel'].includes(scheme)
    ? value
    : undefined;
};

/**
 * Side navigation with groups, icon-only collapse and an overlay mode for small screens.
 * @tag war-sidebar
 * @fires {CustomEvent<WarSidebarNavigateDetail>} war-navigate - Cancelable; cancel it to route in the application.
 * @fires {CustomEvent<WarSidebarToggleDetail>} war-toggle - The user collapsed, expanded or closed the sidebar.
 * @slot - `<a>` or `<button>` items with `data-id`, `data-group` and `data-icon`, used when `items` is not set.
 * @slot header - Header and brand area.
 * @slot footer - Footer and user area.
 * @csspart panel - The navigation landmark.
 * @csspart item - One link or button.
 * @csspart heading - A group heading.
 * @csspart backdrop - The overlay backdrop.
 * @cssprop --war-sidebar-width - Expanded width.
 */
export class WarSidebar extends WarElement {
  static override properties = {
    items: { attribute: false },
    label: { type: String },
    active: { type: String },
    currentPath: { type: String, attribute: 'current-path' },
    collapsible: { type: Boolean, reflect: true },
    collapsed: { type: Boolean, reflect: true },
    overlay: { type: Boolean, reflect: true },
    open: { type: Boolean, reflect: true },
    breakpoint: { type: Number },
    narrow: { state: true },
  };

  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: block;
        block-size: 100%;
      }
      :host([hidden]) {
        display: none;
      }
      nav {
        display: flex;
        flex-direction: column;
        block-size: 100%;
        inline-size: var(--war-sidebar-width, 16rem);
        gap: var(--war-space-sm);
        padding: var(--war-space-sm);
        overflow-y: auto;
        border-inline-end: 1px solid var(--war-color-border-subtle);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
      }
      nav[data-collapsed] {
        inline-size: 4rem;
        overflow: visible;
      }
      nav[data-overlay] {
        position: fixed;
        inset-block: 0;
        inset-inline-start: 0;
        z-index: var(--war-z-overlay, 1000);
      }
      nav[data-overlay]:not([data-open]) {
        display: none;
      }
      .backdrop {
        position: fixed;
        inset: 0;
        z-index: calc(var(--war-z-overlay, 1000) - 1);
        background: var(--war-color-on-surface);
        opacity: 0.4;
      }
      .list {
        flex: 1 0 auto;
      }
      ul {
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .heading {
        margin: var(--war-space-sm) 0 var(--war-space-xs);
        font-size: var(--war-font-size-sm);
        opacity: 0.8;
      }
      nav[data-collapsed] .heading,
      nav[data-collapsed] .text,
      nav[data-collapsed] .badge,
      nav[data-collapsed] slot[name='header'],
      nav[data-collapsed] slot[name='footer'] {
        display: none;
      }
      .item {
        position: relative;
        display: flex;
        align-items: center;
        gap: var(--war-space-sm);
        inline-size: 100%;
        min-block-size: var(--war-target-size, 2.75rem);
        padding-inline: var(--war-space-sm);
        border: 0;
        border-radius: var(--war-radius-sm);
        background: transparent;
        color: inherit;
        font: inherit;
        text-align: start;
        text-decoration: none;
        cursor: pointer;
      }
      .item[aria-current='page'] {
        background: var(--war-color-primary);
        color: var(--war-color-on-primary);
      }
      .item[aria-disabled='true'] {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .icon {
        display: inline-flex;
        flex: none;
        justify-content: center;
        inline-size: 1.5rem;
      }
      img {
        inline-size: 1.5rem;
        block-size: 1.5rem;
        object-fit: cover;
      }
      img[data-avatar] {
        border-radius: var(--war-radius-full);
      }
      .badge {
        margin-inline-start: auto;
        font-size: var(--war-font-size-sm);
      }
      .tooltip {
        display: none;
        position: absolute;
        inset-inline-start: 100%;
        z-index: 1;
        padding: var(--war-space-xs) var(--war-space-sm);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-sm);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        white-space: nowrap;
      }
      nav[data-collapsed] .item:hover .tooltip,
      nav[data-collapsed] .item:focus-visible .tooltip {
        display: block;
      }
      .toggle {
        justify-content: center;
      }
    `,
  ];

  /** Items as data; takes precedence over child links and buttons. */
  declare items: readonly WarSidebarItem[] | undefined;
  /** Accessible name of the navigation landmark. */
  declare label: string;
  /** Id of the current item. */
  declare active: string;
  /** Current router path; marks the item with the same `href`. */
  declare currentPath: string;
  /** Shows the button that collapses to icons. */
  declare collapsible: boolean;
  declare collapsed: boolean;
  /** Floats over the page with a backdrop; shown while `open`. */
  declare overlay: boolean;
  declare open: boolean;
  /** Viewport width in pixels below which the sidebar becomes an overlay; 0 disables it. */
  declare breakpoint: number;
  /** @internal */
  declare private narrow: boolean;

  private readonly localize = new LocalizeController(this);
  private readonly restore = new FocusRestoreController(this);
  private readonly trap = new FocusTrapController(this, () => this.stops());
  private media: MediaQueryList | undefined;
  private modal = false;
  private readonly observer =
    typeof MutationObserver === 'undefined'
      ? undefined
      : new MutationObserver(() => this.requestUpdate());

  constructor() {
    super();
    this.items = undefined;
    this.label = '';
    this.active = '';
    this.currentPath = '';
    this.collapsible = false;
    this.collapsed = false;
    this.overlay = false;
    this.open = false;
    this.breakpoint = 0;
    this.narrow = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.observer?.observe(this, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
    });
    this.watchBreakpoint();
  }

  override disconnectedCallback(): void {
    this.observer?.disconnect();
    this.media?.removeEventListener('change', this.onMedia);
    this.media = undefined;
    this.modal = false;
    this.ownerDocument.removeEventListener('keydown', this.onEscape);
    super.disconnectedCallback();
  }

  private readonly onMedia = (): void => {
    this.narrow = this.media?.matches ?? false;
  };

  private readonly onEscape = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    this.close();
  };

  private watchBreakpoint(): void {
    this.media?.removeEventListener('change', this.onMedia);
    this.media =
      this.breakpoint > 0
        ? this.ownerDocument.defaultView?.matchMedia?.(
            `(max-width: ${this.breakpoint - 0.02}px)`,
          )
        : undefined;
    this.media?.addEventListener('change', this.onMedia);
    this.onMedia();
  }

  private get floating(): boolean {
    return this.overlay || this.narrow;
  }

  private get entries(): readonly WarSidebarItem[] {
    if (this.items) return this.items;
    return [...this.querySelectorAll(':scope > a, :scope > button')]
      .filter((node) => !node.hasAttribute('slot'))
      .map((node, index) => {
        const label = node.textContent?.trim() ?? '';
        const data = (name: string) =>
          node.getAttribute(`data-${name}`) ?? undefined;
        return {
          id: data('id') ?? node.getAttribute('href') ?? `item-${index}`,
          label,
          href: node.getAttribute('href') ?? undefined,
          group: data('group'),
          icon: data('icon'),
          image: data('image'),
          badge: data('badge'),
          avatar: node.hasAttribute('data-avatar'),
          disabled: node.hasAttribute('disabled'),
          hidden: node.hasAttribute('hidden'),
        };
      });
  }

  private links(): HTMLElement[] {
    return [
      ...this.renderRoot.querySelectorAll<HTMLElement>(
        '.item:not([aria-disabled="true"])',
      ),
    ];
  }

  /** Focus sequence inside the panel, including slotted header and footer controls. */
  private stops(): HTMLElement[] {
    const slotted = (name: string) => [
      ...this.querySelectorAll<HTMLElement>(
        `:scope > [slot="${name}"]:is(a[href], button), :scope > [slot="${name}"] :is(a[href], button, input, select)`,
      ),
    ];
    return [...slotted('header'), ...this.links(), ...slotted('footer')];
  }

  /** Focuses the current item, or the first enabled one. */
  override focus(options?: FocusOptions): void {
    const links = this.links();
    (
      links.find((link) => link.hasAttribute('aria-current')) ?? links[0]
    )?.focus(options);
  }

  private notify(): void {
    this.emit<WarSidebarToggleDetail>('toggle', {
      open: this.open,
      collapsed: this.collapsed,
    });
  }

  private close(): void {
    if (!this.open) return;
    this.open = false;
    this.notify();
  }

  override willUpdate(changed: PropertyValues): void {
    if (changed.has('breakpoint') && this.isConnected) this.watchBreakpoint();
  }

  override updated(): void {
    const modal = this.floating && this.open;
    if (modal === this.modal) return;
    this.modal = modal;
    if (modal) {
      this.restore.capture();
      this.ownerDocument.addEventListener('keydown', this.onEscape);
      this.focus();
      this.trap.activate();
    } else {
      this.ownerDocument.removeEventListener('keydown', this.onEscape);
      this.trap.deactivate();
      this.restore.restore();
    }
  }

  private activate(event: MouseEvent, item: WarSidebarItem): void {
    if (item.disabled) {
      event.preventDefault();
      return;
    }
    // Leave modified clicks to the browser (new tab, download).
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    const proceed = this.emit<WarSidebarNavigateDetail>(
      'navigate',
      { id: item.id, href: item.href, item },
      { cancelable: true },
    );
    if (!proceed) event.preventDefault();
    if (this.floating) this.close();
  }

  private handleKey(event: KeyboardEvent): void {
    const links = this.links();
    const at = links.indexOf(event.target as HTMLElement);
    if (at < 0) return;
    const next: Record<string, number> = {
      ArrowDown: (at + 1) % links.length,
      ArrowUp: (at - 1 + links.length) % links.length,
      Home: 0,
      End: links.length - 1,
    };
    const index = next[event.key];
    if (index === undefined) return;
    event.preventDefault();
    links[index]?.focus();
  }

  private renderItem(item: WarSidebarItem) {
    const current =
      item.id === this.active ||
      Boolean(this.currentPath && item.href === this.currentPath);
    const image = safeUrl(item.image);
    const content = html`<span class="icon" aria-hidden="true"
        ><slot name=${`icon-${item.id}`}
          >${
            image
              ? html`<img src=${image} alt="" ?data-avatar=${item.avatar} />`
              : (item.icon ??
                (this.collapsed ? item.label.slice(0, 1) : nothing))
          }</slot
        ></span
      ><span class="text">${item.label}</span>${
        item.badge ? html`<span class="badge">${item.badge}</span>` : nothing
      }${
        this.collapsed
          ? html`<span class="tooltip" aria-hidden="true">${item.label}</span>`
          : nothing
      }`;
    const name = this.collapsed ? item.label : nothing;
    const href = item.disabled ? undefined : safeUrl(item.href);
    return html`<li>
      ${
        href
          ? html`<a
              class="item"
              part="item"
              href=${href}
              aria-label=${name}
              aria-current=${current ? 'page' : nothing}
              @click=${(event: MouseEvent) => this.activate(event, item)}
              >${content}</a
            >`
          : html`<button
              class="item"
              part="item"
              type="button"
              aria-label=${name}
              aria-current=${current ? 'page' : nothing}
              aria-disabled=${item.disabled ? 'true' : nothing}
              @click=${(event: MouseEvent) => this.activate(event, item)}
            >
              ${content}
            </button>`
      }
    </li>`;
  }

  override render() {
    const groups = new Map<string, WarSidebarItem[]>();
    for (const item of this.entries) {
      if (item.hidden) continue;
      const key = item.group ?? '';
      groups.set(key, [...(groups.get(key) ?? []), item]);
    }
    const floating = this.floating;
    const toggle = this.localize.message(
      this.collapsed ? 'sidebarExpand' : 'sidebarCollapse',
    );
    return html`
      ${
        floating && this.open
          ? html`<div
              class="backdrop"
              part="backdrop"
              aria-hidden="true"
              @click=${() => this.close()}
            ></div>`
          : nothing
      }
      <nav
        part="panel"
        aria-label=${this.label || this.localize.message('sidebarLabel')}
        ?data-collapsed=${this.collapsed && !floating}
        ?data-overlay=${floating}
        ?data-open=${this.open}
        @keydown=${(event: KeyboardEvent) => this.handleKey(event)}
      >
        <slot name="header"></slot>
        <div class="list">
          ${[...groups].map(
            ([group, items], index) =>
              html`${
                  group
                    ? html`<div
                        class="heading"
                        part="heading"
                        id=${`g-${index}`}
                      >
                        ${group}
                      </div>`
                    : nothing
                }
                <ul aria-labelledby=${group ? `g-${index}` : nothing}>
                  ${items.map((item) => this.renderItem(item))}
                </ul>`,
          )}
        </div>
        <slot name="footer"></slot>
        ${
          this.collapsible && !floating
            ? html`<button
                class="item toggle"
                type="button"
                aria-label=${toggle}
                aria-expanded=${this.collapsed ? 'false' : 'true'}
                @click=${() => {
                  this.collapsed = !this.collapsed;
                  this.notify();
                }}
              >
                <span aria-hidden="true">${this.collapsed ? '»' : '«'}</span>
              </button>`
            : nothing
        }
      </nav>
    `;
  }
}

defineWarElement('sidebar', WarSidebar);
