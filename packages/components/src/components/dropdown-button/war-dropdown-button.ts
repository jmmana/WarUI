import { html, type CSSResultGroup, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import type { WarDropdownItem } from '../dropdown/war-dropdown.js';
import { findItem, valueOf } from '../dropdown/dropdown-model.js';
import { WarSplitButton } from '../split-button/war-split-button.js';
import { dropdownButtonStyles } from './dropdown-button-styles.js';
import { defineFeatures } from '../../base/features.js';

/** Menu entry with optional values that are formatted for the locale. */
export interface WarDropdownButtonItem extends WarDropdownItem {
  count?: number;
  amount?: number;
  /** ISO 4217 code used with `amount`. */
  currency?: string;
  /** Unit identifier used with `amount`, for example `kilometer`. */
  unit?: string;
  date?: Date | number | string;
  children?: readonly WarDropdownButtonItem[];
}
export type WarDropdownButtonPlural = Partial<
  Record<Intl.LDMLPluralRule, string>
>;
export type WarDropdownButtonAdapter = (
  raw: unknown,
  index: number,
) => WarDropdownButtonItem;

const escape = (text: string) =>
  text.replace(
    /[&<>"]/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string,
  );

/**
 * Server markup for a dropdown button. The entries are `war-menu-item`
 * children, so the element upgrades in place without rendering them twice.
 */
export function renderWarDropdownButtonSsr(
  label: string,
  items: readonly Pick<WarDropdownButtonItem, 'id' | 'label'>[],
): string {
  const entries = items
    .map(
      (item) =>
        `<war-menu-item item-id="${escape(item.id)}">${escape(item.label)}</war-menu-item>`,
    )
    .join('');
  return `<war-dropdown-button label="${escape(label)}">${entries}</war-dropdown-button>`;
}

/** Small driver for tests in any framework. */
export function warDropdownButtonDriver(element: WarDropdownButton) {
  const nodes = () => [
    ...(element.shadowRoot?.querySelectorAll<HTMLElement>('[part~="item"]') ??
      []),
  ];
  return {
    async open() {
      await element.show();
      await element.updateComplete;
    },
    async close() {
      await element.hide();
    },
    labels: () =>
      nodes().map(
        (node) =>
          node.querySelector('[part="label"]')?.textContent?.trim() ?? '',
      ),
    async choose(id: string) {
      await this.open();
      nodes()
        .find((node) => node.dataset.id === id)
        ?.click();
      await element.updateComplete;
    },
  };
}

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
        ? this.countText(values.length)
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

  private localized(item: WarDropdownButtonItem): WarDropdownButtonItem {
    if (item.children)
      return {
        ...item,
        children: item.children.map((child) => this.localized(child)),
      };
    const parts: string[] = [];
    if (item.count !== undefined) parts.push(this.format.number(item.count));
    if (item.amount !== undefined) {
      const style: Intl.NumberFormatOptions = item.currency
        ? { style: 'currency', currency: item.currency }
        : item.unit
          ? { style: 'unit', unit: item.unit }
          : {};
      parts.push(
        this.format.number(item.amount, { ...this.numberFormat, ...style }),
      );
    }
    if (item.date !== undefined)
      parts.push(this.format.date(new Date(item.date), this.dateFormat));
    return parts.length ? { ...item, meta: parts.join(' · ') } : item;
  }

  protected override get source(): readonly WarDropdownItem[] {
    const adapted =
      this.adapter && this.rawItems
        ? this.rawItems.map(this.adapter)
        : (super.source as readonly WarDropdownButtonItem[]);
    const keep = (items: readonly WarDropdownButtonItem[]) => {
      const out: WarDropdownButtonItem[] = [];
      for (const item of items) {
        if (item.hidden || this.itemRule?.(item) === false) continue;
        const next = this.localized(item);
        out.push(
          next.children ? { ...next, children: keep(next.children) } : next,
        );
      }
      return out;
    };
    // Entries without formatting or children keep their identity, so
    // checkbox state stays on the object the application gave.
    return keep(adapted);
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

  private countText(count: number): string {
    const rule = new Intl.PluralRules(this.format.locale).select(count);
    const text =
      this.pluralMessages?.[rule] ??
      this.pluralMessages?.other ??
      '{count} selected';
    return text.replace('{count}', this.format.number(count));
  }

  protected override get primaryText(): string {
    if (this.multiple && this.values.length)
      return this.countText(this.values.length);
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
    this.nameTrigger();
    this.paint();
  }

  /** Carries the host's accessible name and description to the button. */
  private nameTrigger(): void {
    const button = this.renderRoot.querySelector<HTMLElement>(
      this.split ? '[part="primary-button"]' : '[part~="trigger-button"]',
    );
    if (!button) return;
    const root = this.getRootNode() as Document | ShadowRoot;
    const textOf = (ids: string | null) =>
      ids
        ?.split(/\s+/)
        .map((id) => root.querySelector(`#${CSS.escape(id)}`)?.textContent)
        .join(' ')
        .trim();
    const name =
      textOf(this.getAttribute('aria-labelledby')) ||
      this.getAttribute('aria-label') ||
      (this.iconOnly ? this.label : '');
    const description =
      textOf(this.getAttribute('aria-describedby')) ||
      this.getAttribute('aria-description');
    if (name) button.setAttribute('aria-label', name);
    else if (!this.split) button.removeAttribute('aria-label');
    if (description) button.setAttribute('aria-description', description);
  }

  private paint(): void {
    if (!this.palette?.length) return;
    const groups = [...new Set(this.source.map((item) => item.group ?? ''))];
    for (const node of this.renderRoot.querySelectorAll<HTMLElement>(
      '[part~="item"]',
    )) {
      const item = findItem(this.source, node.dataset.id ?? '');
      const icon = node.querySelector<HTMLElement>('[part="icon-cell"]');
      if (item && icon)
        icon.style.color =
          this.palette[groups.indexOf(item.group ?? '') % this.palette.length]!;
    }
  }
}

defineWarElement('dropdown-button', WarDropdownButton);
