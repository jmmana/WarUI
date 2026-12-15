import { html, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarDropdown, type WarDropdownItem } from '../dropdown/war-dropdown.js';
import { findItem } from '../dropdown/dropdown-model.js';
import type { WarPopoverReason } from '../popover/war-popover.js';
import { splitButtonStyles } from './split-button-styles.js';
import { WarMenuItem } from './war-menu-item.js';
import type * as Actions from './features/actions.js';
import type * as Announce from './features/announce.js';
import type * as Hooks from './features/hooks.js';
import type * as Persist from './features/persist.js';
import type * as Shortcut from './features/shortcut.js';
import { defineFeatures } from '../../base/features.js';

export type WarSplitButtonMode = 'split' | 'dropdown-only' | 'button-only';
export type WarSplitButtonAppearance = 'solid' | 'outline' | 'soft' | 'ghost';
export type WarSplitButtonColor =
  'primary' | 'neutral' | 'success' | 'warning' | 'danger';
export type WarSplitButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type WarSplitButtonType = 'button' | 'submit' | 'reset';
export type WarSplitButtonStorage = 'local' | 'session';
export type WarSplitButtonLoadingPlacement = 'prefix' | 'replace';
export interface WarSplitButtonTrackDetail {
  type: 'primary' | 'select' | 'open';
  id: string;
}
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
 * @fires {CustomEvent<{id: string}>} war-action-complete - An action finished.
 * @fires {CustomEvent<WarSplitButtonTrackDetail>} war-track - Local usage record; nothing is sent.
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
    type: { reflect: true },
    persistSelectionKey: { attribute: 'persist-selection-key' },
    storageType: { attribute: 'storage-type' },
    actionCompleteHook: { attribute: false },
    actionErrorHook: { attribute: false },
    trackHook: { attribute: false },
    primaryShortcut: { attribute: 'primary-shortcut' },
    showShortcut: { type: Boolean, attribute: 'show-shortcut' },
    platformOverride: { attribute: 'platform-override' },
    visibleWhen: { attribute: false },
    context: { attribute: false },
    announceChanges: {
      converter: boolDefaultTrue,
      attribute: 'announce-changes',
    },
    announceTemplate: { attribute: 'announce-template' },
    loadingPlacement: { reflect: true, attribute: 'loading-placement' },
    spoken: { state: true },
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
  /** `submit` and `reset` act on the surrounding form. */
  declare type: WarSplitButtonType;
  /** Keeps the promoted entry in browser storage under this key. */
  declare persistSelectionKey: string;
  declare storageType: WarSplitButtonStorage;
  declare actionCompleteHook: ((id: string) => void) | undefined;
  declare actionErrorHook: ((id: string, error: unknown) => void) | undefined;
  declare trackHook: ((detail: WarSplitButtonTrackDetail) => void) | undefined;
  /** Page shortcut of the primary action, for example `mod+s`. */
  declare primaryShortcut: string;
  declare showShortcut: boolean;
  /** Forces the modifier names of a platform. */
  declare platformOverride: 'mac' | 'other' | undefined;
  /** Return `false` to leave an entry out; receives `context`. */
  declare visibleWhen:
    ((item: WarDropdownItem, context: unknown) => boolean) | undefined;
  declare context: unknown;
  declare announceChanges: boolean;
  /** Announced when the primary action changes; `{label}` is replaced. */
  declare announceTemplate: string;
  declare loadingPlacement: WarSplitButtonLoadingPlacement;
  declare private spoken: string;

  /** Loaded when one of their properties is set; `split-button/full` loads all. */
  static override features = defineFeatures({
    ...WarDropdown.features,
    persist: {
      props: { persistSelectionKey: '', storageType: 'local' },
      load: () => import('./features/persist.js'),
    },
    shortcut: {
      props: {
        primaryShortcut: '',
        showShortcut: false,
        platformOverride: undefined,
      },
      load: () => import('./features/shortcut.js'),
    },
    announce: {
      props: {
        announceChanges: true,
        announceTemplate: 'Primary action: {label}',
      },
      load: () => import('./features/announce.js'),
    },
    actions: {
      props: {
        onBeforeSelect: undefined,
        confirmAction: undefined,
        visibleWhen: undefined,
        context: undefined,
        promoteOnSelect: false,
      },
      load: () => import('./features/actions.js'),
    },
    hooks: {
      props: {
        trackHook: undefined,
        actionCompleteHook: undefined,
        actionErrorHook: undefined,
      },
      load: () => import('./features/hooks.js'),
    },
  });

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
      type: 'button',
      persistSelectionKey: '',
      storageType: 'local',
      primaryShortcut: '',
      showShortcut: false,
      announceChanges: true,
      announceTemplate: 'Primary action: {label}',
      loadingPlacement: 'prefix',
      printMode: 'hide',
      spoken: '',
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
    const shortcut = (event: KeyboardEvent) => {
      if (
        !this.primaryShortcut ||
        !this.feature<typeof Shortcut>('shortcut')?.matches(this, event)
      )
        return;
      event.preventDefault();
      void this.runPrimary();
    };
    this.ownerDocument.addEventListener('keydown', shortcut);
    this.disposables.add(() =>
      this.ownerDocument.removeEventListener('keydown', shortcut),
    );
    refresh();
  }

  private track(type: WarSplitButtonTrackDetail['type'], id: string): void {
    const detail = { type, id };
    this.fire('track', detail);
    this.feature<typeof Hooks>('hooks')?.track(this, detail);
  }

  private failed(id: string, error: unknown): void {
    this.fire('action-error', { id, error: String(error) });
    this.feature<typeof Hooks>('hooks')?.failed(this, id, error);
  }

  private completed(id: string): void {
    this.fire('action-complete', { id });
    this.feature<typeof Hooks>('hooks')?.completed(this, id);
  }

  /** Configuration problems worth fixing, with the render timings. */
  override diagnostics(): ReturnType<WarDropdown['diagnostics']> & {
    warnings: string[];
  } {
    const warnings: string[] = [];
    if (!this.label && !this.getAttribute('aria-label'))
      warnings.push('missing label');
    if (this.mode === 'button-only' && this.source.length)
      warnings.push('items are ignored in button-only mode');
    if (this.mode === 'dropdown-only' && this.primaryAction)
      warnings.push('primaryAction is ignored in dropdown-only mode');
    const ids = this.source.map((item) => item.id);
    if (new Set(ids).size !== ids.length) warnings.push('duplicate item ids');
    return { ...super.diagnostics(), warnings };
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
    const all = items.length ? items : this.declarative();
    // Duplicate ids keep the first entry, so keys and focus stay unambiguous.
    const seen = new Set<string>();
    return all.filter((item) => {
      if (seen.has(item.id) || item.hidden) return false;
      seen.add(item.id);
      return (
        this.feature<typeof Actions>('actions')?.visible(this, item) !== false
      );
    });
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
    this.track('primary', id);
    if (item) return this.activateItem(item);
    const form = this.closest('form');
    if (this.type === 'submit') form?.requestSubmit();
    else if (this.type === 'reset') form?.reset();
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
      this.completed(id);
    } catch (error) {
      this.failed(id, error);
    } finally {
      this.busy = false;
    }
  }

  override async activateItem(item: WarDropdownItem | string): Promise<void> {
    const found = typeof item === 'string' ? findItem(this.source, item) : item;
    if (!found || found.disabled || found.children)
      return super.activateItem(item);
    const actions = this.feature<typeof Actions>('actions');
    try {
      if (actions && !(await actions.allow(this, found))) return;
    } catch (error) {
      this.failed(found.id, error);
      return;
    }
    actions?.promote(this, found);
    await super.activateItem(found);
    this.track('select', found.id);
    this.completed(found.id);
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
      this.busy && this.loadingLabel ? this.loadingLabel : this.primaryText;
    const icon = item?.icon ?? this.primaryIcon;
    const content = html`<slot name="prefix"></slot>
      ${icon ? html`<span aria-hidden="true">${icon}</span>` : nothing}
      <bdi part="text">${text}</bdi>
      ${this.renderFeature('shortcut')}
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
      ${this.busy ? this.spinner() : nothing}${
        this.busy && this.loadingPlacement === 'replace' ? nothing : content
      }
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
        ${this.mode === 'button-only' ? nothing : toggle} </span
      ><span part="status" role="status">${this.spoken}</span>`;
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
    if (changed.has('persistSelectionKey') && this.persistSelectionKey)
      this.feature<typeof Persist>('persist')?.restore(this);
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (changed.has('mode')) this.rebind();
    if (changed.has('selectedItemId') && this.selectedItemId) {
      this.feature<typeof Persist>('persist')?.save(this);
      this.feature<typeof Announce>('announce')?.selected(
        this,
        changed.get('selectedItemId'),
      );
    }
    if (changed.has('busy') && this.announceChanges && this.loadingLabel)
      this.spoken = this.busy ? this.loadingLabel : '';
    this.dataset['warOpen'] = String(this.open);
    this.dataset['warDisabled'] = String(this.disabled);
    this.dataset['warLoading'] = String(this.busy);
    this.dataset['warMode'] = this.mode;
    const trigger = this.triggerButton;
    const panel = this.panel;
    if (trigger && panel?.id) trigger.setAttribute('aria-controls', panel.id);
    if (changed.has('open') && changed.get('open') !== undefined) {
      const detail = { open: this.open };
      if (this.open) this.track('open', '');
      this.fire('toggle', detail);
      this.fire(this.open ? 'open' : 'close', detail);
    }
  }
}

defineWarElement('split-button', WarSplitButton);

/** Registers an independent copy as `<prefix>-split-button`. */
export function defineWarSplitButton(
  prefix: string,
  registry: CustomElementRegistry = customElements,
): string {
  const tag = `${prefix}-split-button`;
  if (registry.get(tag)) return tag;
  return defineWarElement('split-button', class extends WarSplitButton {}, {
    prefix,
    registry,
  });
}
