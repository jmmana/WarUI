import { css, html, nothing } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';

export interface WarTabsItem {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface WarTabsChangeDetail {
  value: string;
  previousValue: string;
}

/**
 * Tab list with panels. Each panel is a child with `slot="<value>"`; tabs come
 * from `items` or from the `data-label` of those children.
 *
 * @tag war-tabs
 * @slot - Panels use a named slot equal to their tab value.
 * @csspart tablist - Scrollable tab list.
 * @csspart tab - A tab button; the current one also has the `selected` part.
 * @csspart panel - A tab panel.
 * @fires {CustomEvent<WarTabsChangeDetail>} war-change - A tab was selected by the user.
 * @fires {CustomEvent<{ value: string }>} war-panel-render - A panel is shown for the first time.
 */
export class WarTabs extends WarElement {
  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        min-width: 0;
        background: var(--war-color-surface);
      }
      :host([orientation='vertical']) {
        flex-direction: row;
      }
      .list {
        display: flex;
        overflow-x: auto;
        scrollbar-width: thin;
        border-bottom: 1px solid var(--war-color-border);
      }
      :host([orientation='vertical']) .list {
        flex-direction: column;
        overflow: hidden auto;
        border-bottom: 0;
        border-inline-end: 1px solid var(--war-color-border);
      }
      button {
        flex: none;
        font: inherit;
        color: var(--war-color-on-surface-muted);
        background: transparent;
        border: 0;
        border-bottom: 2px solid transparent;
        padding: var(--war-space-sm) var(--war-space-md);
        cursor: pointer;
        white-space: nowrap;
      }
      button:focus-visible {
        outline-offset: -2px;
      }
      button[aria-selected='true'] {
        color: var(--war-color-on-surface);
        border-bottom-color: var(--war-color-primary);
      }
      button:disabled {
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      [role='tabpanel'] {
        flex: 1;
        min-width: 0;
        padding: var(--war-space-md);
      }
      [hidden] {
        display: none;
      }
    `,
  ];

  static override properties = {
    items: { attribute: false },
    value: { type: String, reflect: true },
    controlled: { type: Boolean },
    label: { type: String },
    orientation: { type: String, reflect: true },
    activation: { type: String },
    lazy: { type: Boolean },
    theme: { type: String },
    focused: { state: true },
  };

  /** Tabs as data. When empty they are read from the panel children. */
  declare items: WarTabsItem[];
  /** Selected tab. Empty selects the first enabled tab. */
  declare value: string;
  /** The host application owns `value`; selection only emits `war-change`. */
  declare controlled: boolean;
  /** Accessible name of the tab list. */
  declare label: string;
  /** Layout and arrow key axis. */
  declare orientation: 'horizontal' | 'vertical';
  /** Whether arrows select the tab or only move focus. */
  declare activation: 'automatic' | 'manual';
  /** Create panel content only when first shown. */
  declare lazy: boolean;
  /** Local theme. `auto` follows the page. */
  declare theme: 'light' | 'dark' | 'auto';
  declare private focused: string;

  private readonly seen = new Set<string>();
  private observer?: MutationObserver;

  constructor() {
    super();
    this.items = [];
    this.value = '';
    this.controlled = false;
    this.label = '';
    this.orientation = 'horizontal';
    this.activation = 'automatic';
    this.lazy = false;
    this.theme = 'auto';
    this.focused = '';
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.observer = new MutationObserver(() => this.requestUpdate());
    this.observer.observe(this, {
      childList: true,
      subtree: true,
      attributeFilter: ['slot', 'data-label', 'data-disabled'],
    });
    this.disposables.add(() => this.observer?.disconnect());
  }

  private panels(): HTMLElement[] {
    return Array.from(this.children).filter(
      (child): child is HTMLElement => child.slot !== '',
    );
  }

  private tabs(): WarTabsItem[] {
    if (this.items.length) return this.items;
    return this.panels().map((panel) => ({
      value: panel.slot,
      label: panel.dataset.label ?? panel.slot,
      disabled: panel.hasAttribute('data-disabled'),
    }));
  }

  private current(): string {
    const tabs = this.tabs();
    const match = tabs.find((tab) => tab.value === this.value);
    return (match ?? tabs.find((tab) => !tab.disabled))?.value ?? '';
  }

  /** Selects a tab as the user would. */
  select(value: string): void {
    const previousValue = this.current();
    const tab = this.tabs().find((item) => item.value === value);
    if (!tab || tab.disabled || value === previousValue) return;
    if (!this.controlled) this.value = value;
    this.emit<WarTabsChangeDetail>('change', { value, previousValue });
  }

  private buttons(): HTMLButtonElement[] {
    return Array.from(this.renderRoot.querySelectorAll('button'));
  }

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    const vertical = this.orientation === 'vertical';
    const rtl = !vertical && this.direction === 'rtl';
    const next = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
    const previous = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
    if (![next, previous, 'Home', 'End'].includes(event.key)) return;
    const enabled = this.buttons().filter((button) => !button.disabled);
    const index = enabled.indexOf(event.target as HTMLButtonElement);
    const target =
      event.key === 'Home'
        ? enabled[0]
        : event.key === 'End'
          ? enabled.at(-1)
          : enabled[
              (index + (event.key === next ? 1 : -1) + enabled.length) %
                enabled.length
            ];
    if (!target) return;
    event.preventDefault();
    this.focused = target.dataset.value ?? '';
    target.focus();
    if (this.activation === 'automatic') this.select(this.focused);
  };

  private readonly onFocusOut = (event: FocusEvent): void => {
    const next = event.relatedTarget as Node | null;
    if (!next || !this.renderRoot.querySelector('.list')?.contains(next))
      this.focused = '';
  };

  protected override updated(): void {
    if (this.theme === 'light' || this.theme === 'dark')
      this.setAttribute('data-war-theme', this.theme);
    else this.removeAttribute('data-war-theme');
    const value = this.current();
    if (!value) return;
    const first = !this.seen.has(value);
    this.seen.add(value);
    for (const panel of this.panels()) {
      if (this.lazy && !this.seen.has(panel.slot)) continue;
      const template = panel.querySelector(':scope > template');
      if (template instanceof HTMLTemplateElement) {
        panel.append(template.content.cloneNode(true));
        template.remove();
      }
    }
    if (!first) return;
    this.emit('panel-render', { value });
    this.renderRoot
      .querySelector('[aria-selected="true"]')
      ?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }

  override render() {
    const tabs = this.tabs();
    const current = this.current();
    const stop = this.focused || current;
    return html`<div
        class="list"
        part="tablist"
        role="tablist"
        aria-label=${this.label || nothing}
        aria-orientation=${this.orientation}
        @keydown=${this.onKeyDown}
        @focusout=${this.onFocusOut}
      >
        ${tabs.map(
          (tab, index) =>
            html`<button
              type="button"
              role="tab"
              id="tab-${index}"
              part=${tab.value === current ? 'tab selected' : 'tab'}
              data-value=${tab.value}
              aria-selected=${tab.value === current ? 'true' : 'false'}
              aria-controls="panel-${index}"
              tabindex=${tab.value === stop ? '0' : '-1'}
              ?disabled=${tab.disabled}
              @click=${() => this.select(tab.value)}
            >
              ${tab.label}
            </button>`,
        )}
      </div>
      ${tabs.map(
        (tab, index) =>
          html`<div
            role="tabpanel"
            part="panel"
            id="panel-${index}"
            aria-labelledby="tab-${index}"
            tabindex="0"
            ?hidden=${tab.value !== current}
          >
            ${
              !this.lazy || tab.value === current || this.seen.has(tab.value)
                ? html`<slot name=${tab.value}></slot>`
                : nothing
            }
          </div>`,
      )}`;
  }
}

defineWarElement('tabs', WarTabs);

declare global {
  interface HTMLElementTagNameMap {
    'war-tabs': WarTabs;
  }
}
