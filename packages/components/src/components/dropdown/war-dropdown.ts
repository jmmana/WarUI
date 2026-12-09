import { cssomStyle } from '../../base/cssom-style.js';
import type { ContrastCheck } from '@warlockcode/warui-themes';
import { html, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarPopover } from '../popover/war-popover.js';
import {
  findItem,
  matchesShortcut,
  rankItem,
  shortcutLabel,
  valueOf,
} from './dropdown-model.js';
import { dropdownStyles } from './dropdown-styles.js';
import { createDropdownTheme, parseDropdownBrand } from './dropdown-theme.js';
import { shareKeydown } from './dropdown-shared.js';
import { moveAcross, switchOnHover, type BarMember } from './dropdown-bar.js';

export interface WarDropdownItem {
  id: string;
  label: string;
  value?: string;
  data?: unknown;
  type?: 'item' | 'checkbox' | 'switch' | 'radio' | 'separator' | 'label';
  radioGroup?: string;
  checked?: boolean;
  disabled?: boolean;
  disabledReason?: string;
  href?: string;
  target?: string;
  icon?: string;
  shortcut?: string;
  description?: string;
  meta?: string;
  badge?: string;
  tooltip?: string;
  tone?: 'danger' | 'primary' | 'muted';
  keywords?: readonly string[];
  keepOpen?: boolean;
  /** Child items open as a submenu. */
  children?: readonly WarDropdownItem[];
  /** Section heading for items that share a group. */
  group?: string;
  pinned?: boolean;
  /** Danger styling, the same as `tone: 'danger'`. */
  destructive?: boolean;
  /** Marked as the current choice without being a checkbox or radio. */
  selected?: boolean;
  /** Asked before the item runs, by elements that guard actions. */
  confirmMessage?: string;
  hidden?: boolean;
  /** Secondary actions beside the item, such as rename or delete. They never replace the main action. */
  actions?: readonly WarDropdownItemAction[];
}
export interface WarDropdownItemAction {
  id: string;
  label: string;
  icon?: string;
  /** Asks again before running: the button turns into a confirmation. */
  confirmMessage?: string;
  tone?: 'danger';
}
export type WarDropdownLayout = 'list' | 'drilldown' | 'cascade' | 'tree';
export type WarDropdownIndicator = 'check' | 'bar' | 'dot';
export type WarDropdownSurface = 'raised' | 'flat' | 'glass';
export interface WarDropdownSelectDetail {
  id: string;
  value: string;
  item: WarDropdownItem;
  path: string[];
}
export interface WarDropdownState {
  open: boolean;
  placement: string;
  loading: boolean;
  error: string;
  step: number;
  pinned: boolean;
  active: string;
  values: string[];
  query: string;
  visible: number;
}

const asBoolean = {
  fromAttribute: (value: string | null) => value !== 'false',
  toAttribute: (value: boolean) => (value ? null : 'false'),
};

/**
 * Menu or select-like list that drops from a button: actions, links, selection,
 * submenus and search. Built on `war-popover`, so triggers and positioning match.
 * Without a `trigger` slot it renders its own button.
 * @tag war-dropdown
 * @slot trigger - Custom trigger element.
 * @slot header - Fixed content above the items.
 * @slot footer - Fixed content below the items.
 * @slot empty - Shown when no item matches.
 * @fires {CustomEvent<WarDropdownSelectDetail>} war-select - An item was activated.
 * @fires {CustomEvent<{value: string, values: string[]}>} war-change - The selection changed.
 * @fires {CustomEvent<{value: string, values: string[]}>} war-before-change - Cancel it to keep the old selection.
 * @fires {CustomEvent<{id: string}>} war-highlight - The active item changed.
 * @fires {CustomEvent<{query: string, count: number}>} war-search - The search text changed.
 * @fires {CustomEvent<{label: string}>} war-create - A new item was requested.
 * @fires {CustomEvent<{ids: string[]}>} war-reorder - Items were reordered.
 * @fires {CustomEvent<{href: string}>} war-navigate - A link item was activated; cancel it to route yourself.
 * @csspart trigger - Built-in trigger button.
 * @csspart main-action - Main button of a split trigger.
 * @csspart panel - The floating list.
 * @csspart item - One item.
 * @csspart shortcut - Keyboard hint.
 * @csspart submenu - Child list.
 * @csspart search - Search input.
 */
export class WarDropdown extends WarPopover {
  static formAssociated = true;

  static override properties = {
    ...WarPopover.properties,
    items: { attribute: false },
    placeholder: {},
    selectable: { type: Boolean },
    multiple: { type: Boolean },
    values: { attribute: false },
    defaultValue: { attribute: 'default-value' },
    closeOnSelect: { converter: asBoolean, attribute: 'close-on-select' },
    brand: {},
    lazyPanel: { converter: asBoolean, attribute: 'lazy-panel' },
    menuBar: { attribute: 'menu-bar' },
    hoverSwitch: { converter: asBoolean, attribute: 'hover-switch' },
    minSelected: { type: Number, attribute: 'min-selected' },
    maxSelected: { type: Number, attribute: 'max-selected' },
    limitMessage: { attribute: 'limit-message' },
    selectAll: { type: Boolean, attribute: 'select-all' },
    beforeChange: { attribute: false },
    triggerRender: { attribute: false },
    splitButton: { type: Boolean, attribute: 'split-button' },
    defaultAction: { attribute: 'default-action' },
    rememberLast: { type: Boolean, attribute: 'remember-last' },
    triggerBadge: { attribute: 'trigger-badge' },
    disabledReason: { attribute: 'disabled-reason' },
    busy: { type: Boolean },
    storageKey: { attribute: 'storage-key' },
    recent: { type: Boolean },
    maxRecent: { type: Number, attribute: 'max-recent' },
    favorites: { attribute: false },
    searchable: { type: Boolean },
    filterFn: { attribute: false },
    ignoreAccents: { converter: asBoolean, attribute: 'ignore-accents' },
    loadItems: { attribute: false },
    debounce: { type: Number },
    minChars: { type: Number, attribute: 'min-chars' },
    loadMore: { attribute: false },
    allowCreate: { type: Boolean, attribute: 'allow-create' },
    createLabel: { attribute: 'create-label' },
    emptyMessage: { attribute: 'empty-message' },
    searchPlaceholder: { attribute: 'search-placeholder' },
    submenuIcon: { attribute: 'submenu-icon' },
    sortItems: { type: Boolean, attribute: 'sort-items' },
    comparer: { attribute: false },
    stickyHeadings: { type: Boolean, attribute: 'sticky-headings' },
    collapsible: { type: Boolean },
    layout: {},
    columns: { type: Number },
    maxDepth: { type: Number, attribute: 'max-depth' },
    safeDelay: { type: Number, attribute: 'safe-delay' },
    reorderable: { type: Boolean },
    virtual: { type: Boolean },
    itemHeight: { type: Number, attribute: 'item-height' },
    itemTemplate: { attribute: false },
    formatValue: { attribute: false },
    keyNames: { attribute: false },
    registerShortcuts: { type: Boolean, attribute: 'register-shortcuts' },
    loop: { converter: asBoolean },
    initialFocus: { attribute: 'initial-focus' },
    focusMode: { attribute: 'focus-mode' },
    tabBehaviour: { attribute: 'tab-behaviour' },
    focusableDisabled: { type: Boolean, attribute: 'focusable-disabled' },
    indicator: {},
    surface: {},
    required: { type: Boolean },
    active: { state: true },
    query: { state: true },
    path: { state: true },
    loaded_: { state: true },
    scrolled: { state: true },
    collapsed: { state: true },
    note: { state: true },
  };

  static override styles: CSSResultGroup = [WarPopover.styles, dropdownStyles];

  declare items: readonly WarDropdownItem[] | undefined;
  declare placeholder: string;
  /** Items act as options: choosing one sets `value`. */
  declare selectable: boolean;
  declare multiple: boolean;
  declare values: string[];
  declare defaultValue: string;
  declare closeOnSelect: boolean;
  /** Name of a menu bar group: dropdowns sharing it behave like desktop menus. */
  declare menuBar: string;
  /** Brand colour (`#hex`) or JSON `{color, radius, font, scheme}`: builds a full theme with contrast checks. */
  declare brand: string;
  /** Render the item list only while the panel is open, so hundreds of triggers stay light. */
  declare lazyPanel: boolean;
  /** In a menu bar, hovering a neighbour opens it while another is open. */
  declare hoverSwitch: boolean;
  declare minSelected: number;
  declare maxSelected: number;
  declare limitMessage: string;
  declare selectAll: boolean;
  declare beforeChange:
    ((values: string[]) => boolean | Promise<boolean>) | undefined;
  declare triggerRender:
    ((selected: readonly WarDropdownItem[]) => unknown) | undefined;
  declare splitButton: boolean;
  declare defaultAction: string;
  declare rememberLast: boolean;
  declare triggerBadge: string;
  declare disabledReason: string;
  declare busy: boolean;
  /** Saves the selection and recent items under this key. */
  declare storageKey: string;
  declare recent: boolean;
  declare maxRecent: number;
  declare favorites: readonly string[] | undefined;
  declare searchable: boolean;
  declare filterFn:
    ((item: WarDropdownItem, query: string) => number) | undefined;
  declare ignoreAccents: boolean;
  declare loadItems:
    | ((
        query: string,
        signal: AbortSignal,
      ) => Promise<readonly WarDropdownItem[]>)
    | undefined;
  declare debounce: number;
  declare minChars: number;
  declare loadMore:
    ((offset: number) => Promise<readonly WarDropdownItem[]>) | undefined;
  declare allowCreate: boolean;
  declare createLabel: string;
  declare emptyMessage: string;
  declare searchPlaceholder: string;
  /** Replaces the chevron of items with children. */
  declare submenuIcon: string;
  declare sortItems: boolean;
  declare comparer:
    ((a: WarDropdownItem, b: WarDropdownItem) => number) | undefined;
  declare stickyHeadings: boolean;
  declare collapsible: boolean;
  declare layout: WarDropdownLayout;
  declare columns: number;
  declare maxDepth: number;
  /** Time a submenu stays while the pointer crosses other items. */
  declare safeDelay: number;
  declare reorderable: boolean;
  declare virtual: boolean;
  declare itemHeight: number;
  declare itemTemplate: ((item: WarDropdownItem) => unknown) | undefined;
  declare formatValue: ((value: string) => string) | undefined;
  declare keyNames: Record<string, string> | undefined;
  declare registerShortcuts: boolean;
  declare loop: boolean;
  declare initialFocus: 'first' | 'last' | 'selected' | 'none';
  declare focusMode: 'roving' | 'activedescendant';
  declare tabBehaviour: 'close' | 'trap' | 'natural';
  declare focusableDisabled: boolean;
  declare indicator: WarDropdownIndicator;
  declare surface: WarDropdownSurface;
  declare required: boolean;

  declare private active: string;
  declare private query: string;
  /** Ids of the open submenu chain. */
  declare private path: string[];
  declare private loaded_: readonly WarDropdownItem[] | undefined;
  declare private scrolled: number;
  declare private collapsed: string[];
  declare private note: string;

  private readonly internals = this.attachInternals?.();
  private recentIds: string[] = [];
  private lastAction = '';
  private typed = '';
  private typeTimer?: ReturnType<typeof setTimeout>;
  private searchTimer?: ReturnType<typeof setTimeout>;
  private subTimer?: ReturnType<typeof setTimeout>;
  private request_?: AbortController;
  private readonly results = new Map<string, readonly WarDropdownItem[]>();
  private fetchingMore = false;
  private noMore = false;

  constructor() {
    super();
    Object.assign(this, {
      placement: 'bottom-start',
      variant: 'menu',
      pattern: 'menu',
      offset: 4,
      transition: 'fade',
      duration: 100,
      placeholder: '',
      selectable: false,
      multiple: false,
      values: [],
      defaultValue: '',
      closeOnSelect: true,
      minSelected: 0,
      maxSelected: 0,
      limitMessage: '',
      selectAll: false,
      splitButton: false,
      defaultAction: '',
      menuBar: '',
      brand: '',
      lazyPanel: true,
      hoverSwitch: true,
      rememberLast: false,
      triggerBadge: '',
      disabledReason: '',
      busy: false,
      storageKey: '',
      recent: false,
      maxRecent: 3,
      searchable: false,
      ignoreAccents: true,
      debounce: 0,
      minChars: 0,
      allowCreate: false,
      createLabel: '',
      emptyMessage: '',
      searchPlaceholder: '',
      submenuIcon: '',
      sortItems: false,
      stickyHeadings: false,
      collapsible: false,
      layout: 'list',
      columns: 1,
      maxDepth: 5,
      safeDelay: 250,
      reorderable: false,
      virtual: false,
      itemHeight: 32,
      registerShortcuts: false,
      loop: true,
      initialFocus: 'first',
      focusMode: 'roving',
      tabBehaviour: 'close',
      focusableDisabled: false,
      indicator: 'check',
      surface: 'raised',
      required: false,
      active: '',
      query: '',
      path: [],
      scrolled: 0,
      collapsed: [],
      note: '',
    } satisfies Partial<Record<string, unknown>>);
  }

  private get mac(): boolean {
    return /Mac|iPhone|iPad/.test(navigator.platform);
  }

  protected get source(): readonly WarDropdownItem[] {
    // Malformed entries are skipped rather than allowed to break rendering.
    return (this.loaded_ ?? this.items ?? []).filter((item) => !!item?.id);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.defaultValue && !this.value) this.value = this.defaultValue;
    this.restore();
    const onShortcut = (event: KeyboardEvent) => {
      if (!this.registerShortcuts || this.disabled) return;
      const walk = (items: readonly WarDropdownItem[]): boolean =>
        items.some((item) => {
          if (item.children) return walk(item.children);
          if (
            !item.shortcut ||
            item.disabled ||
            !matchesShortcut(event, item.shortcut, this.mac)
          )
            return false;
          event.preventDefault();
          void this.activateItem(item);
          return true;
        });
      walk(this.source);
    };
    const asMember = this as unknown as BarMember;
    const onEnter = () => void switchOnHover(asMember);
    const onBarKey = (event: KeyboardEvent) => {
      const trigger = this.triggerElement();
      if (!trigger || !event.composedPath().includes(trigger)) return;
      void moveAcross(
        asMember,
        event.key,
        getComputedStyle(this).direction === 'rtl',
      ).then((moved) => moved && event.preventDefault());
      if (
        this.menuBar &&
        (event.key === 'ArrowLeft' || event.key === 'ArrowRight')
      )
        event.preventDefault();
    };
    this.addEventListener('pointerenter', onEnter);
    this.addEventListener('keydown', onBarKey);
    this.disposables.add(() => {
      this.removeEventListener('pointerenter', onEnter);
      this.removeEventListener('keydown', onBarKey);
    });
    this.disposables.add(shareKeydown(this.ownerDocument, onShortcut));
  }

  override disconnectedCallback(): void {
    clearTimeout(this.typeTimer);
    clearTimeout(this.searchTimer);
    clearTimeout(this.subTimer);
    this.request_?.abort();
    super.disconnectedCallback();
  }

  private restore(): void {
    if (!this.storageKey) return;
    try {
      const saved = JSON.parse(
        localStorage.getItem(`war-dropdown:${this.storageKey}`) ?? 'null',
      ) as { value?: string; values?: string[]; recent?: string[] } | null;
      if (!saved) return;
      this.value = saved.value ?? this.value;
      this.values = saved.values ?? this.values;
      this.recentIds = saved.recent ?? [];
    } catch {
      /* storage disabled or corrupt */
    }
  }

  private save(): void {
    if (!this.storageKey) return;
    try {
      localStorage.setItem(
        `war-dropdown:${this.storageKey}`,
        JSON.stringify({
          value: this.value,
          values: this.values,
          recent: this.recentIds,
        }),
      );
    } catch {
      /* storage disabled */
    }
  }

  /** `true` when the selection differs from the default. */
  get dirty(): boolean {
    return this.multiple
      ? this.values.length > 0
      : this.value !== this.defaultValue;
  }

  /** Returns to `defaultValue`. */
  reset(): void {
    this.value = this.defaultValue;
    this.values = [];
    this.save();
    this.fire('change', { value: this.value, values: this.values });
  }

  formResetCallback(): void {
    this.reset();
  }

  /** `true` when a required selection is present. */
  checkValidity(): boolean {
    return (
      !this.required || (this.multiple ? this.values.length > 0 : !!this.value)
    );
  }

  /** Items of the current level after search, ordering and recents. */
  visibleItems(
    items: readonly WarDropdownItem[] = this.levelItems(),
  ): WarDropdownItem[] {
    const locale = this.format.locale;
    const query = this.query;
    let list = [...items];
    if (query && !this.loadItems) {
      list = list
        .map((item) => ({
          item,
          rank: this.filterFn
            ? this.filterFn(item, query)
            : rankItem(item, query, locale, this.ignoreAccents),
        }))
        .filter(({ rank }) => rank >= 0)
        .sort((a, b) => a.rank - b.rank)
        .map(({ item }) => item);
    } else if (this.comparer) list.sort(this.comparer);
    else if (this.sortItems) {
      const collator = new Intl.Collator(locale);
      list.sort((a, b) => collator.compare(a.label, b.label));
    }
    if (!query) {
      const first = (ids: readonly string[], group: string) => {
        const found = ids
          .map((id) => list.find((item) => item.id === id))
          .filter((item): item is WarDropdownItem => !!item);
        list = [
          ...found.map((item) => ({ ...item, group })),
          ...list.filter((item) => !found.some((f) => f.id === item.id)),
        ];
      };
      if (this.recent && this.recentIds.length) first(this.recentIds, 'Recent');
      if (this.favorites?.length) first(this.favorites, 'Favorites');
      list.sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
    }
    return list;
  }

  private levelItems(): readonly WarDropdownItem[] {
    if (this.layout !== 'drilldown' || !this.path.length) return this.source;
    return findItem(this.source, this.path.at(-1)!)?.children ?? [];
  }

  override getState(): WarDropdownState {
    return {
      ...super.getState(),
      active: this.active,
      values: this.multiple ? [...this.values] : this.value ? [this.value] : [],
      query: this.query,
      visible: this.visibleItems().length,
    };
  }

  private isChecked(item: WarDropdownItem): boolean {
    if (
      item.type === 'checkbox' ||
      item.type === 'switch' ||
      item.type === 'radio'
    )
      return !!item.checked;
    return this.multiple
      ? this.values.includes(valueOf(item))
      : this.selectable && this.value === valueOf(item);
  }

  private async commit(value: string, values: string[]): Promise<boolean> {
    const detail = { value, values };
    if (!this.fire('before-change', detail, true)) return false;
    if (this.beforeChange) {
      const next = this.multiple ? values : [value];
      if (!(await this.beforeChange(next))) return false;
    }
    this.value = value;
    this.values = values;
    this.save();
    this.fire('change', detail);
    return true;
  }

  protected warn(text: string): void {
    this.note = text;
    this.fire('announce', { message: text });
  }

  /** Selects or clears every enabled item in multiple mode. */
  async toggleAll(): Promise<void> {
    const all = this.source
      .filter((i) => !i.disabled && i.type !== 'separator')
      .map(valueOf);
    const next = all.every((v) => this.values.includes(v)) ? [] : all;
    await this.commit(
      '',
      this.maxSelected ? next.slice(0, this.maxSelected) : next,
    );
  }

  /** Activates an item as if the user chose it. */
  async activateItem(item: WarDropdownItem | string): Promise<void> {
    const found = typeof item === 'string' ? findItem(this.source, item) : item;
    if (!found || found.disabled) {
      if (found?.disabledReason) this.warn(found.disabledReason);
      return;
    }
    if (found.children) {
      this.openSubmenu(found.id, true);
      return;
    }
    const value = valueOf(found);
    this.note = '';
    if (found.type === 'checkbox' || found.type === 'switch')
      found.checked = !found.checked;
    else if (found.type === 'radio') {
      const clear = (items: readonly WarDropdownItem[]) => {
        for (const other of items) {
          if (other.radioGroup === found.radioGroup && other.type === 'radio')
            other.checked = other.id === found.id;
          if (other.children) clear(other.children);
        }
      };
      clear(this.source);
      found.checked = true;
    } else if (this.multiple) {
      const has = this.values.includes(value);
      if (!has && this.maxSelected && this.values.length >= this.maxSelected) {
        this.warn(this.limitMessage || `Choose at most ${this.maxSelected}`);
        return;
      }
      if (has && this.values.length <= this.minSelected) {
        this.warn(this.limitMessage || `Keep at least ${this.minSelected}`);
        return;
      }
      const next = has
        ? this.values.filter((v) => v !== value)
        : [...this.values, value];
      if (!(await this.commit('', next))) return;
    } else if (this.selectable) {
      if (!(await this.commit(value, []))) return;
    }
    if (this.rememberLast) this.lastAction = found.id;
    if (this.recent) {
      this.recentIds = [
        found.id,
        ...this.recentIds.filter((id) => id !== found.id),
      ].slice(0, this.maxRecent);
      this.save();
    }
    this.fire('select', {
      id: found.id,
      value,
      item: found,
      path: [...this.path, found.id],
      ...(found.type === 'checkbox' ||
      found.type === 'switch' ||
      found.type === 'radio'
        ? { checked: !!found.checked }
        : {}),
    });
    this.requestUpdate();
    const stays =
      found.keepOpen ??
      (this.multiple ||
        found.type === 'checkbox' ||
        found.type === 'switch' ||
        !this.closeOnSelect);
    if (!stays) void this.hide('select');
  }

  private create(): void {
    const label = this.query.trim();
    this.fire('create', { label });
    const item = { id: label, label };
    this.items = [...this.source, item];
    this.loaded_ = undefined;
    this.query = '';
    void this.activateItem(item);
  }

  private async search(query: string): Promise<void> {
    this.query = query;
    this.noMore = false;
    clearTimeout(this.searchTimer);
    if (this.loadItems) {
      this.searchTimer = setTimeout(
        () => void this.fetch(query),
        this.debounce,
      );
    }
    await this.updateComplete;
    const count = this.visibleItems().length;
    this.active = this.visibleItems()[0]?.id ?? '';
    this.fire('search', { query, count });
  }

  private async fetch(query: string): Promise<void> {
    if (!this.loadItems || query.length < this.minChars) return;
    const cached = this.cache ? this.results.get(query) : undefined;
    this.request_?.abort();
    if (cached) {
      this.loaded_ = cached;
      this.loading = false;
      return;
    }
    const abort = (this.request_ = new AbortController());
    this.loading = true;
    this.error = '';
    try {
      const items = await this.loadItems(query, abort.signal);
      if (abort.signal.aborted) return;
      this.results.set(query, items);
      this.loaded_ = items;
    } catch (error) {
      if (abort.signal.aborted) return;
      this.error = this.text('popoverError');
      this.fire('error', { error: String(error) });
    }
    this.loading = false;
  }

  /** Loads asynchronous items again, keeping the active item. */
  override async refresh(): Promise<void> {
    if (!this.loadItems) return super.refresh();
    this.results.delete(this.query);
    await this.fetch(this.query);
  }

  override retry(): Promise<void> {
    this.error = '';
    return this.refresh();
  }

  private readonly onScroll = async (event: Event): Promise<void> => {
    const box = event.target as HTMLElement;
    this.scrolled = box.scrollTop;
    if (
      !this.loadMore ||
      this.fetchingMore ||
      this.noMore ||
      box.scrollTop + box.clientHeight < box.scrollHeight - this.itemHeight
    )
      return;
    this.fetchingMore = true;
    try {
      const more = await this.loadMore(this.source.length);
      if (!more.length) this.noMore = true;
      this.loaded_ = [...this.source, ...more];
    } finally {
      this.fetchingMore = false;
    }
  };

  protected openSubmenu(id: string, focusChild: boolean): void {
    clearTimeout(this.subTimer);
    const parents = this.parentsOf(id);
    if (this.layout === 'tree') {
      this.path = this.path.includes(id)
        ? this.path.filter((p) => p !== id)
        : [...this.path, id];
    } else if (parents.length < this.maxDepth) this.path = [...parents, id];
    if (!focusChild) return;
    void this.updateComplete.then(() => {
      const first = findItem(this.source, id)?.children?.find(
        (c) => !c.disabled && c.type !== 'separator',
      );
      if (first) this.activate_(first.id);
    });
  }

  private parentsOf(
    id: string,
    items: readonly WarDropdownItem[] = this.source,
    trail: string[] = [],
  ): string[] {
    for (const item of items) {
      if (item.id === id) return trail;
      if (item.children) {
        const found = this.parentsOf(id, item.children, [...trail, item.id]);
        if (found.length) return found;
      }
    }
    return [];
  }

  private elements(): HTMLElement[] {
    return [...this.renderRoot.querySelectorAll<HTMLElement>('[part~="item"]')];
  }

  private activate_(id: string, focus = true): void {
    if (this.active !== id) {
      this.active = id;
      this.fire('highlight', { id });
    }
    if (!focus) return;
    void this.updateComplete.then(() => {
      const element = this.elements().find((e) => e.dataset.id === id);
      element?.scrollIntoView?.({ block: 'nearest' });
      if (this.focusMode === 'roving') element?.focus();
    });
  }

  override focusPanel(): void {
    void this.updateComplete.then(() => {
      const search =
        this.renderRoot.querySelector<HTMLElement>('[part="search"]');
      const list = this.visibleItems().filter((i) => this.reachable(i));
      const chosen =
        this.initialFocus === 'last'
          ? list.at(-1)
          : this.initialFocus === 'selected'
            ? (list.find((i) => this.isChecked(i)) ?? list[0])
            : list[0];
      if (this.initialFocus !== 'none' && chosen)
        this.activate_(chosen.id, !search);
      if (search) search.focus();
      else if (this.focusMode === 'activedescendant' || !chosen)
        this.renderRoot
          .querySelector<HTMLElement>('[role="menu"],[role="listbox"]')
          ?.focus();
    });
  }

  private reachable(item: WarDropdownItem): boolean {
    return (
      item.type !== 'separator' &&
      item.type !== 'label' &&
      (!item.disabled || this.focusableDisabled)
    );
  }

  private move(by: number, from: string, absolute?: 'first' | 'last'): void {
    const parents = this.parentsOf(from);
    const level =
      this.layout !== 'drilldown' && parents.length
        ? (findItem(this.source, parents.at(-1)!)?.children ?? [])
        : this.visibleItems();
    const list = level.filter((i) => this.reachable(i));
    if (!list.length) return;
    const index = list.findIndex((i) => i.id === from);
    let next = index + by;
    if (absolute) next = absolute === 'first' ? 0 : list.length - 1;
    else if (this.loop) next = (next + list.length) % list.length;
    else next = Math.min(list.length - 1, Math.max(0, next));
    if (this.virtual) this.scrollVirtual(list[next]!.id);
    this.activate_(list[next]!.id);
  }

  private scrollVirtual(id: string): void {
    const index = this.visibleItems().findIndex((i) => i.id === id);
    const box = this.renderRoot.querySelector<HTMLElement>('[part="viewport"]');
    if (!box) return;
    const top = index * this.itemHeight;
    if (top < box.scrollTop) box.scrollTop = top;
    else if (top + this.itemHeight > box.scrollTop + box.clientHeight)
      box.scrollTop = top + this.itemHeight - box.clientHeight;
    this.scrolled = box.scrollTop;
  }

  private readonly onListKey = (event: KeyboardEvent): void => {
    const search = (event.composedPath()[0] as Element).matches?.(
      '[part="search"]',
    );
    const id = this.active;
    const item = findItem(this.source, id);
    const rtl = this.direction === 'rtl';
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    const columns = this.columns > 1 ? this.columns : 1;
    if (event.key === 'ArrowDown') this.move(columns, id);
    else if (event.key === 'ArrowUp') this.move(-columns, id);
    else if (event.key === 'Home' && !search) this.move(0, id, 'first');
    else if (event.key === 'End' && !search) this.move(0, id, 'last');
    else if (event.key === forward && item?.children)
      this.openSubmenu(id, true);
    else if (event.key === forward && columns > 1) this.move(1, id);
    else if (event.key === back && columns > 1 && !this.path.length)
      this.move(-1, id);
    else if (event.key === back && this.path.length) this.closeLevel();
    else if ((event.key === 'Enter' || (event.key === ' ' && !search)) && item)
      void this.activateItem(item);
    else if (event.key === 'Escape' && this.path.length) this.closeLevel();
    else if (event.key === 'Tab') {
      if (this.tabBehaviour === 'close') void this.hide('blur');
      else if (this.tabBehaviour === 'trap') {
        event.preventDefault();
        this.move(event.shiftKey ? -1 : 1, id);
      }
      return;
    } else if (
      !search &&
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey
    ) {
      clearTimeout(this.typeTimer);
      this.typed += event.key.toLowerCase();
      this.typeTimer = setTimeout(() => (this.typed = ''), 600);
      const found = this.visibleItems().find(
        (i) =>
          this.reachable(i) && i.label.toLowerCase().startsWith(this.typed),
      );
      if (found) this.activate_(found.id);
    } else return;
    event.preventDefault();
    event.stopPropagation();
  };

  /** Goes up one submenu level; returns `false` when already at the top. */
  goBack(): boolean {
    if (!this.path.length) return false;
    this.closeLevel();
    return true;
  }

  private closeLevel(): void {
    const parent = this.path.at(-1)!;
    this.path = this.path.slice(0, -1);
    this.activate_(parent);
  }

  private move_(from: string, to: string): void {
    const list = [...this.source];
    const a = list.findIndex((i) => i.id === from);
    const b = list.findIndex((i) => i.id === to);
    if (a < 0 || b < 0 || a === b) return;
    list.splice(b, 0, ...list.splice(a, 1));
    this.items = list;
    this.loaded_ = undefined;
    this.fire('reorder', { ids: list.map((i) => i.id) });
  }

  private highlighted(item: WarDropdownItem): unknown {
    const query = this.query.trim().toLowerCase();
    const at = query ? item.label.toLowerCase().indexOf(query) : -1;
    if (at < 0) return item.label;
    const end = at + query.length;
    return html`${item.label.slice(0, at)}<mark>${item.label.slice(at, end)}</mark>${item.label.slice(end)}`;
  }

  private content_(item: WarDropdownItem): unknown {
    if (this.itemTemplate) {
      // A broken template costs its decoration, not the whole menu.
      try {
        return this.itemTemplate(item);
      } catch (error) {
        queueMicrotask(() => this.fire('error', { error: String(error) }));
        return html`<span part="label">${item.label}</span>`;
      }
    }
    const checkable =
      this.selectable ||
      this.multiple ||
      item.type === 'checkbox' ||
      item.type === 'switch' ||
      item.type === 'radio';
    return html`${
        item.type === 'switch'
          ? html`<span
              part="switch"
              aria-hidden="true"
              ?data-on=${this.isChecked(item)}
            ></span>`
          : checkable
            ? html`<span part="check" aria-hidden="true"
                >${
                  this.isChecked(item)
                    ? this.indicator === 'dot' || item.type === 'radio'
                      ? '●'
                      : '✓'
                    : ''
                }</span
              >`
            : nothing
      }
      ${
        item.icon
          ? html`<span part="icon-cell" aria-hidden="true">${item.icon}</span>`
          : nothing
      }
      <span part="label"
        ><bdi>${this.highlighted(item)}</bdi>${
          item.description
            ? html`<span part="description">${item.description}</span>`
            : nothing
        }</span
      >
      ${item.meta ? html`<span part="meta">${item.meta}</span>` : nothing}
      ${item.badge ? html`<span part="badge">${item.badge}</span>` : nothing}
      ${
        item.shortcut
          ? html`<kbd part="shortcut"
              >${shortcutLabel(item.shortcut, this.mac, this.keyNames)}</kbd
            >`
          : nothing
      }
      ${
        item.children
          ? html`<span aria-hidden="true"
              >${
                this.layout === 'tree'
                  ? this.path.includes(item.id)
                    ? '▾'
                    : '▸'
                  : this.direction === 'rtl'
                    ? '‹'
                    : '›'
              }</span
            >`
          : nothing
      }`;
  }

  private entry(item: WarDropdownItem, index: number, total: number): unknown {
    if (item.type === 'separator') return html`<li role="separator"></li>`;
    if (item.type === 'label')
      return html`<li part="group-label" role="presentation">
        ${item.label}
      </li>`;
    const listbox = this.pattern === 'listbox';
    const checkable =
      item.type === 'checkbox' ||
      item.type === 'switch' ||
      item.type === 'radio';
    const role = listbox
      ? 'option'
      : item.type === 'radio'
        ? 'menuitemradio'
        : item.type === 'checkbox' || item.type === 'switch' || this.multiple
          ? 'menuitemcheckbox'
          : this.selectable
            ? 'menuitemradio'
            : 'menuitem';
    const open = this.path.includes(item.id);
    const common = {
      active: this.active === item.id,
      checked:
        !listbox && (checkable || this.selectable || this.multiple)
          ? String(this.isChecked(item))
          : nothing,
    };
    const enter = () => {
      this.activate_(item.id, false);
      clearTimeout(this.subTimer);
      if (this.layout === 'drilldown' || this.layout === 'tree') return;
      // The delay lets the pointer cross siblings on its way into a submenu.
      this.subTimer = setTimeout(() => {
        if (item.children) this.openSubmenu(item.id, false);
        else this.path = this.parentsOf(item.id);
      }, this.safeDelay);
    };
    const click = (event: Event) => {
      event.stopPropagation();
      if (item.href && !item.disabled) {
        if (!this.fire('navigate', { href: item.href }, true))
          event.preventDefault();
      }
      void this.activateItem(item);
    };
    const body = item.href
      ? html`<a
          part="item"
          role=${role}
          id=${`item-${item.id}`}
          data-id=${item.id}
          ?data-active=${common.active}
          tabindex=${common.active ? '0' : '-1'}
          href=${item.href}
          target=${item.target ?? nothing}
          rel=${item.target === '_blank' ? 'noopener' : nothing}
          title=${item.tooltip ?? nothing}
          @click=${click}
          @pointerenter=${enter}
          >${this.content_(item)}</a
        >`
      : html`<button
          type="button"
          part="item"
          role=${role}
          id=${`item-${item.id}`}
          data-id=${item.id}
          data-item-tone=${item.tone ?? (item.destructive ? 'danger' : nothing)}
          ?data-selected=${!!item.selected}
          aria-current=${item.selected ? 'true' : nothing}
          ?data-active=${common.active}
          tabindex=${common.active && this.focusMode === 'roving' ? '0' : '-1'}
          aria-checked=${common.checked}
          aria-roledescription=${item.type === 'switch' ? 'switch' : nothing}
          aria-selected=${listbox ? String(this.isChecked(item)) : nothing}
          aria-disabled=${item.disabled ? 'true' : nothing}
          aria-haspopup=${item.children ? 'menu' : nothing}
          aria-expanded=${item.children ? String(open) : nothing}
          aria-posinset=${index + 1}
          aria-setsize=${total}
          title=${
            item.disabled
              ? (item.disabledReason ?? nothing)
              : (item.tooltip ?? nothing)
          }
          draggable=${this.reorderable ? 'true' : nothing}
          @dragstart=${(e: DragEvent) =>
            e.dataTransfer?.setData('text/plain', item.id)}
          @dragover=${(e: DragEvent) => this.reorderable && e.preventDefault()}
          @drop=${(e: DragEvent) => {
            e.preventDefault();
            this.move_(e.dataTransfer?.getData('text/plain') ?? '', item.id);
          }}
          @keydown=${(e: KeyboardEvent) => {
            if (
              e.key === 'ArrowRight' &&
              item.actions?.length &&
              !item.children
            ) {
              e.preventDefault();
              e.stopPropagation();
              (e.currentTarget as HTMLElement)
                .closest('li')
                ?.querySelector<HTMLElement>('[part="action"]')
                ?.focus();
              return;
            }
            if (!this.reorderable || !e.altKey) return;
            const list = this.source;
            const at = list.findIndex((i) => i.id === item.id);
            const to =
              list[
                at + (e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0)
              ];
            if (to && to.id !== item.id) {
              e.preventDefault();
              e.stopPropagation();
              this.move_(item.id, to.id);
              this.activate_(item.id);
            }
          }}
          @click=${click}
          @pointerenter=${enter}
        >
          ${this.content_(item)}
        </button>`;
    const sub =
      item.children && open && this.layout === 'list'
        ? html`<div part="submenu">${this.list(item.children, 'menu')}</div>`
        : item.children && open && this.layout === 'tree'
          ? html`<div part="tree-children">
              ${this.list(item.children, 'group')}
            </div>`
          : nothing;
    return html`<li role="none" ?data-has-actions=${!!item.actions?.length}>
      ${body}${this.renderActions(item)}${sub}
    </li>`;
  }

  private confirming = '';

  private renderActions(item: WarDropdownItem): unknown {
    if (!item.actions?.length) return nothing;
    const main = (event: Event) =>
      (event.currentTarget as HTMLElement)
        .closest('li')
        ?.querySelector<HTMLElement>('[part~="item"]')
        ?.focus();
    return html`<span part="actions" role="group" aria-label=${item.label}>
      ${item.actions.map((action) => {
        const asking = this.confirming === `${item.id}:${action.id}`;
        return html`<button
          type="button"
          part="action"
          tabindex="-1"
          data-action=${action.id}
          data-item=${item.id}
          data-item-tone=${action.tone ?? nothing}
          aria-label=${asking ? (action.confirmMessage ?? action.label) : `${action.label}: ${item.label}`}
          @click=${(event: Event) => {
            event.stopPropagation();
            if (action.confirmMessage && !asking) {
              this.confirming = `${item.id}:${action.id}`;
              this.requestUpdate();
              return;
            }
            this.confirming = '';
            this.fire('item-action', { id: item.id, action: action.id });
            this.requestUpdate();
          }}
          @keydown=${(event: KeyboardEvent) => {
            const list = [
              ...(
                event.currentTarget as HTMLElement
              ).parentElement!.querySelectorAll<HTMLElement>('[part="action"]'),
            ];
            const at = list.indexOf(event.currentTarget as HTMLElement);
            const next =
              event.key === 'ArrowRight'
                ? list[at + 1]
                : event.key === 'ArrowLeft'
                  ? list[at - 1]
                  : undefined;
            if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
              event.preventDefault();
              event.stopPropagation();
              if (next) next.focus();
              else if (event.key === 'ArrowLeft') main(event);
            } else if (event.key === 'Escape') {
              event.preventDefault();
              event.stopPropagation();
              this.confirming = '';
              this.requestUpdate();
              main(event);
            } else event.stopPropagation();
          }}
        >
          ${asking ? (action.confirmMessage ?? action.label) : (action.icon ?? action.label)}
        </button>`;
      })}
    </span>`;
  }

  private list(
    items: readonly WarDropdownItem[],
    role: string,
    offset = 0,
    total = items.filter((i) => this.reachable(i)).length,
  ): unknown {
    const groups = new Map<string, WarDropdownItem[]>();
    for (const item of items) {
      const key = item.group ?? '';
      groups.set(key, [...(groups.get(key) ?? []), item]);
    }
    let position = offset;
    const row = (item: WarDropdownItem) =>
      this.entry(item, this.reachable(item) ? position++ : position, total);
    return html`<ul
      role=${role}
      tabindex="-1"
      aria-label=${this.label_()}
      aria-multiselectable=${
        role === 'listbox' && this.multiple ? 'true' : nothing
      }
      aria-activedescendant=${
        this.focusMode === 'activedescendant' && this.active
          ? `item-${this.active}`
          : nothing
      }
    >
      ${[...groups].map(([group, members]) => {
        if (!group) return members.map(row);
        const folded = this.collapsed.includes(group);
        return html`<li role="none">
          ${
            this.collapsible
              ? html`<button
                  type="button"
                  part="group-label"
                  aria-expanded=${String(!folded)}
                  @click=${(e: Event) => {
                    e.stopPropagation();
                    this.collapsed = folded
                      ? this.collapsed.filter((g) => g !== group)
                      : [...this.collapsed, group];
                  }}
                >
                  ${folded ? '▸' : '▾'} ${group}
                </button>`
              : html`<div part="group-label" id=${`group-${group}`}>
                  ${group}
                </div>`
          }
          <ul role="group" aria-label=${group} ?hidden=${folded}>
            ${members.map(row)}
          </ul>
        </li>`;
      })}
    </ul>`;
  }

  private label_(): string {
    return this.label || this.heading || this.placeholder || 'Menu';
  }

  protected override renderBody(): unknown {
    if (this.lazyPanel && !this.present && !this.inline) return nothing;
    const items = this.visibleItems();
    const role = this.pattern === 'listbox' ? 'listbox' : 'menu';
    const total = items.filter((i) => this.reachable(i)).length;
    let inner: unknown;
    if (this.error)
      inner = html`<div part="error" role="alert">
        ${this.error}
        <button type="button" @click=${() => void this.retry()}>
          ${this.text('popoverRetry')}
        </button>
      </div>`;
    else if (this.loading)
      inner = html`<div part="loading" role="status">
        ${this.text('popoverLoading')}
      </div>`;
    else if (!items.length)
      inner = html`<div part="empty">
        <slot name="empty"
          >${this.emptyMessage || this.text('popoverEmpty')}</slot
        >
      </div>`;
    else if (this.virtual) {
      const height = this.maxHeight || 240;
      const start = Math.max(
        0,
        Math.floor(this.scrolled / this.itemHeight) - 3,
      );
      const end = start + Math.ceil(height / this.itemHeight) + 6;
      inner = html`<div
        part="viewport"
        style=${cssomStyle({ '--_viewport': `${height}px` })}
        @scroll=${this.onScroll}
      >
        <div
          style=${cssomStyle({ 'block-size': `${items.length * this.itemHeight}px`, position: 'relative' })}
        >
          <div
            style=${cssomStyle({ position: 'absolute', 'inset-inline': '0', top: `${start * this.itemHeight}px` })}
          >
            ${this.list(items.slice(start, end), role, start, items.length)}
          </div>
        </div>
      </div>`;
    } else if (this.layout === 'cascade') {
      const columns = [
        items,
        ...this.path.map((id) => findItem(this.source, id)?.children ?? []),
      ];
      inner = html`<div part="cascade">
        ${columns.map((column) => this.list(column, role))}
      </div>`;
    } else if (this.loadMore) {
      inner = html`<div
        part="viewport"
        style=${cssomStyle({ '--_viewport': `${this.maxHeight || 200}px` })}
        @scroll=${this.onScroll}
      >
        ${this.list(items, role, 0, total)}
      </div>`;
    } else inner = this.list(items, role, 0, total);
    const active = findItem(this.source, this.active);
    const create =
      this.allowCreate &&
      this.query.trim() &&
      !items.some((i) => i.label.toLowerCase() === this.query.toLowerCase());
    return html`<div
      @keydown=${this.onListKey}
      ?data-sticky=${this.stickyHeadings}
      ?data-columns=${this.columns > 1}
      style=${cssomStyle({ '--_columns': `${this.columns}` })}
    >
      ${
        this.searchable
          ? html`<input
              part="search"
              type="search"
              role="combobox"
              aria-expanded="true"
              aria-label=${this.label_()}
              placeholder=${this.searchPlaceholder || nothing}
              .value=${this.query}
              @input=${(e: Event) =>
                void this.search((e.target as HTMLInputElement).value)}
              @change=${(e: Event) => e.stopPropagation()}
            />`
          : nothing
      }
      ${
        this.layout === 'drilldown' && this.path.length
          ? html`<button
              type="button"
              part="item back"
              data-id="__back"
              @click=${(e: Event) => {
                e.stopPropagation();
                this.closeLevel();
              }}
            >
              ‹ ${this.text('popoverBack')}
            </button>`
          : nothing
      }
      ${
        this.selectAll && this.multiple
          ? html`<button
              type="button"
              part="select-all"
              @click=${() => void this.toggleAll()}
            >
              ✓ ${this.format.number(this.values.length)} /
              ${this.format.number(this.source.length)}
            </button>`
          : nothing
      }
      ${inner}
      ${
        create
          ? html`<button
              type="button"
              part="item create"
              @click=${() => this.create()}
            >
              ${this.createLabel || '+'} “${this.query.trim()}”
            </button>`
          : nothing
      }
      ${
        active?.tooltip
          ? html`<div part="preview" role="note">${active.tooltip}</div>`
          : nothing
      }
      ${
        this.note
          ? html`<div part="note" role="status">${this.note}</div>`
          : nothing
      }
      <slot></slot>
    </div>`;
  }

  /** Text of the current selection. */
  get selectedLabel(): string {
    const chosen = (
      this.multiple ? this.values : this.value ? [this.value] : []
    ).map((value) => {
      const item = this.source.find((i) => valueOf(i) === value);
      const label = item?.label ?? value;
      return this.formatValue ? this.formatValue(value) : label;
    });
    return chosen.length > 2
      ? `${chosen.slice(0, 2).join(', ')} +${this.format.number(chosen.length - 2)}`
      : chosen.join(', ');
  }

  protected override resolveAnchor(): Element | null {
    return (
      super.resolveAnchor() ??
      this.renderRoot.querySelector('[part~="trigger"]')
    );
  }

  /** The element that opens the panel, for menu bar movement. */
  triggerElement(): HTMLElement | null {
    return this.resolveAnchor() as HTMLElement | null;
  }

  /** The plain trigger slot, without the built-in button. */
  protected renderTriggerSlot(): unknown {
    return super.renderTrigger();
  }

  protected override renderTrigger(): unknown {
    if (this.querySelector(':scope > [slot="trigger"]') || this.anchor)
      return super.renderTrigger();
    const selected = this.source.filter((item) => this.isChecked(item));
    const label = this.triggerRender
      ? this.triggerRender(selected)
      : this.selectedLabel || this.placeholder || this.heading || 'Menu';
    const last = findItem(this.source, this.lastAction || this.defaultAction);
    const toggle = html`<button
      type="button"
      part="trigger"
      aria-haspopup=${this.pattern === 'listbox' ? 'listbox' : 'menu'}
      aria-expanded=${String(this.open)}
      aria-label=${this.splitButton ? 'More options' : nothing}
      ?disabled=${this.disabled || this.busy}
      aria-busy=${this.busy ? 'true' : nothing}
      title=${
        this.disabled && this.disabledReason ? this.disabledReason : nothing
      }
      @keydown=${(e: KeyboardEvent) => {
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
        e.preventDefault();
        this.initialFocus =
          e.key === 'ArrowUp'
            ? 'last'
            : this.initialFocus === 'last'
              ? 'first'
              : this.initialFocus;
        void this.show('keyboard');
      }}
    >
      ${this.splitButton ? nothing : label}
      ${
        this.triggerBadge
          ? html`<span part="badge">${this.triggerBadge}</span>`
          : nothing
      }
      <span aria-hidden="true">${this.busy ? '…' : '▾'}</span>
    </button>`;
    if (!this.splitButton) return toggle;
    return html`<span part="split">
      <button
        type="button"
        part="main-action"
        ?disabled=${this.disabled}
        @click=${() => last && void this.activateItem(last)}
      >
        ${last?.label ?? label}
      </button>
      ${toggle}
    </span>`;
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (changed.has('items')) {
      this.loaded_ = undefined;
      this.results.clear();
    }
    if (changed.has('open') && !this.open) {
      this.path = [];
      this.query = '';
      this.note = '';
    }
    if (changed.has('open') && this.open) this.noMore = false;
  }

  private brandTokens: string[] = [];
  private brandResult?: { ok: boolean; contrast: unknown[]; error?: string };

  /** Contrast report of the current `brand`, or the reason it is invalid. */
  get brandReport():
    { ok: boolean; contrast: ContrastCheck[]; error?: string } | undefined {
    if (this.brand !== this.brandSeen) this.applyBrand();
    return this.brandResult as
      { ok: boolean; contrast: ContrastCheck[]; error?: string } | undefined;
  }

  /** Tokens written by `brand`, ready to paste into a stylesheet. */
  get brandTokensCss(): string {
    const brand = parseDropdownBrand(this.brand);
    return brand ? createDropdownTheme(brand).css(':root') : '';
  }

  private brandSeen = '';

  private applyBrand(): void {
    this.brandSeen = this.brand;
    for (const name of this.brandTokens) this.style.removeProperty(name);
    this.brandTokens = [];
    this.brandResult = undefined;
    if (!this.brand) return;
    try {
      const brand = parseDropdownBrand(this.brand);
      if (!brand) throw new TypeError('Invalid brand');
      const theme = createDropdownTheme(brand);
      for (const [name, value] of Object.entries(theme.tokens)) {
        this.style.setProperty(name, value);
        this.brandTokens.push(name);
      }
      this.brandResult = { ok: theme.ok, contrast: theme.contrast };
    } catch (error) {
      this.brandResult = {
        ok: false,
        contrast: [],
        error: (error as Error).message,
      };
    }
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (changed.has('brand')) this.applyBrand();
    if (changed.has('anchor') || !this.hasUpdated) this.rebind();
    if (changed.has('open') && this.open && this.loadItems && !this.loaded_)
      void this.fetch('');
    if (['value', 'values', 'name'].some((key) => changed.has(key))) {
      if (this.multiple) {
        const data = new FormData();
        for (const value of this.values) data.append(this.name, value);
        this.internals?.setFormValue?.(data);
      } else this.internals?.setFormValue?.(this.value);
    }
  }
}

defineWarElement('dropdown', WarDropdown);
