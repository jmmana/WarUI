import { html, type CSSResultGroup, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import type { WarDropdownItem } from '../dropdown/war-dropdown.js';
import { findItem, valueOf } from '../dropdown/dropdown-model.js';
import { WarSplitButton } from '../split-button/war-split-button.js';
import { dropdownButtonStyles } from './dropdown-button-styles.js';
import { defineFeatures } from '../../base/features.js';
import {
  formatCountText,
  keepVisibleItems,
} from './dropdown-button-format.js';
import { applyGroupPalette, applyTriggerName } from './dropdown-button-trigger.js';
import type { WarDropdownButtonAdapter, WarDropdownButtonItem, WarDropdownButtonPlural } from './dropdown-button-types.js';

export type {
  WarDropdownButtonAdapter,
  WarDropdownButtonItem,
  WarDropdownButtonPlural,
};
export { renderWarDropdownButtonSsr } from './dropdown-button-ssr.js';
export { warDropdownButtonDriver } from './dropdown-button-driver.js';

/**
 * A single button that opens a menu. It shares the menu of `war-dropdown`
 * and the button styles of `war-split-button`; `split` adds a primary action.
 * Set the button text with `label`.
 * @tag war-dropdown-button
 * @slot prefix - Content before the label.
 * @slot suffix - Content after the label.
 * @slot trigger-icon - Replaces the chevron.
 * @slot menu-header - Fixed content above the entries.
 * @slot menu-footer - Fixed content below the entries.
 * @slot empty - Shown when there is no entry.
 * @fires {CustomEvent<{id: string}>} war-click - The primary action of a split button ran.
 * @fires {CustomEvent<{open: boolean}>} war-toggle - The menu opened or closed.
 * @fires {CustomEvent<{id: string, error: string}>} war-action-error - An action or guard threw.
 * @csspart base - The control.
 * @csspart trigger-button - The menu button.
 * @csspart primary-button - The main button of a split control.
 * @csspart panel - The floating menu.
 * @csspart item - One entry.
 */
export class WarDropdownButton extends WarSplitButton {
  static override properties = {
    ...WarSplitButton.properties,
    split: { type: Boolean, reflect: true },
    defaultItem: { attribute: 'default-item' },
    rememberChoice: { type: Boolean, attribute: 'remember-choice' },
    iconOnly: { type: Boolean, attribute: 'icon-only' },
    touchTargets: {
      type: Boolean,
      reflect: true,
      attribute: 'touch-targets',
    },
    itemAction: { attribute: false },
    itemRule: { attribute: false },
    rawItems: { attribute: false },
    adapter: { attribute: false },
    numberFormat: { attribute: false },
    dateFormat: { attribute: false },
    pluralMessages: { attribute: false },
    palette: { attribute: false },
    announcement: { state: true },
  };

  /** Loaded when one of their properties is set; `dropdown-button/full` loads all. */
  static override features = defineFeatures({
    ...WarSplitButton.features,
    touch: {
      props: { touchTargets: false },
      load: () => import('./features/touch.js'),
    },
  });

  static override styles: CSSResultGroup = [
    WarSplitButton.styles,
    dropdownButtonStyles,
  ];

  /** Adds a primary button next to the menu button. */
  declare split: boolean;
  /** Entry the primary button of a split control runs. */
  declare defaultItem: string;
  /** Keeps the last chosen entry as the primary action, under `storage-key`. */
  declare rememberChoice: boolean;
  /** Shows only `primary-icon`; `label` stays as the accessible name. */
  declare iconOnly: boolean;
  declare touchTargets: boolean;
  /** Runs for a chosen entry; a returned promise shows the busy state. */
  declare itemAction: ((item: WarDropdownButtonItem) => unknown) | undefined;
  /** Return `false` to leave an entry out. */
  declare itemRule: ((item: WarDropdownButtonItem) => boolean) | undefined;
  /** Records in your own shape, turned into entries by `adapter`. */
  declare rawItems: readonly unknown[] | undefined;
  declare adapter: WarDropdownButtonAdapter | undefined;
  declare numberFormat: Intl.NumberFormatOptions | undefined;
  declare dateFormat: Intl.DateTimeFormatOptions | undefined;
  /** Text for several selected entries, by plural category; `{count}` is replaced. */
  declare pluralMessages: WarDropdownButtonPlural | undefined;
  /** Colours for entry icons, one per group. */
  declare palette: readonly string[] | undefined;
  declare private announcement: string;

  constructor() {
    super();
    Object.assign(this, {
      placement: 'bottom-start',
      mode: 'dropdown-only',
      split: false,
      defaultItem: '',
      rememberChoice: false,
      iconOnly: false,
      touchTargets: false,
      announcement: '',
    });
  }

  /** Registers the element under another prefix, for micro frontends. */
  static registerAs(prefix: string, registry?: CustomElementRegistry): string {
    return defineWarElement(
      'dropdown-button',
      class extends WarDropdownButton {},
      { prefix, ...(registry ? { registry } : {}) },
    );
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const announce = (event: Event) => {
      const { value, values } = (
        event as CustomEvent<{ value: string; values: string[] }>
      ).detail;
      if (this.announce === 'off') return;
      this.announcement = this.multiple
        ? formatCountText(this.format, this.pluralMessages, values.length)
        : (this.source.find((item) => valueOf(item) === value)?.label ?? value);
    };
    this.addEventListener('war-change', announce);
    this.disposables.add(() =>
      this.removeEventListener('war-change', announce),
    );
    if (this.rememberChoice) this.recall();
  }

  private get memoryKey(): string {
    return `war-dropdown-button:${this.storageKey || this.label}`;
  }

  private recall(): void {
    try {
      this.selectedItemId =
        localStorage.getItem(this.memoryKey) ?? this.selectedItemId;
    } catch {
      /* storage disabled */
    }
  }

  /** Forgets the remembered choice. */
  forgetChoice(): void {
    try {
      localStorage.removeItem(this.memoryKey);
    } catch {
      /* storage disabled */
    }
    this.selectedItemId = '';
  }

  protected override get source(): readonly WarDropdownItem[] {
    const adapted =
      this.adapter && this.rawItems
        ? this.rawItems.map(this.adapter)
        : (super.source as readonly WarDropdownButtonItem[]);
    // Entries without formatting or children keep their identity, so
    // checkbox state stays on the object the application gave.
    return keepVisibleItems(adapted, this.itemRule, {
      format: this.format,
      numberFormat: this.numberFormat,
      dateFormat: this.dateFormat,
    });
  }

  /** Changes one entry and re-renders only what differs. */
  updateItem(id: string, patch: Partial<WarDropdownButtonItem>): void {
    const apply = (
      items: readonly WarDropdownItem[],
    ): readonly WarDropdownItem[] =>
      items.map((item) =>
        item.id === id
          ? { ...item, ...patch }
          : item.children
            ? { ...item, children: apply(item.children) }
            : item,
      );
    this.items = apply(this.items ?? []);
  }

  protected override get primaryText(): string {
    if (this.multiple && this.values.length)
      return formatCountText(this.format, this.pluralMessages, this.values.length);
    if (this.selectable && this.value) return this.selectedLabel;
    return this.selectedItem?.label ?? this.label;
  }

  protected override moreLabel(): string {
    return this.messages?.splitMore ?? `More options: ${this.label || 'menu'}`;
  }

  override async activateItem(item: WarDropdownItem | string): Promise<void> {
    const found = typeof item === 'string' ? findItem(this.source, item) : item;
    let chosen = false;
    const mark = () => (chosen = true);
    this.addEventListener('war-select', mark, { once: true });
    await super.activateItem(item);
    this.removeEventListener('war-select', mark);
    if (!chosen || !found) return;
    if (this.rememberChoice && this.split) {
      try {
        localStorage.setItem(this.memoryKey, found.id);
      } catch {
        /* storage disabled */
      }
    }
    if (!this.itemAction) return;
    try {
      const result = this.itemAction(found);
      if (result instanceof Promise) {
        this.busy = true;
        await result;
      }
    } catch (error) {
      this.fire('action-error', { id: found.id, error: String(error) });
    } finally {
      this.busy = false;
    }
  }

  protected override renderTrigger(): unknown {
    return html`${super.renderTrigger()}<span part="live" role="status"
        >${this.announcement}</span
      >`;
  }

  /** The current value of every public style token. */
  override exportTokens(): Record<string, string> {
    const style = getComputedStyle(this);
    const names = [
      'height',
      'radius',
      'padding-inline',
      'font-scale',
      'font-family',
      'line-height',
    ];
    return {
      ...super.exportTokens(),
      ...Object.fromEntries(
        names.map((name) => [
          `--war-dropdown-button-${name}`,
          style.getPropertyValue(`--war-dropdown-button-${name}`).trim(),
        ]),
      ),
    };
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('split'))
      this.mode = this.split ? 'split' : 'dropdown-only';
    if (changed.has('defaultItem') && this.defaultItem)
      this.defaultAction = this.defaultItem;
    if (changed.has('rememberChoice') && this.rememberChoice) {
      this.promoteOnSelect = true;
      this.recall();
    }
    super.willUpdate(changed);
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    this.toggleAttribute('data-icon-only', this.iconOnly);
    this.dataset.state = this.open
      ? 'open'
      : this.busy
        ? 'busy'
        : this.disabled
          ? 'disabled'
          : 'closed';
    if (changed.has('writingMode') && this.writingMode)
      this.setAttribute('writing-mode', this.writingMode);
    if (changed.has('theme') && this.theme && this.theme !== 'auto')
      this.dataset.warTheme = this.theme;
    else if (changed.has('theme') && changed.get('theme') !== undefined)
      delete this.dataset.warTheme;
    applyTriggerName(this);
    applyGroupPalette(this, this.source);
  }
}

defineWarElement('dropdown-button', WarDropdownButton);
