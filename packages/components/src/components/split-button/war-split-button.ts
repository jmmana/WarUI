import { html, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarDropdown, type WarDropdownItem } from '../dropdown/war-dropdown.js';
import { findItem } from '../dropdown/dropdown-model.js';
import type { WarPopoverReason } from '../popover/war-popover.js';
import { splitButtonStyles } from './split-button-styles.js';
import { WarMenuItem } from './war-menu-item.js';

export type WarSplitButtonMode = 'split' | 'dropdown-only' | 'button-only';
export type WarSplitButtonAppearance = 'solid' | 'outline' | 'soft' | 'ghost';
export type WarSplitButtonColor =
  'primary' | 'neutral' | 'success' | 'warning' | 'danger';
export type WarSplitButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export interface WarSplitButtonClickDetail {
  id: string;
}
export interface WarSplitButtonToggleDetail {
  open: boolean;
}

const boolDefaultTrue = {
  fromAttribute: (value: string | null) => value !== 'false',
  toAttribute: (value: boolean) => (value ? null : 'false'),
};

/**
 * A primary action button joined to a menu of related actions. The menu is the
 * one of `war-dropdown`, so submenus, checkable items and search work the same.
 * Entries come from `items` or from `war-menu-item` children. Set the primary
 * text with `label`.
 * @tag war-split-button
 * @slot prefix - Content before the primary label.
 * @slot suffix - Content after the primary label.
 * @slot trigger-icon - Replaces the chevron.
 * @slot menu-header - Fixed content above the menu entries.
 * @slot menu-footer - Fixed content below the menu entries.
 * @fires {CustomEvent<WarSplitButtonClickDetail>} war-click - The primary action ran; cancel it to skip `primaryAction`.
 * @fires {CustomEvent<WarSplitButtonToggleDetail>} war-toggle - The menu opened or closed.
 * @fires {CustomEvent<WarSplitButtonToggleDetail>} war-open - The menu opened.
 * @fires {CustomEvent<WarSplitButtonToggleDetail>} war-close - The menu closed.
 * @fires {CustomEvent<{id: string, error: string}>} war-action-error - An action or guard threw.
 * @csspart base - The joined control.
 * @csspart primary-button - The main button.
 * @csspart trigger-button - The menu button.
 * @csspart divider - Line between both buttons.
 * @csspart panel - The floating menu.
 * @csspart item - One entry.
 */
export class WarSplitButton extends WarDropdown {
  static override properties = {
    ...WarDropdown.properties,
    mode: { reflect: true },
    appearance: { reflect: true },
    color: { reflect: true },
    controlSize: { reflect: true, attribute: 'control-size' },
    primaryIcon: { attribute: 'primary-icon' },
    primaryBadge: { attribute: 'primary-badge' },
    primaryAction: { attribute: false },
    primaryOpensMenu: { type: Boolean, attribute: 'primary-opens-menu' },
    menuDisabled: { type: Boolean, attribute: 'menu-disabled' },
    menuLoading: { type: Boolean, attribute: 'menu-loading' },
    loadingLabel: { attribute: 'loading-label' },
    triggerLabel: { attribute: 'trigger-label' },
    promoteOnSelect: { type: Boolean, attribute: 'promote-on-select' },
    selectedItemId: { attribute: 'selected-item-id' },
    onBeforeSelect: { attribute: false },
    confirmAction: { attribute: false },
    fullWidth: { type: Boolean, reflect: true, attribute: 'full-width' },
    minMatchWidth: { type: Boolean, attribute: 'min-match-width' },
    animated: { converter: boolDefaultTrue },
    keyboardMenu: { converter: boolDefaultTrue, attribute: 'keyboard-menu' },
    allowAltArrowOpen: {
      converter: boolDefaultTrue,
      attribute: 'allow-alt-arrow-open',
    },
    showDivider: { converter: boolDefaultTrue, attribute: 'show-divider' },
    rotateChevron: { converter: boolDefaultTrue, attribute: 'rotate-chevron' },
    submenuPlacement: { reflect: true, attribute: 'submenu-placement' },
  };

  static override styles: CSSResultGroup = [
    WarDropdown.styles,
    splitButtonStyles,
  ];

  declare mode: WarSplitButtonMode;
  declare appearance: WarSplitButtonAppearance;
  declare color: WarSplitButtonColor;
  declare controlSize: WarSplitButtonSize;
  declare primaryIcon: string;
  declare primaryBadge: string;
  /** Runs on the primary button; a returned promise shows the busy state. */
  declare primaryAction: (() => unknown) | undefined;
  declare primaryOpensMenu: boolean;
  declare menuDisabled: boolean;
  declare menuLoading: boolean;
  declare loadingLabel: string;
  declare triggerLabel: string;
  /** The chosen entry becomes the primary action. */
  declare promoteOnSelect: boolean;
  declare selectedItemId: string;
  /** Return `false` to stop an entry from running. */
  declare onBeforeSelect:
    ((item: WarDropdownItem) => boolean | Promise<boolean>) | undefined;
  /** Answers `confirmMessage`; the browser dialog when unset. */
  declare confirmAction:
    | ((message: string, item: WarDropdownItem) => boolean | Promise<boolean>)
    | undefined;
  declare fullWidth: boolean;
  declare minMatchWidth: boolean;
  declare animated: boolean;
  declare keyboardMenu: boolean;
  declare allowAltArrowOpen: boolean;
  declare showDivider: boolean;
  declare rotateChevron: boolean;
  declare submenuPlacement: 'start' | 'end';

  private observer?: MutationObserver;
  private declarativeCache?: WarDropdownItem[];

  constructor() {
    super();
    Object.assign(this, {
      placement: 'bottom-end',
      mode: 'split',
      appearance: 'solid',
      color: 'primary',
      controlSize: 'md',
      primaryIcon: '',
      primaryBadge: '',
      primaryOpensMenu: false,
      menuDisabled: false,
      menuLoading: false,
      loadingLabel: '',
      triggerLabel: '',
      promoteOnSelect: false,
      selectedItemId: '',
      fullWidth: false,
      minMatchWidth: false,
      animated: true,
      keyboardMenu: true,
      allowAltArrowOpen: true,
      showDivider: true,
      rotateChevron: true,
      submenuPlacement: 'end',
    });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const refresh = () => {
      this.declarativeCache = undefined;
      this.requestUpdate();
    };
    this.addEventListener('war-menu-item-change', refresh);
    this.disposables.add(() =>
      this.removeEventListener('war-menu-item-change', refresh),
    );
    if (typeof MutationObserver !== 'undefined') {
      this.observer = new MutationObserver(refresh);
      this.observer.observe(this, { childList: true, characterData: true });
      this.disposables.add(() => this.observer?.disconnect());
    }
    refresh();
  }

  private declarative(): WarDropdownItem[] {
    return (this.declarativeCache ??= [...this.children]
      .filter((child): child is WarMenuItem => child instanceof WarMenuItem)
      .map((child) => {
        const label = child.label || child.textContent?.trim() || '';
        return {
          id: child.itemId || label,
          label,
          icon: child.icon,
          shortcut: child.shortcut,
          description: child.description,
          badge: child.badge,
          disabled: child.disabled,
          destructive: child.destructive,
          confirmMessage: child.confirmMessage,
        };
      }));
  }

  protected override get source(): readonly WarDropdownItem[] {
    const items = super.source;
    return items.length ? items : this.declarative();
  }

  /** The entry the primary button runs, when one was promoted. */
  get selectedItem(): WarDropdownItem | undefined {
    const id = this.selectedItemId || this.defaultAction;
    return id ? findItem(this.source, id) : undefined;
  }

  /** Text shown on the button. */
  protected get primaryText(): string {
    return this.selectedItem?.label ?? this.label;
  }

  override async show(reason: WarPopoverReason = 'api'): Promise<boolean> {
    if (this.menuDisabled || this.menuLoading || this.mode === 'button-only') {
      this.fire('blocked', { reason: 'disabled' });
      return false;
    }
    return super.show(reason);
  }

  /** Runs the primary action as a click on the primary button would. */
  async runPrimary(): Promise<void> {
    if (this.disabled || this.busy) return;
    if (this.open) void this.hide('action');
    const item = this.selectedItem;
    const id = item?.id ?? '';
    if (!this.fire('click', { id }, true)) return;
    if (item) return this.activateItem(item);
    await this.run(id, this.primaryAction);
  }

  private async run(id: string, action?: () => unknown): Promise<void> {
    if (!action) return;
    try {
      const result = action();
      if (result instanceof Promise) {
        this.busy = true;
        await result;
      }
    } catch (error) {
      this.fire('action-error', { id, error: String(error) });
    } finally {
      this.busy = false;
    }
  }

  override async activateItem(item: WarDropdownItem | string): Promise<void> {
    const found = typeof item === 'string' ? findItem(this.source, item) : item;
    if (!found || found.disabled || found.children)
      return super.activateItem(item);
    try {
      if (
        found.confirmMessage &&
        !(await (this.confirmAction
          ? this.confirmAction(found.confirmMessage, found)
          : (this.ownerDocument.defaultView?.confirm(found.confirmMessage) ??
            false)))
      )
        return;
      if (this.onBeforeSelect && !(await this.onBeforeSelect(found))) return;
    } catch (error) {
      this.fire('action-error', { id: found.id, error: String(error) });
      return;
    }
    if (
      this.promoteOnSelect &&
      found.type !== 'checkbox' &&
      found.type !== 'radio'
    )
      this.selectedItemId = found.id;
    await super.activateItem(found);
  }

  private get primaryButton(): HTMLButtonElement | null {
    return this.renderRoot.querySelector('[part="primary-button"]');
  }

  private get triggerButton(): HTMLButtonElement | null {
    return this.renderRoot.querySelector('[part~="trigger-button"]');
  }

  focusPrimary(): void {
    (this.primaryButton ?? this.triggerButton)?.focus();
  }

  focusTrigger(): void {
    (this.triggerButton ?? this.primaryButton)?.focus();
  }

  override focus(options?: FocusOptions): void {
    (this.primaryButton ?? this.triggerButton)?.focus(options);
  }

  override async reposition(): Promise<void> {
    const panel = this.panel;
    const base = this.renderRoot.querySelector<HTMLElement>('[part~="base"]');
    if (panel && base && this.minMatchWidth)
      panel.style.minInlineSize = `${base.getBoundingClientRect().width}px`;
    await super.reposition();
    // `match-width` follows the whole control, not only the chevron.
    if (panel && base && this.matchWidth) {
      const width = `${base.getBoundingClientRect().width}px`;
      panel.style.inlineSize = width;
      panel.style.minInlineSize = width;
    }
  }

  private readonly keys = (event: KeyboardEvent): void => {
    if (!this.keyboardMenu || this.mode === 'button-only') return;
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    if (event.altKey && !this.allowAltArrowOpen) return;
    event.preventDefault();
    this.initialFocus = event.key === 'ArrowUp' ? 'last' : 'first';
    void this.show('keyboard');
  };

  private spinner(): unknown {
    return html`<span part="spinner" aria-hidden="true"></span>`;
  }

  protected override renderTrigger(): unknown {
    if (this.querySelector(':scope > [slot="trigger"]') || this.anchor)
      return this.renderTriggerSlot();
    const solo = this.mode === 'dropdown-only';
    const item = this.selectedItem;
    const text =
      this.busy && this.loadingLabel
        ? this.loadingLabel
        : this.primaryText;
    const icon = item?.icon ?? this.primaryIcon;
    const content = html`<slot name="prefix"></slot>
      ${icon ? html`<span aria-hidden="true">${icon}</span>` : nothing}
      <bdi part="text">${text}</bdi>
      ${
        this.primaryBadge
          ? html`<span part="badge">${this.primaryBadge}</span>`
          : nothing
      }
      <slot name="suffix"></slot>`;
    const primary = html`<button
      type="button"
      part="primary-button"
      ?disabled=${this.disabled}
      aria-busy=${this.busy ? 'true' : nothing}
      aria-disabled=${this.busy ? 'true' : nothing}
      @keydown=${this.keys}
      @click=${() =>
        this.primaryOpensMenu
          ? void this.toggle('click')
          : void this.runPrimary()}
    >
      ${this.busy ? this.spinner() : nothing}${content}
    </button>`;
    const toggle = html`<button
      type="button"
      part="trigger trigger-button"
      ?data-solo=${solo}
      ?data-rotate=${this.rotateChevron}
      aria-haspopup="menu"
      aria-expanded=${String(this.open)}
      aria-label=${solo ? nothing : this.triggerLabel || this.moreLabel()}
      aria-busy=${this.menuLoading ? 'true' : nothing}
      ?disabled=${this.disabled || this.menuDisabled || this.menuLoading}
      @keydown=${this.keys}
    >
      ${solo ? content : nothing}
      ${
        this.menuLoading
          ? this.spinner()
          : html`<span part="chevron" aria-hidden="true"
              ><slot name="trigger-icon">▾</slot></span
            >`
      }
    </button>`;
    return html`<span part="base split">
      ${solo ? nothing : primary}
      ${
        this.mode === 'split' && this.showDivider
          ? html`<span part="divider" aria-hidden="true"></span>`
          : nothing
      }
      ${this.mode === 'button-only' ? nothing : toggle}
    </span>`;
  }

  /** Accessible name of the menu button. */
  protected moreLabel(): string {
    return this.messages?.splitMore ?? `More options: ${this.label}`;
  }

  protected override renderBody(): unknown {
    return html`<slot name="menu-header"></slot>${super.renderBody()}<slot
        name="menu-footer"
      ></slot>`;
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (changed.has('animated') && !this.animated) this.transition = 'none';
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (changed.has('mode')) this.rebind();
    const trigger = this.triggerButton;
    const panel = this.panel;
    if (trigger && panel?.id) trigger.setAttribute('aria-controls', panel.id);
    if (changed.has('open') && changed.get('open') !== undefined) {
      const detail = { open: this.open };
      this.fire('toggle', detail);
      this.fire(this.open ? 'open' : 'close', detail);
    }
  }
}

defineWarElement('split-button', WarSplitButton);
