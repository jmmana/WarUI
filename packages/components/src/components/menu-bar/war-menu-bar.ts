import {
  css,
  html,
  nothing,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import type { ContrastCheck } from '@warlockcode/warui-themes';
import { ref } from 'lit/directives/ref.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type {
  WarContextMenu,
  WarContextMenuItem,
} from '../context-menu/war-context-menu.js';
import {
  createMenuBarTheme,
  menuBarPaletteTokens,
  parseMenuBarBrand,
  resolveMenuBarPalette,
  type MenuBarPaletteReport,
} from './menu-bar-theme.js';
import { matchesShortcut, shortcutLabel } from '../dropdown/dropdown-model.js';
import {
  popoverFormatters,
  pseudo,
  type WarPopoverFormatters,
} from '../popover/popover-format.js';
import { en as menuBarEnglish } from '@warlockcode/warui-core/i18n/messages/menu-bar';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';

registerMessages('menu-bar', 'en', menuBarEnglish);

export interface WarMenuBarItem extends WarContextMenuItem {
  /** Letter that opens or runs the item with Alt. */
  accessKey?: string;
  /** Higher values stay in the bar longer when space runs out. */
  priority?: number;
  /** Columns of a wide panel under this top-level item. */
  columns?: number;
  /** Roles allowed to see the item; empty means everyone. */
  roles?: readonly string[];
  children?: readonly WarMenuBarItem[];
}
export interface WarMenuBarCommand {
  id: string;
  label: string;
  path: string;
  shortcut: string;
  disabled: boolean;
}
export interface WarMenuBarState {
  open: string;
  focused: string;
  visible: string[];
  overflow: string[];
  collapsed: boolean;
  current: string;
}

const asBoolean = {
  fromAttribute: (value: string | null) => value !== 'false',
  toAttribute: (value: boolean) => (value ? null : 'false'),
};

/**
 * Application menu bar: top-level items that open menus, with keyboard
 * navigation, access keys, shortcuts, overflow and a collapsed mode.
 * Each menu is a `war-context-menu`, so every dropdown item type works.
 * @tag war-menu-bar
 * @slot start - Brand area before the items.
 * @slot end - Utilities after the items.
 * @fires {CustomEvent<{id: string}>} war-command - An item was activated.
 * @fires {CustomEvent<{id: string, open: boolean}>} war-menu-change - A top-level menu opened or closed.
 * @fires {CustomEvent<{id: string}>} war-before-menu-open - Cancel it to keep the menu closed.
 * @fires {CustomEvent<{href: string}>} war-navigate - A link was activated; cancel it to route yourself.
 * @fires {CustomEvent<{id: string, shortcut: string}>} war-shortcut-change - A custom shortcut was recorded.
 * @csspart bar - The row of items.
 * @csspart item - One top-level item.
 */
export class WarMenuBar extends WarElement {
  /** Loaded when `items` is set; `full` loads it up front. */
  static override features = defineFeatures({
    menus: {
      props: { items: undefined },
      load: () => import('./features/menus.js'),
    },
  });

  static override properties = {
    items: { attribute: false },
    label: {},
    openOn: { attribute: 'open-on' },
    openDelay: { type: Number, attribute: 'open-delay' },
    closeDelay: { type: Number, attribute: 'close-delay' },
    orientation: { reflect: true },
    align: { reflect: true },
    currentHref: { attribute: 'current-href' },
    matchMode: { attribute: 'match-mode' },
    overflow: { converter: asBoolean },
    maxVisible: { type: Number, attribute: 'max-visible' },
    breakpoint: { type: Number },
    containerBreakpoint: { type: Number, attribute: 'container-breakpoint' },
    collapseLayout: { attribute: 'collapse-layout' },
    sticky: { type: Boolean, reflect: true },
    hideOnScroll: { type: Boolean, attribute: 'hide-on-scroll' },
    bottomBelow: { type: Number, attribute: 'bottom-below' },
    density: { reflect: true },
    roles: { attribute: false },
    menuOptions: { attribute: false },
    itemTemplate: { attribute: false },
    showAccessKeys: { type: Boolean, attribute: 'show-access-keys' },
    activationKey: { attribute: 'activation-key' },
    registerShortcuts: {
      converter: asBoolean,
      attribute: 'register-shortcuts',
    },
    customShortcuts: { attribute: false },
    persistKey: { attribute: 'persist-key' },
    focusAfter: { attribute: 'focus-after' },
    disabled: { type: Boolean, reflect: true },
    loading: { type: Boolean },
    error: {},
    theme: { reflect: true },
    motion: { reflect: true },
    messages: { attribute: false },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    numberingSystem: { attribute: 'numbering-system' },
    testId: { attribute: 'test-id' },
    clock: { attribute: false },
    brand: {},
    palette: {},
    inputMode: { attribute: 'input-mode' },
    gestures: { type: Boolean },
    swipeThreshold: { type: Number, attribute: 'swipe-threshold' },
    lazyMenus: { attribute: 'lazy-menus', converter: asBoolean },
    armed: { state: true },
    focused: { state: true },
    opened: { state: true },
    hiddenCount: { state: true },
    narrow: { state: true },
    offscreen: { state: true },
    low: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        display: block;
        inline-size: 100%;
        min-inline-size: 0;
        background: var(--war-menu-bar-background, var(--war-color-surface));
        color: var(--war-menu-bar-color, var(--war-color-on-surface));
        border-block-end: 1px solid
          var(--war-menu-bar-border-color, var(--war-color-border));
        font-size: calc(
          var(--war-menu-bar-font-size, var(--war-font-size-md, 1rem)) *
            var(--war-menu-bar-font-scale, 1)
        );
        --war-context-bg: var(
          --war-menu-bar-menu-background,
          var(--war-color-surface)
        );
      }
      :host([orientation='vertical']) {
        inline-size: auto;
      }
      :host([sticky]) {
        position: sticky;
        inset-block-start: 0;
        z-index: var(--war-menu-bar-z-index, 100);
        transition: transform 200ms;
      }
      :host([data-offscreen]) {
        transform: translateY(-100%);
      }
      :host([data-bottom]) {
        position: fixed;
        inset: auto 0 0 0;
        z-index: var(--war-menu-bar-z-index, 100);
        padding-block-end: env(safe-area-inset-bottom);
        border-block-start: 1px solid var(--war-color-border);
      }
      [part='bar'] {
        display: flex;
        align-items: center;
        gap: var(--war-menu-bar-gap, var(--war-space-2xs, 0.25rem));
        padding: var(--war-menu-bar-padding, var(--war-space-2xs, 0.25rem));
        padding-inline: max(
          var(--war-menu-bar-padding, 0.25rem),
          env(safe-area-inset-left)
        );
        min-inline-size: 0;
        overflow: hidden;
      }
      :host([orientation='vertical']) [part='bar'] {
        flex-direction: column;
        align-items: stretch;
      }
      [part='menus'] {
        display: flex;
        flex: 1;
        gap: inherit;
        min-inline-size: 0;
      }
      :host([orientation='vertical']) [part='menus'] {
        flex-direction: column;
      }
      :host([align='center']) [part='menus'] {
        justify-content: center;
      }
      :host([align='end']) [part='menus'] {
        justify-content: flex-end;
      }
      :host([align='between']) [part='menus'] {
        justify-content: space-between;
      }
      [part~='item'] {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-2xs, 0.25rem);
        font: inherit;
        color: inherit;
        background: transparent;
        border: 0;
        border-radius: var(--war-menu-bar-radius, var(--war-radius-sm));
        min-block-size: var(--war-menu-bar-item-height, 2rem);
        padding-inline: var(--war-space-sm);
        white-space: nowrap;
        cursor: pointer;
        text-decoration: none;
      }
      [part~='item']:hover,
      [part~='item'][aria-expanded='true'] {
        background: var(
          --war-menu-bar-highlight,
          var(--war-color-surface-subtle)
        );
      }
      [part~='item'][aria-current] {
        box-shadow: inset 0 -2px var(--war-color-primary);
        font-weight: var(--war-font-weight-semibold, 600);
      }
      [part~='item'][aria-disabled='true'] {
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      [part='badge'] {
        border-radius: 99px;
        padding-inline: var(--war-space-xs);
        background: var(--war-color-primary);
        color: var(--war-color-on-primary);
        font-size: var(--war-font-size-xs);
      }
      [part='description'] {
        font-size: var(--war-font-size-xs);
        color: var(--war-color-on-surface-muted);
      }
      [role='separator'] {
        border-inline-start: 1px solid var(--war-color-border);
        align-self: stretch;
      }
      :host([density='compact']) [part~='item'] {
        min-block-size: 1.5rem;
        padding-inline: var(--war-space-xs);
      }
      :host([density='spacious']) [part~='item'] {
        min-block-size: 2.75rem;
        padding-inline: var(--war-space-md);
      }
      :host([theme='high-contrast']) {
        background: Canvas;
        color: CanvasText;
        border-block-end: 2px solid CanvasText;
      }
      :host([theme='high-contrast']) [part~='item'] {
        border: 1px solid CanvasText;
      }
      :host([motion='reduce']) {
        transition: none;
      }
      @media (prefers-reduced-motion: reduce) {
        :host {
          transition: none;
        }
      }
      @media (forced-colors: active) {
        [part~='item'][aria-current] {
          outline: 2px solid Highlight;
        }
      }
      @media print {
        [part='bar'] {
          flex-wrap: wrap;
          overflow: visible;
        }
      }
    `,
  ];

  declare items: readonly WarMenuBarItem[] | undefined;
  declare label: string;
  declare openOn: 'click' | 'hover';
  declare openDelay: number;
  declare closeDelay: number;
  declare orientation: 'horizontal' | 'vertical';
  declare align: 'start' | 'center' | 'end' | 'between';
  declare currentHref: string;
  declare matchMode: 'exact' | 'prefix';
  /** Move items that do not fit into a More menu. */
  declare overflow: boolean;
  declare maxVisible: number;
  /** Collapse to one button below this window width. */
  declare breakpoint: number;
  /** Collapse to one button when the bar itself is narrower than this. */
  declare containerBreakpoint: number;
  declare collapseLayout: 'drilldown' | 'tree';
  declare sticky: boolean;
  declare hideOnScroll: boolean;
  declare bottomBelow: number;
  declare density: 'compact' | 'comfortable' | 'spacious';
  /** Roles of the current user. */
  declare roles: readonly string[] | undefined;
  /** Extra properties applied to every menu, for example `{ searchable: true }`. */
  declare menuOptions: Record<string, unknown> | undefined;
  declare itemTemplate: ((item: WarMenuBarItem) => unknown) | undefined;
  declare showAccessKeys: boolean;
  /** Key that moves focus to the bar from anywhere. */
  declare activationKey: string;
  declare registerShortcuts: boolean;
  declare customShortcuts: Record<string, string> | undefined;
  declare persistKey: string;
  declare focusAfter: 'trigger' | 'previous' | 'none';
  declare disabled: boolean;
  declare loading: boolean;
  declare error: string;
  declare theme: 'auto' | 'light' | 'dark' | 'high-contrast';
  declare motion: 'auto' | 'reduce' | 'full';
  declare messages: Record<string, string> | undefined;
  declare pseudoLocale: boolean;
  declare numberingSystem: string;
  declare testId: string;
  /** Brand colour (`#hex`) or JSON `{color, radius, font, scheme}`: builds a full theme with contrast checks. */
  declare brand: string;
  /** Palette name or comma separated `#hex` colours for the accent and highlight. */
  declare palette: string;
  /** `auto` follows the pointer type of each interaction; `touch` or `pointer` force it. */
  declare inputMode: 'auto' | 'touch' | 'pointer';
  /** Swipes: along the bar's start edge goes back a level, across an open menu closes it. */
  declare gestures: boolean;
  /** Distance in pixels a swipe needs. */
  declare swipeThreshold: number;
  /** Create each top-level menu the first time it is used. */
  declare lazyMenus: boolean;
  declare private armed: readonly string[];
  declare clock: (() => number) | undefined;

  declare private focused: string;
  declare private opened: string;
  declare private hiddenCount: number;
  declare private narrow: boolean;
  declare private offscreen: boolean;
  declare private low: boolean;

  /** Recent events, newest last (at most 50). */
  readonly eventLog: { type: string; detail: unknown; at: number }[] = [];

  private readonly localize = new LocalizeController(this);
  private readonly widths = new Map<string, number>();
  private readonly counts: Record<string, number> = {};
  private defaults?: Record<string, boolean>;
  private previousFocus?: HTMLElement;
  private hoverTimer?: ReturnType<typeof setTimeout>;
  private recording?: (shortcut: string) => void;
  private lastScroll = 0;
  private renders = 0;

  constructor() {
    super();
    Object.assign(this, {
      label: '',
      openOn: 'click',
      openDelay: 120,
      closeDelay: 300,
      orientation: 'horizontal',
      align: 'start',
      currentHref: '',
      matchMode: 'prefix',
      overflow: true,
      maxVisible: 0,
      breakpoint: 0,
      containerBreakpoint: 0,
      collapseLayout: 'drilldown',
      sticky: false,
      hideOnScroll: false,
      bottomBelow: 0,
      density: 'comfortable',
      showAccessKeys: false,
      activationKey: '',
      registerShortcuts: true,
      persistKey: '',
      focusAfter: 'trigger',
      disabled: false,
      loading: false,
      error: '',
      theme: 'auto',
      motion: 'auto',
      pseudoLocale: false,
      numberingSystem: '',
      testId: '',
      brand: '',
      palette: '',
      inputMode: 'auto',
      gestures: false,
      swipeThreshold: 48,
      lazyMenus: true,
      armed: [],
      focused: '',
      opened: '',
      hiddenCount: 0,
      narrow: false,
      offscreen: false,
      low: false,
    } satisfies Partial<Record<string, unknown>>);
  }

  private get mac(): boolean {
    return /Mac|iPhone|iPad/.test(navigator.platform);
  }

  /** Locale-aware helpers for the current language. */
  get format(): WarPopoverFormatters {
    return popoverFormatters(this.localize.locale, {
      numberingSystem: this.numberingSystem,
    });
  }

  private text(key: string): string {
    const text = this.messages?.[key] ?? this.localize.message(key);
    return this.pseudoLocale ? pseudo(text) : text;
  }

  private fire(name: string, detail: unknown, cancelable = false): boolean {
    this.eventLog.push({
      type: `war-${name}`,
      detail,
      at: this.clock ? this.clock() : Date.now(),
    });
    if (this.eventLog.length > 50) this.eventLog.shift();
    return this.emit(name, detail, { cancelable });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const doc = this.ownerDocument;
    const view = doc.defaultView!;
    const resize = () => this.measure();
    const scroll = () => {
      const y = view.scrollY;
      this.offscreen =
        this.hideOnScroll && !this.opened && y > this.lastScroll && y > 40;
      this.lastScroll = y;
    };
    const down = (event: PointerEvent) => this.swipeStart(event);
    const up = (event: PointerEvent) => this.swipeEnd(event);
    const cancel = () => (this.swipe = undefined);
    this.addEventListener('pointerdown', down, true);
    this.addEventListener('pointerup', up, true);
    this.addEventListener('pointercancel', cancel, true);
    this.addEventListener(
      'pointerover',
      (event) => this.noteInput(event),
      true,
    );
    doc.addEventListener('keydown', this.onGlobalKey);
    view.addEventListener('resize', resize);
    view.addEventListener('scroll', scroll, { passive: true });
    const observer =
      typeof ResizeObserver === 'undefined'
        ? undefined
        : new ResizeObserver(resize);
    observer?.observe(this);
    this.disposables.add(() => {
      this.removeEventListener('pointerdown', down, true);
      this.removeEventListener('pointerup', up, true);
      this.removeEventListener('pointercancel', cancel, true);
      doc.removeEventListener('keydown', this.onGlobalKey);
      view.removeEventListener('resize', resize);
      view.removeEventListener('scroll', scroll);
      observer?.disconnect();
      clearTimeout(this.hoverTimer);
    });
  }

  #themeTokens: string[] = [];
  #themeKey = '';
  #brandResult?: { ok: boolean; contrast: ContrastCheck[]; error?: string };
  #paletteReport?: MenuBarPaletteReport;
  private lastPointer: 'touch' | 'pointer' = 'pointer';
  private swipe?: { x: number; y: number; edge: boolean; id: number };

  /** Contrast report of the current `brand`, or the reason it is invalid. */
  get brandReport():
    { ok: boolean; contrast: ContrastCheck[]; error?: string } | undefined {
    this.#applyTheme();
    return this.#brandResult;
  }

  /** How readable the palette accent is on the page. */
  get paletteReport(): MenuBarPaletteReport | undefined {
    this.#applyTheme();
    return this.#paletteReport;
  }

  /** Brand tokens as a stylesheet block to paste. */
  get brandTokensCss(): string {
    const brand = parseMenuBarBrand(this.brand);
    return brand ? createMenuBarTheme(brand).css(':root') : '';
  }

  #applyTheme(): void {
    const key = `${this.brand}|${this.palette}`;
    if (key === this.#themeKey) return;
    this.#themeKey = key;
    for (const name of this.#themeTokens) this.style.removeProperty(name);
    this.#themeTokens = [];
    this.#brandResult = undefined;
    this.#paletteReport = undefined;
    const write = (tokens: Record<string, string>) => {
      for (const [name, value] of Object.entries(tokens)) {
        this.style.setProperty(name, value);
        this.#themeTokens.push(name);
      }
    };
    const palette = resolveMenuBarPalette(this.palette);
    if (palette) {
      const out = menuBarPaletteTokens(palette);
      write(out.tokens);
      this.#paletteReport = out.report;
    }
    if (!this.brand) return;
    try {
      const brand = parseMenuBarBrand(this.brand);
      if (!brand) throw new TypeError('Invalid brand');
      const theme = createMenuBarTheme(brand);
      write(theme.tokens);
      this.#brandResult = { ok: theme.ok, contrast: theme.contrast };
    } catch (error) {
      this.#brandResult = {
        ok: false,
        contrast: [],
        error: (error as Error).message,
      };
    }
  }

  /** The input type in use: the override, or what the last interaction came from. */
  getInputMode(): 'touch' | 'pointer' {
    return this.inputMode === 'auto' ? this.lastPointer : this.inputMode;
  }

  private noteInput(event: PointerEvent): void {
    if (event.pointerType === 'touch' || event.pointerType === 'pen') {
      if (event.pointerType === 'touch' && this.lastPointer !== 'touch') {
        this.lastPointer = 'touch';
        this.fire('input-change', { mode: 'touch' });
      }
    } else if (this.lastPointer !== 'pointer') {
      this.lastPointer = 'pointer';
      this.fire('input-change', { mode: 'pointer' });
    }
  }

  private swipeStart(event: PointerEvent): void {
    this.noteInput(event);
    if (!this.gestures || event.pointerType !== 'touch') return;
    const box = this.getBoundingClientRect();
    const rtl = this.direction === 'rtl';
    const fromStart = rtl
      ? box.right - event.clientX
      : event.clientX - box.left;
    this.swipe = {
      x: event.clientX,
      y: event.clientY,
      edge: fromStart <= 24,
      id: event.pointerId,
    };
  }

  private swipeEnd(event: PointerEvent): void {
    const start = this.swipe;
    this.swipe = undefined;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    // Mostly horizontal only, so vertical scrolling is never taken over.
    if (Math.abs(dx) < this.swipeThreshold || Math.abs(dx) < Math.abs(dy) * 2)
      return;
    const rtl = this.direction === 'rtl';
    const towardStart = rtl ? dx > 0 : dx < 0;
    const menu = this.menuOf(this.opened);
    if (start.edge && !towardStart) {
      if (menu?.goBack()) this.fire('gesture', { gesture: 'back' });
      return;
    }
    if (menu && towardStart) {
      void menu.hide('swipe');
      this.fire('gesture', { gesture: 'close' });
    }
  }

  /** A readable nested list of the items, for servers and pages without scripts. */
  staticFallback(): string {
    const escape = (text: string) =>
      text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
    const list = (items: readonly WarMenuBarItem[]): string =>
      `<ul>${items
        .filter((item) => item.type !== 'separator' && item.label)
        .map((item) => {
          const label = escape(item.label);
          const body = item.href
            ? `<a href="${escape(item.href)}">${label}</a>`
            : label;
          return `<li>${body}${item.children?.length ? list(item.children) : ''}</li>`;
        })
        .join('')}</ul>`;
    return `<nav aria-label="${escape(this.label || 'Menu')}">${list(this.permitted())}</nav>`;
  }

  /** Creates a top-level menu now (lazy menus are created on first use). */
  async arm(id: string, open = false): Promise<void> {
    if (!this.armed.includes(id)) {
      this.armed = [...this.armed, id];
      await this.updateComplete;
    }
    if (open) await this.openMenu(id);
  }

  /** Items the current roles may see. */
  private permitted(
    items: readonly WarMenuBarItem[] = this.items ?? [],
  ): WarMenuBarItem[] {
    return items
      .filter(
        (item) =>
          !!item?.id &&
          !item.hidden &&
          (!item.roles?.length ||
            item.roles.some((role) => this.roles?.includes(role))),
      )
      .map((item) => this.decorate(item));
  }

  private decorate(item: WarMenuBarItem): WarMenuBarItem {
    const shortcut = this.customShortcuts?.[item.id] ?? item.shortcut;
    const badge =
      item.badge && /^\d+$/.test(item.badge)
        ? this.format.number(Number(item.badge))
        : item.badge;
    const children = item.children && this.permitted(item.children);
    return Object.assign(item, {
      ...(shortcut ? { shortcut } : {}),
      ...(badge ? { badge } : {}),
      ...(children && children.length !== item.children!.length
        ? { children }
        : {}),
    });
  }

  private walk(
    items: readonly WarMenuBarItem[] = this.permitted(),
    trail: string[] = [],
  ): { item: WarMenuBarItem; trail: string[] }[] {
    return items.flatMap((item) => [
      { item, trail },
      ...(item.children
        ? this.walk(item.children, [...trail, item.label])
        : []),
    ]);
  }

  /** Every runnable item as a flat list, ready for a command palette. */
  toCommands(): WarMenuBarCommand[] {
    return this.walk()
      .filter(
        ({ item }) =>
          !item.children && item.type !== 'separator' && item.type !== 'label',
      )
      .map(({ item, trail }) => ({
        id: item.id,
        label: item.label,
        path: [...trail, item.label].join(' › '),
        shortcut: item.shortcut ? shortcutLabel(item.shortcut, this.mac) : '',
        disabled: !!item.disabled || this.disabled,
      }));
  }

  /** Runs the item with this id, as if it was chosen. */
  execute(id: string): boolean {
    const found = this.walk().find(({ item }) => item.id === id)?.item;
    if (!found || found.disabled || this.disabled) return false;
    if (found.type === 'checkbox') found.checked = !found.checked;
    void found.action?.(undefined);
    this.completed(found);
    return true;
  }

  private completed(item: WarMenuBarItem): void {
    this.counts[item.id] = (this.counts[item.id] ?? 0) + 1;
    this.persist();
    this.fire('command', { id: item.id });
    this.requestUpdate();
  }

  /** Local counts of commands. Nothing is sent anywhere. */
  getStats(): Record<string, number> {
    return { ...this.counts };
  }

  private persist(): void {
    if (!this.persistKey) return;
    const state = Object.fromEntries(
      this.walk()
        .filter(({ item }) => item.type === 'checkbox' || item.type === 'radio')
        .map(({ item }) => [item.id, !!item.checked]),
    );
    try {
      localStorage.setItem(
        `war-menu-bar:${this.persistKey}`,
        JSON.stringify(state),
      );
    } catch {
      /* storage disabled */
    }
  }

  private apply(state: Record<string, boolean>): void {
    for (const { item } of this.walk())
      if (item.id in state) item.checked = state[item.id]!;
    this.requestUpdate();
  }

  private restore(): void {
    if (!this.persistKey || this.defaults) return;
    this.defaults = Object.fromEntries(
      this.walk()
        .filter(({ item }) => item.type === 'checkbox' || item.type === 'radio')
        .map(({ item }) => [item.id, !!item.checked]),
    );
    try {
      const saved = localStorage.getItem(`war-menu-bar:${this.persistKey}`);
      if (saved) this.apply(JSON.parse(saved) as Record<string, boolean>);
    } catch {
      /* storage disabled or corrupt */
    }
  }

  /** Forgets saved choices and returns to the initial check states. */
  reset(): void {
    try {
      localStorage.removeItem(`war-menu-bar:${this.persistKey}`);
    } catch {
      /* storage disabled */
    }
    if (this.defaults) this.apply(this.defaults);
  }

  /** The menu definition without functions. */
  toJson(): string {
    return JSON.stringify(this.items ?? []);
  }

  /** Replaces the menu with a definition produced by `toJson`. */
  fromJson(json: string): boolean {
    try {
      const items = JSON.parse(json) as unknown;
      if (!Array.isArray(items)) throw new TypeError('not a list');
      this.items = items as WarMenuBarItem[];
      this.error = '';
      return true;
    } catch (error) {
      this.error = String(error);
      return false;
    }
  }

  /** Resolves with the next key combination and assigns it to the item. */
  recordShortcut(id: string): Promise<string> {
    return new Promise((done) => {
      this.recording = (shortcut) => {
        this.customShortcuts = { ...this.customShortcuts, [id]: shortcut };
        this.fire('shortcut-change', { id, shortcut });
        done(shortcut);
      };
    });
  }

  getState(): WarMenuBarState {
    const { shown, rest } = this.split();
    return {
      open: this.opened,
      focused: this.focused,
      visible: shown.map((item) => item.id),
      overflow: rest.map((item) => item.id),
      collapsed: this.narrow,
      current: shown.find((item) => this.isCurrent(item))?.id ?? '',
    };
  }

  /** Plain-text outline of the whole menu. */
  describe(): string {
    return this.walk()
      .filter(({ item }) => item.label)
      .map(({ item, trail }) => [...trail, item.label].join(' › '))
      .join('; ');
  }

  diagnostics(): { renders: number; menus: number; items: number } {
    return {
      renders: this.renders,
      menus: this.renderRoot.querySelectorAll('war-context-menu').length,
      items: this.walk().length,
    };
  }

  /** The current value of every public style token. */
  exportTokens(): Record<string, string> {
    const style = getComputedStyle(this);
    return Object.fromEntries(
      [
        'background',
        'color',
        'border-color',
        'gap',
        'padding',
        'radius',
        'item-height',
        'highlight',
        'font-size',
        'font-scale',
        'z-index',
        'menu-background',
      ].map((name) => [
        `--war-menu-bar-${name}`,
        style.getPropertyValue(`--war-menu-bar-${name}`).trim(),
      ]),
    );
  }

  destroy(): void {
    this.remove();
  }

  private isCurrent(item: WarMenuBarItem): boolean {
    if (!this.currentHref) return false;
    if (item.href)
      return this.matchMode === 'exact'
        ? item.href === this.currentHref
        : this.currentHref === item.href ||
            this.currentHref.startsWith(`${item.href}/`);
    return !!item.children?.some((child) => this.isCurrent(child));
  }

  private split(): { shown: WarMenuBarItem[]; rest: WarMenuBarItem[] } {
    const all = this.permitted();
    const fit = this.maxVisible
      ? this.maxVisible
      : all.length - this.hiddenCount;
    if (fit >= all.length) return { shown: all, rest: [] };
    const keep = new Set(
      [...all]
        .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0))
        .slice(0, Math.max(0, fit)),
    );
    return {
      shown: all.filter((item) => keep.has(item)),
      rest: all.filter((item) => !keep.has(item)),
    };
  }

  private measure(): void {
    const view = this.ownerDocument.defaultView;
    if (!view) return;
    const width = this.getBoundingClientRect().width;
    this.low = this.bottomBelow > 0 && view.innerWidth < this.bottomBelow;
    this.narrow =
      (this.breakpoint > 0 && view.innerWidth < this.breakpoint) ||
      (this.containerBreakpoint > 0 &&
        width > 0 &&
        width < this.containerBreakpoint);
    if (!this.overflow || this.orientation === 'vertical' || !width) {
      this.hiddenCount = 0;
      return;
    }
    for (const node of this.renderRoot.querySelectorAll<HTMLElement>(
      '[data-top]',
    )) {
      const own = node.getBoundingClientRect().width;
      if (own) this.widths.set(node.dataset.top!, own);
    }
    const menus = this.renderRoot.querySelector<HTMLElement>('[part="menus"]');
    const room = menus?.getBoundingClientRect().width ?? width;
    const all = this.permitted();
    const sizes = all.map((item) => (this.widths.get(item.id) ?? 80) + 4);
    // One gap fewer than items; the extra pixel absorbs rounding.
    let total = sizes.reduce((sum, size) => sum + size, -5);
    let hidden = 0;
    if (total > room) total += 80;
    while (total > room && hidden < all.length - 1) {
      total -= sizes[all.length - 1 - hidden]!;
      hidden++;
    }
    this.hiddenCount = hidden;
  }

  protected override willUpdate(changed: PropertyValues): void {
    this.renders++;
    this.#applyTheme();
    if (changed.has('items')) {
      this.widths.clear();
      this.hiddenCount = 0;
    }
  }

  protected override updated(changed: PropertyValues): void {
    this.toggleAttribute('data-offscreen', this.offscreen);
    this.toggleAttribute('data-bottom', this.low);
    if (changed.has('items') && this.items) this.restore();
    if (
      [
        'items',
        'maxVisible',
        'overflow',
        'breakpoint',
        'containerBreakpoint',
        'bottomBelow',
        'density',
        'orientation',
      ].some((key) => changed.has(key))
    )
      requestAnimationFrame(() => this.measure());
  }

  private triggers(): HTMLElement[] {
    return [...this.renderRoot.querySelectorAll<HTMLElement>('[data-top]')];
  }

  private menuOf(id: string): WarContextMenu | null {
    return this.renderRoot.querySelector<WarContextMenu>(
      `war-context-menu[data-menu="${id}"]`,
    );
  }

  /** Moves focus to the bar. */
  override focus(): void {
    const triggers = this.triggers();
    (
      triggers.find((t) => t.dataset.top === this.focused) ?? triggers[0]
    )?.focus();
  }

  /** Opens the top-level menu with this id. */
  async openMenu(id: string): Promise<boolean> {
    if (this.lazyMenus && !this.armed.includes(id))
      this.armed = [...this.armed, id];
    await this.updateComplete;
    const menu = this.menuOf(id);
    if (!menu || this.disabled) return false;
    for (const other of this.renderRoot.querySelectorAll<WarContextMenu>(
      'war-context-menu',
    ))
      if (other !== menu && other.open) void other.hide('group');
    return menu.show();
  }

  /** Closes any open menu. */
  async close(): Promise<void> {
    await this.menuOf(this.opened)?.hide();
  }

  toggle(id: string): Promise<unknown> {
    return this.opened === id ? this.close() : this.openMenu(id);
  }

  private step(by: number, absolute?: number): void {
    const triggers = this.triggers();
    if (!triggers.length) return;
    const index = triggers.findIndex((t) => t.dataset.top === this.focused);
    const next =
      triggers[
        absolute ??
          (Math.max(0, index) + by + triggers.length) % triggers.length
      ]!;
    const wasOpen = !!this.opened;
    this.focused = next.dataset.top!;
    if (wasOpen) {
      void this.menuOf(this.opened)?.hide('group');
      if (this.menuOf(this.focused)) {
        void this.openMenu(this.focused);
        return;
      }
    }
    next.focus();
  }

  private readonly onKey = (event: KeyboardEvent): void => {
    if (event.defaultPrevented) return;
    const vertical = this.orientation === 'vertical';
    const rtl = this.direction === 'rtl';
    const next = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
    const previous = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
    const into = vertical ? (rtl ? 'ArrowLeft' : 'ArrowRight') : 'ArrowDown';
    const onTop = (event.composedPath()[0] as Element).matches?.('[data-top]');
    if (event.key === next) this.step(1);
    else if (event.key === previous) this.step(-1);
    else if (onTop && event.key === 'Home') this.step(0, 0);
    else if (onTop && event.key === 'End')
      this.step(0, this.triggers().length - 1);
    else if (onTop && event.key === into && this.menuOf(this.focused))
      void this.openMenu(this.focused);
    else if (onTop && event.key.length === 1 && event.key !== ' ') {
      const letter = event.key.toLowerCase();
      const triggers = this.triggers();
      const from = triggers.findIndex((t) => t.dataset.top === this.focused);
      const order = [
        ...triggers.slice(from + 1),
        ...triggers.slice(0, from + 1),
      ];
      const found = order.find((t) =>
        t.dataset.label!.toLowerCase().startsWith(letter),
      );
      if (!found) return;
      this.focused = found.dataset.top!;
      found.focus();
    } else return;
    event.preventDefault();
  };

  private readonly onGlobalKey = (event: KeyboardEvent): void => {
    if (this.recording) {
      if (['Control', 'Shift', 'Alt', 'Meta'].includes(event.key)) return;
      event.preventDefault();
      const record = this.recording;
      this.recording = undefined;
      record(
        [
          (this.mac ? event.metaKey : event.ctrlKey) && 'mod',
          event.altKey && 'alt',
          event.shiftKey && 'shift',
          event.key.toLowerCase(),
        ]
          .filter(Boolean)
          .join('+'),
      );
      return;
    }
    if (this.disabled || event.defaultPrevented) return;
    if (this.activationKey && event.key === this.activationKey) {
      event.preventDefault();
      this.previousFocus = this.ownerDocument.activeElement as HTMLElement;
      this.focus();
      return;
    }
    if (event.altKey && !event.ctrlKey && !event.metaKey) {
      const letter = event.code.replace(/^Key/, '').toLowerCase();
      const found = this.walk().find(
        ({ item, trail }) =>
          !trail.length && item.accessKey?.toLowerCase() === letter,
      )?.item;
      if (found) {
        event.preventDefault();
        this.focused = found.id;
        if (found.children) void this.openMenu(found.id);
        else this.execute(found.id);
        return;
      }
    }
    if (!this.registerShortcuts) return;
    const match = this.walk().find(
      ({ item }) =>
        item.shortcut && matchesShortcut(event, item.shortcut, this.mac),
    )?.item;
    if (match && this.execute(match.id)) event.preventDefault();
  };

  private caption(item: WarMenuBarItem): unknown {
    if (this.itemTemplate) return this.itemTemplate(item);
    const label = this.pseudoLocale ? pseudo(item.label) : item.label;
    const key = item.accessKey?.toLowerCase();
    const at =
      this.showAccessKeys && key ? label.toLowerCase().indexOf(key) : -1;
    return html`${
        item.icon ? html`<span aria-hidden="true">${item.icon}</span>` : nothing
      }
      <bdi
        >${
          at < 0
            ? label
            : html`${label.slice(0, at)}<u>${label[at]}</u>${label.slice(
                at + 1,
              )}`
        }</bdi
      >
      ${
        item.description
          ? html`<span part="description">${item.description}</span>`
          : nothing
      }
      ${item.badge ? html`<span part="badge">${item.badge}</span>` : nothing}`;
  }

  private entry(
    item: WarMenuBarItem,
    first: string,
    children: readonly WarMenuBarItem[] | undefined = item.children,
    overrides: Record<string, unknown> = {},
  ): unknown {
    if (item.type === 'separator') return html`<span role="separator"></span>`;
    if (item.type === 'label')
      return html`<span part="description" role="presentation"
        >${item.label}</span
      >`;
    const tab = (this.focused || first) === item.id ? '0' : '-1';
    const disabled = item.disabled || this.disabled;
    const current = this.isCurrent(item) ? 'page' : nothing;
    const onFocus = () => (this.focused = item.id);
    if (!children) {
      const click = (event: Event) => {
        if (disabled) {
          event.preventDefault();
          return;
        }
        if (item.href && !this.fire('navigate', { href: item.href }, true))
          event.preventDefault();
        this.execute(item.id);
      };
      return item.href
        ? html`<a
            part="item"
            role="menuitem"
            data-top=${item.id}
            data-label=${item.label}
            tabindex=${tab}
            href=${item.href}
            target=${item.target ?? nothing}
            aria-current=${current}
            aria-disabled=${disabled ? 'true' : nothing}
            title=${item.tooltip ?? nothing}
            @focus=${onFocus}
            @click=${click}
            >${this.caption(item)}</a
          >`
        : html`<button
            type="button"
            part="item"
            role="menuitem"
            data-top=${item.id}
            data-label=${item.label}
            tabindex=${tab}
            aria-disabled=${disabled ? 'true' : nothing}
            title=${(disabled ? item.disabledReason : item.tooltip) ?? nothing}
            @focus=${onFocus}
            @click=${click}
          >
            ${this.caption(item)}
          </button>`;
    }
    if (this.lazyMenus && !this.armed.includes(item.id)) {
      const arm = (open: boolean) => () =>
        void this.arm(item.id, open).then(() => {
          if (open)
            this.triggers()
              .find((t) => t.dataset.top === item.id)
              ?.focus();
        });
      return html`<button
        type="button"
        part="item"
        role="menuitem"
        aria-haspopup="menu"
        aria-expanded="false"
        data-top=${item.id}
        data-label=${item.label}
        data-lazy
        tabindex=${tab}
        ?disabled=${disabled}
        aria-current=${current}
        title=${item.tooltip ?? nothing}
        @focus=${onFocus}
        @pointerenter=${() => void this.arm(item.id)}
        @click=${arm(true)}
        @keydown=${(event: KeyboardEvent) => {
          if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
            event.preventDefault();
            event.stopPropagation();
            arm(true)();
          }
        }}
      >
        ${this.caption(item)}
      </button>`;
    }
    const options = {
      trigger: 'click',
      placement:
        this.orientation === 'vertical' ? 'right-start' : 'bottom-start',
      columns: item.columns ?? 1,
      registerShortcuts: false,
      ...this.menuOptions,
      ...overrides,
    };
    return html`<war-context-menu
      ${ref((element) => element && Object.assign(element, options))}
      data-menu=${item.id}
      .items=${children}
      .label=${item.label}
      .lang=${this.localize.locale}
      .dir=${this.direction}
      @war-before-open=${(event: Event) => {
        if (!this.fire('before-menu-open', { id: item.id }, true))
          event.preventDefault();
      }}
      @war-open-change=${(event: CustomEvent<{ open: boolean }>) => {
        const { open } = event.detail;
        if (open) this.opened = item.id;
        else if (this.opened === item.id) this.opened = '';
        this.fire('menu-change', { id: item.id, open });
      }}
      @war-after-close=${(event: CustomEvent<{ reason: string }>) => {
        if (event.detail.reason === 'select' && this.focusAfter === 'previous')
          this.previousFocus?.focus();
        else if (event.detail.reason === 'select' && this.focusAfter === 'none')
          (this.shadowRoot?.activeElement as HTMLElement | null)?.blur();
      }}
      @war-select=${(event: CustomEvent<{ item: WarMenuBarItem }>) =>
        this.completed(event.detail.item)}
      @pointerenter=${(event: PointerEvent) => {
        this.noteInput(event);
        if (this.getInputMode() === 'touch') return;
        clearTimeout(this.hoverTimer);
        // Once one menu is open, moving to a neighbour switches at once.
        if (this.opened && this.opened !== item.id) void this.openMenu(item.id);
        else if (this.openOn === 'hover' && !this.opened)
          this.hoverTimer = setTimeout(
            () => void this.openMenu(item.id),
            this.openDelay,
          );
      }}
      @pointerleave=${() => {
        clearTimeout(this.hoverTimer);
        if (this.openOn === 'hover')
          this.hoverTimer = setTimeout(
            () => void this.menuOf(item.id)?.hide('hover'),
            this.closeDelay,
          );
      }}
    >
      <button
        slot="trigger"
        type="button"
        part="item"
        role="menuitem"
        data-top=${item.id}
        data-label=${item.label}
        tabindex=${tab}
        ?disabled=${disabled}
        aria-current=${current}
        title=${item.tooltip ?? nothing}
        @focus=${onFocus}
      >
        ${this.caption(item)}
      </button>
    </war-context-menu>`;
  }

  override render(): unknown {
    const { shown, rest } = this.split();
    const all = this.permitted();
    let content: unknown;
    if (this.error) content = html`<span role="alert">${this.error}</span>`;
    else if (this.loading) content = html`<span role="status">…</span>`;
    else if (!all.length)
      content = html`<span part="description">
        <slot name="empty">${this.text('menuBarEmpty')}</slot>
      </span>`;
    else if (this.narrow)
      content = this.entry(
        { id: '__menu', label: this.text('menuBarMenu'), icon: '☰' },
        '__menu',
        all,
        { layout: this.collapseLayout },
      );
    else {
      const first = shown[0]?.id ?? '__more';
      content = html`${shown.map((item) => this.entry(item, first))}
      ${
        rest.length
          ? this.entry(
              { id: '__more', label: this.text('menuBarMore') },
              first,
              rest,
            )
          : nothing
      }`;
    }
    return html`<div part="bar" data-testid=${this.testId || nothing}>
      <slot name="start"></slot>
      <div
        part="menus"
        role="menubar"
        aria-label=${this.label || this.text('menuBarLabel')}
        aria-orientation=${this.orientation}
        @keydown=${this.onKey}
      >
        ${content}
      </div>
      <slot name="end"></slot>
    </div>`;
  }
}

defineWarElement('menu-bar', WarMenuBar);
