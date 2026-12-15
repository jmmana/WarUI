import { html, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { matchesShortcut, shortcutLabel } from '../dropdown/dropdown-model.js';
import '../dropdown/war-dropdown.js';
import type { WarMenuBar, WarMenuBarItem } from '../menu-bar/war-menu-bar.js';
import '../menu-bar/war-menu-bar.js';
import {
  popoverFormatters,
  type WarPopoverFormatters,
} from '../popover/popover-format.js';
import '../popover/war-popover.js';
import {
  appBarProviderValues,
  subscribeAppBarConfig,
} from './app-bar-config.js';
import {
  applyAppBarPageMeta,
  type WarAppBarPageMeta,
} from './app-bar-context.js';
import { appBarStyles } from './app-bar-styles.js';
import { en as appBarEnglish } from '@warlockcode/warui-core/i18n/messages/app-bar';
import { registerMessages } from '../../base/messages.js';

registerMessages('app-bar', 'en', appBarEnglish);

/** Properties a `<war-ui-config>` provider can default. */
const PROVIDED = [
  'density',
  'position',
  'elevateOnScroll',
  'glassOnScroll',
] as const;

export interface WarAppBarEntry {
  id: string;
  label: string;
  href?: string;
  icon?: string;
  description?: string;
}
export interface WarAppBarAction extends WarAppBarEntry {
  badge?: number;
  dot?: boolean;
  /** Higher values stay visible longer on narrow bars. */
  priority?: number;
}
export interface WarAppBarCrumb {
  label: string;
  href?: string;
}
export interface WarAppBarUser {
  name: string;
  email?: string;
  avatar?: string;
}
export interface WarAppBarState {
  scrolled: boolean;
  hidden: boolean;
  narrow: boolean;
  drawerOpen: boolean;
  searchOpen: boolean;
  active: string;
  selection: number;
}

const asBoolean = {
  fromAttribute: (value: string | null) => value !== 'false',
  toAttribute: (value: boolean) => (value ? null : 'false'),
};
const fold = (text: string): string =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/**
 * Application header or bottom bar: brand, titles, navigation, search, actions,
 * account menus and scroll behaviour.
 * @tag war-app-bar
 * @slot start - Content before the brand.
 * @slot brand - Replaces the brand block.
 * @slot center - Content in the optical centre.
 * @slot end - Content after the actions.
 * @slot top-bar - Row above the main toolbar.
 * @slot bottom-bar - Row below the main toolbar.
 * @slot selection-actions - Actions shown in selection mode.
 * @slot notifications-panel - Content of the notification popover.
 * @fires {CustomEvent<{id: string, href: string}>} war-nav-select - A navigation entry was chosen.
 * @fires {CustomEvent<{id: string}>} war-action-click - An action button was pressed.
 * @fires {CustomEvent<void>} war-primary-action - The primary action was pressed.
 * @fires {CustomEvent<{href: string}>} war-back - The back button was pressed; cancel it to route yourself.
 * @fires {CustomEvent<{value: string}>} war-search-input - The search text changed.
 * @fires {CustomEvent<{value: string}>} war-search-submit - A search was submitted.
 * @fires {CustomEvent<void>} war-command-open - The command palette was requested.
 * @fires {CustomEvent<{id: string}>} war-user-menu-select - An account menu item was chosen.
 * @fires {CustomEvent<{id: string}>} war-workspace-change - Another workspace was chosen.
 * @fires {CustomEvent<{id: string}>} war-app-select - A product was chosen in the app launcher.
 * @fires {CustomEvent<{theme: string}>} war-theme-change - The theme toggle was used.
 * @fires {CustomEvent<{locale: string}>} war-locale-select - A language was chosen.
 * @fires {CustomEvent<{id: string}>} war-spy-change - The section in view changed.
 * @fires {CustomEvent<void>} war-selection-clear - Selection mode asked to end.
 * @fires {CustomEvent<void>} war-announcement-dismiss - The banner was dismissed.
 * @csspart base - Background surface.
 * @csspart inner - The toolbar grid.
 * @csspart brand - Brand link.
 * @csspart nav - Navigation area.
 * @csspart search - Search form.
 */
export class WarAppBar extends WarElement {
  static override properties = {
    position: { reflect: true },
    variant: {},
    surface: {},
    density: {},
    navVariant: { attribute: 'nav-variant' },
    divider: {},
    elevation: {},
    elevateOnScroll: { type: Boolean, attribute: 'elevate-on-scroll' },
    glassOnScroll: { type: Boolean, attribute: 'glass-on-scroll' },
    scrollThreshold: { type: Number, attribute: 'scroll-threshold' },
    hideOnScroll: { type: Boolean, attribute: 'hide-on-scroll' },
    hideThreshold: { type: Number, attribute: 'hide-threshold' },
    scrollTarget: { attribute: 'scroll-target' },
    showScrollProgress: { type: Boolean, attribute: 'show-scroll-progress' },
    scrollSpy: { type: Boolean, attribute: 'scroll-spy' },
    scrollSpyOffset: { type: Number, attribute: 'scroll-spy-offset' },
    syncScrollPadding: { type: Boolean, attribute: 'sync-scroll-padding' },
    selectionMode: { type: Boolean, attribute: 'selection-mode' },
    selectedCount: { type: Number, attribute: 'selected-count' },
    bottomLayout: { attribute: 'bottom-layout' },
    hideOnKeyboard: { type: Boolean, attribute: 'hide-on-keyboard' },
    stackOrder: { type: Number, attribute: 'stack-order' },
    brandTitle: { attribute: 'brand-title' },
    brandHref: { attribute: 'brand-href' },
    brandLogoSrc: { attribute: 'brand-logo-src' },
    brandBadge: { attribute: 'brand-badge' },
    showBackButton: { type: Boolean, attribute: 'show-back-button' },
    backHref: { attribute: 'back-href' },
    backLabel: { attribute: 'back-label' },
    pageTitle: { attribute: 'page-title' },
    pageSubtitle: { attribute: 'page-subtitle' },
    headingLevel: { type: Number, attribute: 'heading-level' },
    saveStatus: { attribute: 'save-status' },
    lastSavedAt: { attribute: 'last-saved-at' },
    items: { attribute: false },
    currentHref: { attribute: 'current-href' },
    overflowBehavior: { attribute: 'overflow-behavior' },
    openTrigger: { attribute: 'open-trigger' },
    breadcrumbs: { attribute: false },
    breadcrumbSeparator: { attribute: 'breadcrumb-separator' },
    workspaces: { attribute: false },
    activeWorkspace: { attribute: 'active-workspace' },
    announcement: {},
    announcementVariant: { attribute: 'announcement-variant' },
    dismissibleAnnouncement: {
      type: Boolean,
      attribute: 'dismissible-announcement',
    },
    skipLinkHref: { attribute: 'skip-link-href' },
    showSearch: { type: Boolean, attribute: 'show-search' },
    expandableSearch: { type: Boolean, attribute: 'expandable-search' },
    searchValue: { attribute: 'search-value' },
    searchResults: { attribute: false },
    recentSearches: { attribute: false },
    searchLoading: { type: Boolean, attribute: 'search-loading' },
    searchAction: { attribute: 'search-action' },
    searchName: { attribute: 'search-name' },
    searchDebounce: { type: Number, attribute: 'search-debounce' },
    maxResults: { type: Number, attribute: 'max-results' },
    showCommandTrigger: { type: Boolean, attribute: 'show-command-trigger' },
    commandShortcut: { attribute: 'command-shortcut' },
    commandKeyNames: { attribute: false },
    actions: { attribute: false },
    maxBadge: { type: Number, attribute: 'max-badge' },
    collapseBelow: { type: Number, attribute: 'collapse-below' },
    visibleActions: { type: Number, attribute: 'visible-actions' },
    user: { attribute: false },
    userMenuItems: { attribute: false },
    showThemeToggle: { type: Boolean, attribute: 'show-theme-toggle' },
    locales: { attribute: false },
    syncDocumentLocale: { type: Boolean, attribute: 'sync-document-locale' },
    showNotifications: { type: Boolean, attribute: 'show-notifications' },
    unreadCount: { type: Number, attribute: 'unread-count' },
    apps: { attribute: false },
    menuButton: { attribute: 'menu-button' },
    loading: { type: Boolean },
    loadingProgress: { type: Number, attribute: 'loading-progress' },
    primaryAction: { attribute: 'primary-action' },
    landmark: {},
    label: {},
    toolbarNavigation: { type: Boolean, attribute: 'toolbar-navigation' },
    announceStateChanges: {
      converter: asBoolean,
      attribute: 'announce-state-changes',
    },
    theme: { reflect: true },
    motion: { reflect: true },
    printMode: { reflect: true, attribute: 'print-mode' },
    messages: { attribute: false },
    numberingSystem: { attribute: 'numbering-system' },
    testId: { attribute: 'test-id' },
    scrolled: { state: true },
    away: { state: true },
    progress: { state: true },
    narrow: { state: true },
    drawer: { state: true },
    searching: { state: true },
    cursor: { state: true },
    dismissed: { state: true },
    active: { state: true },
  };

  static override styles: CSSResultGroup = [WarElement.styles, appBarStyles];

  declare position: 'static' | 'sticky' | 'fixed' | 'floating' | 'bottom';
  declare variant: 'standard' | 'compact' | 'prominent';
  declare surface:
    'solid' | 'bordered' | 'elevated' | 'glass' | 'transparent' | 'brand';
  declare density: 'compact' | 'comfortable' | 'spacious';
  declare navVariant: 'underline' | 'pill' | 'segment' | 'subtle';
  declare divider: 'none' | 'hairline' | 'strong';
  declare elevation: 'none' | 'raised';
  declare elevateOnScroll: boolean;
  declare glassOnScroll: boolean;
  declare scrollThreshold: number;
  declare hideOnScroll: boolean;
  declare hideThreshold: number;
  /** Selector of the scrolling element; the window when empty. */
  declare scrollTarget: string;
  declare showScrollProgress: boolean;
  declare scrollSpy: boolean;
  declare scrollSpyOffset: number;
  declare syncScrollPadding: boolean;
  declare selectionMode: boolean;
  declare selectedCount: number;
  declare bottomLayout: 'zones' | 'even';
  declare hideOnKeyboard: boolean;
  /** Fixed and sticky bars with a higher order sit below lower ones. */
  declare stackOrder: number;
  declare brandTitle: string;
  declare brandHref: string;
  declare brandLogoSrc: string;
  declare brandBadge: string;
  declare showBackButton: boolean;
  declare backHref: string;
  declare backLabel: string;
  declare pageTitle: string;
  declare pageSubtitle: string;
  declare headingLevel: number;
  declare saveStatus: '' | 'saved' | 'saving' | 'unsaved' | 'offline';
  declare lastSavedAt: string;
  declare items: readonly WarMenuBarItem[] | undefined;
  declare currentHref: string;
  declare overflowBehavior: 'priority-plus' | 'scroll';
  declare openTrigger: 'click' | 'hover';
  declare breadcrumbs: readonly WarAppBarCrumb[] | undefined;
  declare breadcrumbSeparator: string;
  declare workspaces: readonly WarAppBarEntry[] | undefined;
  declare activeWorkspace: string;
  declare announcement: string;
  declare announcementVariant: 'info' | 'success' | 'warning' | 'danger';
  declare dismissibleAnnouncement: boolean;
  declare skipLinkHref: string;
  declare showSearch: boolean;
  declare expandableSearch: boolean;
  declare searchValue: string;
  declare searchResults: readonly WarAppBarEntry[] | undefined;
  declare recentSearches: readonly string[] | undefined;
  declare searchLoading: boolean;
  declare searchAction: string;
  declare searchName: string;
  declare searchDebounce: number;
  declare maxResults: number;
  declare showCommandTrigger: boolean;
  declare commandShortcut: string;
  declare commandKeyNames: Record<string, string> | undefined;
  declare actions: readonly WarAppBarAction[] | undefined;
  declare maxBadge: number;
  /** Bar width under which navigation and actions collapse. */
  declare collapseBelow: number;
  declare visibleActions: number;
  declare user: WarAppBarUser | undefined;
  declare userMenuItems: readonly WarAppBarEntry[] | undefined;
  declare showThemeToggle: boolean;
  declare locales: readonly string[] | undefined;
  declare syncDocumentLocale: boolean;
  declare showNotifications: boolean;
  declare unreadCount: number;
  declare apps: readonly WarAppBarEntry[] | undefined;
  declare menuButton: 'auto' | 'always' | 'never';
  declare loading: boolean;
  declare loadingProgress: number;
  declare primaryAction: string;
  declare landmark: 'auto' | 'banner' | 'toolbar' | 'navigation' | 'none';
  declare label: string;
  declare toolbarNavigation: boolean;
  declare announceStateChanges: boolean;
  declare theme: 'auto' | 'light' | 'dark';
  declare motion: 'auto' | 'reduce' | 'full';
  declare printMode: 'clean-static' | 'hide' | 'as-is';
  declare messages: Record<string, string> | undefined;
  declare numberingSystem: string;
  declare testId: string;

  declare private scrolled: boolean;
  declare private away: boolean;
  declare private progress: number;
  declare private narrow: boolean;
  declare private drawer: boolean;
  declare private searching: boolean;
  declare private cursor: number;
  declare private dismissed: boolean;
  declare private active: string;

  /** Recent events, newest last (at most 50). */
  readonly eventLog: { type: string; detail: unknown }[] = [];

  private readonly localize = new LocalizeController(this);
  private scrollCleanup?: () => void;
  private lastY = 0;
  private frame = 0;
  private searchTimer?: ReturnType<typeof setTimeout>;
  private previousPadding: string | undefined;
  private stateSnapshot?: Readonly<WarAppBarState>;
  private readonly stateListeners = new Set<() => void>();
  private imperativeFocus?: HTMLElement;
  private renders = 0;
  private scrollUpdates = 0;

  /** Properties the page set itself; the provider never overrides them. */
  private readonly explicit = new Set<string>();
  private constructed = false;
  private applyingProvider = false;

  override requestUpdate(
    name?: PropertyKey,
    oldValue?: unknown,
    options?: Parameters<WarElement['requestUpdate']>[2],
  ): void {
    if (
      this.constructed &&
      !this.applyingProvider &&
      typeof name === 'string' &&
      PROVIDED.includes(name as (typeof PROVIDED)[number])
    )
      this.explicit.add(name);
    super.requestUpdate(name, oldValue, options);
  }

  private applyProvider = (): void => {
    const values = appBarProviderValues(this);
    this.applyingProvider = true;
    for (const key of PROVIDED) {
      if (this.explicit.has(key) || values[key] === undefined) continue;
      (this as Record<string, unknown>)[key] = values[key];
    }
    this.applyingProvider = false;
  };

  constructor() {
    super();
    Object.assign(this, {
      position: 'static',
      variant: 'standard',
      surface: 'bordered',
      density: 'comfortable',
      navVariant: 'underline',
      divider: 'none',
      elevation: 'none',
      elevateOnScroll: false,
      glassOnScroll: false,
      scrollThreshold: 16,
      hideOnScroll: false,
      hideThreshold: 80,
      scrollTarget: '',
      showScrollProgress: false,
      scrollSpy: false,
      scrollSpyOffset: 80,
      syncScrollPadding: false,
      selectionMode: false,
      selectedCount: 0,
      bottomLayout: 'zones',
      hideOnKeyboard: false,
      stackOrder: 0,
      brandTitle: '',
      brandHref: '',
      brandLogoSrc: '',
      brandBadge: '',
      showBackButton: false,
      backHref: '',
      backLabel: '',
      pageTitle: '',
      pageSubtitle: '',
      headingLevel: 1,
      saveStatus: '',
      lastSavedAt: '',
      currentHref: '',
      overflowBehavior: 'priority-plus',
      openTrigger: 'click',
      breadcrumbSeparator: '/',
      activeWorkspace: '',
      announcement: '',
      announcementVariant: 'info',
      dismissibleAnnouncement: false,
      skipLinkHref: '',
      showSearch: false,
      expandableSearch: false,
      searchValue: '',
      searchLoading: false,
      searchAction: '',
      searchName: 'q',
      searchDebounce: 0,
      maxResults: 20,
      showCommandTrigger: false,
      commandShortcut: 'mod+k',
      maxBadge: 99,
      collapseBelow: 640,
      visibleActions: 1,
      showThemeToggle: false,
      syncDocumentLocale: false,
      showNotifications: false,
      unreadCount: 0,
      menuButton: 'auto',
      loading: false,
      primaryAction: '',
      landmark: 'auto',
      label: '',
      toolbarNavigation: false,
      announceStateChanges: true,
      theme: 'auto',
      motion: 'auto',
      printMode: 'clean-static',
      numberingSystem: '',
      testId: '',
      scrolled: false,
      away: false,
      progress: 0,
      narrow: false,
      drawer: false,
      searching: false,
      cursor: -1,
      dismissed: false,
      active: '',
    } satisfies Partial<Record<string, unknown>>);
    this.constructed = true;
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
    return this.messages?.[key] ?? this.localize.message(key);
  }

  private count(value: number): string {
    return value > this.maxBadge
      ? `${this.format.number(this.maxBadge)}+`
      : this.format.number(value);
  }

  private fire(name: string, detail: unknown, cancelable = false): boolean {
    this.eventLog.push({ type: `war-${name}`, detail });
    if (this.eventLog.length > 50) this.eventLog.shift();
    return this.emit(name, detail, { cancelable });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.applyProvider();
    this.disposables.add(subscribeAppBarConfig(this.applyProvider));
    const doc = this.ownerDocument;
    const view = doc.defaultView;
    if (!view) return;
    const resize = () => {
      const width = this.getBoundingClientRect().width;
      this.narrow = width > 0 && width < this.collapseBelow;
      this.syncPadding();
    };
    const key = (event: KeyboardEvent) => {
      if (
        this.showCommandTrigger &&
        matchesShortcut(event, this.commandShortcut, this.mac)
      ) {
        event.preventDefault();
        this.fire('command-open', undefined);
      }
    };
    const viewport = view.visualViewport;
    const keyboard = () =>
      this.toggleAttribute(
        'data-keyboard',
        this.hideOnKeyboard &&
          this.position === 'bottom' &&
          !!viewport &&
          viewport.height < view.innerHeight * 0.75,
      );
    doc.addEventListener('keydown', key);
    view.addEventListener('resize', resize);
    viewport?.addEventListener('resize', keyboard);
    const observer =
      typeof ResizeObserver === 'undefined'
        ? undefined
        : new ResizeObserver(() => requestAnimationFrame(resize));
    observer?.observe(this);
    this.disposables.add(() => {
      doc.removeEventListener('keydown', key);
      view.removeEventListener('resize', resize);
      viewport?.removeEventListener('resize', keyboard);
      observer?.disconnect();
      this.scrollCleanup?.();
      this.scrollCleanup = undefined;
      clearTimeout(this.searchTimer);
      view.cancelAnimationFrame(this.frame);
      this.restorePadding();
    });
    if (this.hasUpdated) this.watchScroll();
  }

  /** Release deferred SSR hydration after assigning the server's object properties. */
  hydrate(properties: Partial<WarAppBar> = {}): Promise<boolean> {
    Object.assign(this, properties);
    this.removeAttribute('defer-hydration');
    return this.updateComplete;
  }

  /** Removes the bar and undoes what it changed in the document. */
  destroy(): void {
    this.remove();
  }

  private scroller(): HTMLElement | null {
    return this.scrollTarget
      ? this.ownerDocument.querySelector<HTMLElement>(this.scrollTarget)
      : null;
  }

  private watchScroll(): void {
    this.scrollCleanup?.();
    const view = this.ownerDocument.defaultView;
    if (!view) return;
    const target: EventTarget = this.scroller() ?? view;
    let queued = false;
    const listener = () => {
      // Scroll events are batched to one update per frame.
      if (queued) return;
      queued = true;
      this.frame = view.requestAnimationFrame(() => {
        queued = false;
        this.onScroll();
      });
    };
    target.addEventListener('scroll', listener, { passive: true });
    this.scrollCleanup = () => target.removeEventListener('scroll', listener);
    this.onScroll();
  }

  /** Recomputes the scroll dependent state. */
  onScroll(): void {
    const box = this.scroller() ?? this.ownerDocument.documentElement;
    const y = this.scrollTarget
      ? box.scrollTop
      : (this.ownerDocument.defaultView?.scrollY ?? 0);
    this.scrollUpdates++;
    this.scrolled = y > this.scrollThreshold;
    if (this.hideOnScroll) {
      if (y < this.lastY || y < this.hideThreshold) this.away = false;
      else if (y > this.lastY && !this.drawer && !this.matches(':focus-within'))
        this.away = true;
    } else this.away = false;
    this.lastY = y;
    const range = box.scrollHeight - box.clientHeight;
    this.progress = range > 0 ? Math.min(1, y / range) : 0;
    if (this.scrollSpy) this.spy();
  }

  private spy(): void {
    const top =
      (this.scroller()?.getBoundingClientRect().top ?? 0) +
      this.scrollSpyOffset;
    let current = '';
    for (const item of this.items ?? []) {
      if (!item.href?.startsWith('#')) continue;
      const section = this.ownerDocument.querySelector(item.href);
      if (section && section.getBoundingClientRect().top <= top)
        current = item.href;
    }
    if (current && current !== this.active) {
      this.active = current;
      this.fire('spy-change', { id: current.slice(1) });
    }
  }

  private syncPadding(): void {
    if (!this.syncScrollPadding) return;
    const root = this.ownerDocument.documentElement;
    this.previousPadding ??= root.style.scrollPaddingTop;
    root.style.scrollPaddingTop = `${this.getBoundingClientRect().height + 8}px`;
  }

  private restorePadding(): void {
    if (this.previousPadding === undefined) return;
    this.ownerDocument.documentElement.style.scrollPaddingTop =
      this.previousPadding;
    this.previousPadding = undefined;
  }

  /** Stable external-store snapshot; unchanged scroll pixels keep the same identity. */
  getSnapshot(): Readonly<WarAppBarState> {
    const next = this.getState();
    if (
      !this.stateSnapshot ||
      (Object.keys(next) as (keyof WarAppBarState)[]).some(
        (key) => next[key] !== this.stateSnapshot![key],
      )
    )
      this.stateSnapshot = Object.freeze(next);
    return this.stateSnapshot;
  }

  /** Subscribe to semantic state changes. Call the returned disposer on unmount. */
  subscribe(listener: () => void): () => void {
    this.stateListeners.add(listener);
    return () => {
      this.stateListeners.delete(listener);
    };
  }

  private rememberFocus(): void {
    const active = this.ownerDocument.activeElement;
    if (active instanceof HTMLElement && active !== this)
      this.imperativeFocus = active;
  }

  private restoreImperativeFocus(): void {
    if (this.imperativeFocus?.isConnected) this.imperativeFocus.focus();
    this.imperativeFocus = undefined;
  }

  expandSearch(): void {
    this.rememberFocus();
    this.showSearch = true;
    this.searching = true;
  }

  collapseSearch(): void {
    this.searching = false;
    this.restoreImperativeFocus();
  }

  openMobileDrawer(): void {
    this.rememberFocus();
    this.drawer = true;
  }

  /** Closes every menu, popover, search list and the drawer. */
  closeAllMenus(): void {
    for (const node of this.renderRoot?.querySelectorAll<
      HTMLElement & { hide(): void }
    >('war-dropdown, war-popover') ?? [])
      node.hide();
    void this.renderRoot?.querySelector<WarMenuBar>('war-menu-bar')?.close();
    this.drawer = false;
    this.searching = false;
    this.restoreImperativeFocus();
  }

  /** Replace all route metadata together; omitted values clear stale context. */
  setPageMeta(meta: WarAppBarPageMeta): void {
    applyAppBarPageMeta(this, meta);
  }

  getState(): WarAppBarState {
    return {
      scrolled: this.scrolled,
      hidden: this.away,
      narrow: this.narrow,
      drawerOpen: this.drawer,
      searchOpen: this.searching,
      active: this.active || this.currentHref,
      selection: this.selectionMode ? this.selectedCount : 0,
    };
  }

  /** Problems that would hurt accessibility or layout. */
  validate(): string[] {
    const problems: string[] = [];
    for (const action of this.actions ?? [])
      if (!action?.label)
        problems.push(`action "${action?.id}" has no accessible label`);
    if (this.brandLogoSrc && !this.brandTitle)
      problems.push('logo without brand-title has no accessible name');
    if (this.position === 'bottom' && this.hideOnScroll && this.skipLinkHref)
      problems.push('a bottom bar should not own the skip link');
    return problems;
  }

  diagnostics(): { renders: number; scrollUpdates: number } {
    return { renders: this.renders, scrollUpdates: this.scrollUpdates };
  }

  private clean<T extends { label?: string }>(
    list: readonly T[] | undefined,
  ): T[] {
    return Array.isArray(list)
      ? (list as readonly T[]).filter(
          (entry) => !!entry && typeof entry.label === 'string',
        )
      : [];
  }

  protected override willUpdate(changed: PropertyValues): void {
    this.renders++;
    if (changed.has('announcement')) this.dismissed = false;
    if (changed.has('searchResults')) this.cursor = -1;
  }

  protected override updated(changed: PropertyValues): void {
    this.toggleAttribute('data-war-hidden', this.away);
    this.toggleAttribute('data-war-scrolled', this.scrolled);
    if (
      !this.scrollCleanup ||
      (changed.has('scrollTarget') && changed.get('scrollTarget') !== undefined)
    )
      this.watchScroll();
    if (changed.has('syncScrollPadding')) {
      if (this.syncScrollPadding) this.syncPadding();
      else this.restorePadding();
    }
    if (changed.has('stackOrder'))
      this.style.setProperty(
        '--_stack',
        `calc(var(--war-appbar-height, 3.5rem) * ${this.stackOrder})`,
      );
    const dialog = this.renderRoot.querySelector('dialog');
    if (dialog && this.drawer && !dialog.open) dialog.showModal?.();
    else if (dialog && !this.drawer && dialog.open) dialog.close();
    if (
      this.announceStateChanges &&
      (changed.has('selectionMode') || changed.has('selectedCount')) &&
      this.selectionMode
    )
      this.say(this.selectionText());
    if (changed.has('searching') && this.searching) {
      this.say(this.text('appBarSearch'));
      this.renderRoot.querySelector('input')?.focus();
    }
    if (this.toolbarNavigation) this.rove();
    if (
      (changed.has('drawer') && !this.drawer) ||
      (changed.has('searching') && !this.searching)
    )
      this.restoreImperativeFocus();
    const previous = this.stateSnapshot;
    if (this.getSnapshot() !== previous)
      for (const listener of [...this.stateListeners]) listener();
  }

  private say(message: string): void {
    const live = this.renderRoot.querySelector('[part="live"]');
    if (live && this.announceStateChanges) live.textContent = message;
  }

  private selectionText(): string {
    const form = new Intl.PluralRules(this.localize.locale).select(
      this.selectedCount,
    );
    return this.text(
      form === 'one' ? 'appBarSelectedOne' : 'appBarSelectedOther',
    ).replace('{count}', this.format.number(this.selectedCount));
  }

  private toolbarItems(): HTMLElement[] {
    return [
      ...this.renderRoot.querySelectorAll<HTMLElement>(
        '[part="inner"] :is(button, a[href], input)',
      ),
    ];
  }

  private rove(from?: HTMLElement): void {
    const items = this.toolbarItems();
    const current =
      from ?? items.find((item) => item.tabIndex === 0) ?? items[0];
    for (const item of items) item.tabIndex = item === current ? 0 : -1;
  }

  private readonly onKey = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      this.drawer = false;
      this.searching = false;
      return;
    }
    if (!this.toolbarNavigation) return;
    const items = this.toolbarItems();
    const index = items.indexOf(event.composedPath()[0] as HTMLElement);
    if (index < 0 || (event.composedPath()[0] as Element).matches('input'))
      return;
    const forward = this.direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    const back = this.direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
    let next = index;
    if (event.key === forward) next = (index + 1) % items.length;
    else if (event.key === back)
      next = (index - 1 + items.length) % items.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = items.length - 1;
    else return;
    event.preventDefault();
    this.rove(items[next]);
    items[next]!.focus();
  };

  private navigate(entry: { id: string; href?: string }, event?: Event): void {
    const href = entry.href ?? '';
    if (!this.fire('nav-select', { id: entry.id, href }, true))
      event?.preventDefault();
    this.drawer = false;
  }

  private onSearch(value: string): void {
    this.searchValue = value;
    this.cursor = -1;
    clearTimeout(this.searchTimer);
    const send = () => this.fire('search-input', { value });
    if (this.searchDebounce)
      this.searchTimer = setTimeout(send, this.searchDebounce);
    else send();
  }

  private options(): string[] {
    const query = fold(this.searchValue);
    if (this.searchResults)
      return this.clean(this.searchResults)
        .filter((result) => fold(result.label).includes(query))
        .slice(0, this.maxResults)
        .map((result) => result.label);
    return query ? [] : [...(this.recentSearches ?? [])];
  }

  private submit(value: string, event?: Event): void {
    if (!this.searchAction) event?.preventDefault();
    this.searchValue = value;
    this.searching = false;
    this.cursor = -1;
    this.fire('search-submit', { value });
  }

  private renderSearch(): unknown {
    if (!this.showSearch) return nothing;
    if (this.expandableSearch && !this.searching)
      return html`<button
        type="button"
        aria-label=${this.text('appBarOpenSearch')}
        @click=${() => (this.searching = true)}
      >
        <slot name="search-icon">⌕</slot>
      </button>`;
    const options = this.searching ? this.options() : [];
    return html`<search>
      <form
        part="search"
        action=${this.searchAction || nothing}
        method="get"
        @submit=${(e: Event) => this.submit(this.searchValue, e)}
        @focusout=${(e: FocusEvent) => {
          const next = e.relatedTarget as Node | null;
          if (!this.expandableSearch && !this.renderRoot.contains(next))
            this.searching = false;
        }}
      >
        <input
          type="search"
          role="combobox"
          name=${this.searchName}
          enterkeyhint="search"
          autocomplete="off"
          aria-label=${this.text('appBarSearch')}
          aria-expanded=${String(options.length > 0)}
          aria-controls="results"
          aria-activedescendant=${
            this.cursor >= 0 ? `result-${this.cursor}` : nothing
          }
          placeholder=${this.text('appBarSearch')}
          .value=${this.searchValue}
          @focus=${() => (this.searching = true)}
          @input=${(e: Event) =>
            this.onSearch((e.target as HTMLInputElement).value)}
          @keydown=${(e: KeyboardEvent) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault();
              const total = options.length || 1;
              this.cursor =
                (this.cursor + (e.key === 'ArrowDown' ? 1 : -1) + total) %
                total;
            } else if (e.key === 'Enter') {
              e.preventDefault();
              this.submit(options[this.cursor] ?? this.searchValue);
              if (this.searchAction)
                (e.target as HTMLInputElement).form?.requestSubmit();
            }
          }}
        />
        ${
          this.searchLoading
            ? html`<span role="status">${this.text('appBarLoading')}…</span>`
            : nothing
        }
        ${
          options.length
            ? html`<ul part="results" role="listbox" id="results">
                ${options.map(
                  (option, index) =>
                    html`<li
                      role="option"
                      id=${`result-${index}`}
                      aria-selected=${String(index === this.cursor)}
                      @mousedown=${(e: Event) => e.preventDefault()}
                      @click=${() => this.submit(option)}
                    >
                      <bdi>${option}</bdi>
                    </li>`,
                )}
              </ul>`
            : nothing
        }
      </form>
    </search>`;
  }

  private renderNav(): unknown {
    const items = this.clean(this.items);
    if (!items.length) return nothing;
    const current = this.active || this.currentHref;
    if (this.overflowBehavior === 'scroll')
      return html`<nav part="nav" aria-label=${this.text('appBarNavigation')}>
        <div part="nav-scroll">
          ${items.map(
            (item) =>
              html`<a
                class="button"
                href=${item.href ?? '#'}
                aria-current=${item.href === current ? 'page' : nothing}
                @click=${(e: Event) => this.navigate(item, e)}
                >${item.label}</a
              >`,
          )}
        </div>
      </nav>`;
    return html`<nav
      part="nav"
      data-nav=${this.navVariant}
      aria-label=${this.text('appBarNavigation')}
    >
      <war-menu-bar
        .items=${items}
        .currentHref=${current}
        .openOn=${this.openTrigger}
        .density=${this.density}
        .lang=${this.localize.locale}
        .dir=${this.direction}
        .numberingSystem=${this.numberingSystem}
        .registerShortcuts=${false}
        @war-navigate=${(e: CustomEvent<{ href: string }>) => {
          const item = items.find((i) => i.href === e.detail.href);
          this.navigate({ id: item?.id ?? '', href: e.detail.href }, e);
        }}
        @war-command=${(e: CustomEvent<{ id: string }>) => {
          const top = items.find((i) => i.id === e.detail.id);
          if (!top?.href) this.navigate({ id: e.detail.id });
        }}
      ></war-menu-bar>
    </nav>`;
  }

  private drawerList(items: readonly WarMenuBarItem[]): unknown {
    return html`<ul>
      ${items.map(
        (item) =>
          html`<li>
            ${
              item.href
                ? html`<a
                    class="button"
                    href=${item.href}
                    aria-current=${
                      item.href === this.currentHref ? 'page' : nothing
                    }
                    @click=${(e: Event) => this.navigate(item, e)}
                    >${item.label}</a
                  >`
                : html`<button
                    type="button"
                    @click=${() => this.navigate(item)}
                  >
                    ${item.label}
                  </button>`
            }
            ${item.children ? this.drawerList(item.children) : nothing}
          </li>`,
      )}
    </ul>`;
  }

  private dropdown(
    label: string,
    trigger: unknown,
    entries: readonly WarAppBarEntry[],
    choose: (id: string) => void,
    options: { searchable?: boolean; value?: string; header?: string } = {},
  ): unknown {
    return html`<war-dropdown
      .items=${entries.map((entry) => ({ ...entry }))}
      .lang=${this.localize.locale}
      .dir=${this.direction}
      .label=${label}
      .heading=${options.header ?? ''}
      .searchable=${!!options.searchable}
      .selectable=${options.value !== undefined}
      .value=${options.value ?? ''}
      placement="bottom-end"
      @war-open-change=${(e: Event) => e.stopPropagation()}
      @war-change=${(e: Event) => e.stopPropagation()}
      @war-select=${(e: CustomEvent<{ id: string }>) => {
        e.stopPropagation();
        choose(e.detail.id);
      }}
    >
      <button slot="trigger" type="button" aria-label=${label}>
        ${trigger}
      </button>
    </war-dropdown>`;
  }

  private renderEnd(): unknown {
    const actions = this.clean(this.actions);
    const limit = this.narrow ? this.visibleActions : actions.length;
    const ranked = [...actions].sort(
      (a, b) => (b.priority ?? 0) - (a.priority ?? 0),
    );
    const shown = actions.filter((a) => ranked.indexOf(a) < limit);
    const rest = actions.filter((a) => !shown.includes(a));
    const initials = this.user?.name
      .split(/\s+/)
      .map((part) => part[0])
      .join('')
      .slice(0, 2);
    return html`${
      this.showCommandTrigger
        ? html`<button
            type="button"
            part="command"
            aria-keyshortcuts=${this.commandShortcut}
            @click=${() => this.fire('command-open', undefined)}
          >
            ${this.text('appBarCommands')}
            <kbd
              >${shortcutLabel(
                this.commandShortcut,
                this.mac,
                this.commandKeyNames,
              )}</kbd
            >
          </button>`
        : nothing
    }
    ${shown.map(
      (action) =>
        html`<button
          type="button"
          part="action"
          data-id=${action.id}
          aria-label=${
            action.badge
              ? `${action.label} (${this.count(action.badge)})`
              : action.label
          }
          title=${action.label}
          @click=${() => this.fire('action-click', { id: action.id })}
        >
          <span aria-hidden="true">${action.icon ?? action.label}</span>
          ${
            action.badge
              ? html`<span part="badge" class="corner"
                  >${this.count(action.badge)}</span
                >`
              : nothing
          }
          ${action.dot ? html`<span part="dot"></span>` : nothing}
        </button>`,
    )}
    ${
      rest.length
        ? this.dropdown('…', '⋯', rest, (id) =>
            this.fire('action-click', { id }),
          )
        : nothing
    }
    ${
      this.showNotifications
        ? html`<war-popover
            .heading=${this.text('appBarNotifications')}
            .lang=${this.localize.locale}
            placement="bottom-end"
            @war-open-change=${(e: Event) => e.stopPropagation()}
          >
            <button
              slot="trigger"
              type="button"
              aria-label=${`${this.text('appBarNotifications')}${this.unreadCount ? ` (${this.count(this.unreadCount)})` : ''}`}
            >
              <span aria-hidden="true">🔔</span>
              ${
                this.unreadCount
                  ? html`<span part="badge" class="corner"
                      >${this.count(this.unreadCount)}</span
                    >`
                  : nothing
              }
            </button>
            <slot name="notifications-panel"></slot>
          </war-popover>`
        : nothing
    }
    ${
      this.apps
        ? html`<war-popover
            .heading=${this.text('appBarApps')}
            .lang=${this.localize.locale}
            placement="bottom-end"
            @war-open-change=${(e: Event) => e.stopPropagation()}
          >
            <button
              slot="trigger"
              type="button"
              aria-label=${this.text('appBarApps')}
            >
              ⋮⋮⋮
            </button>
            <div class="grid">
              ${this.clean(this.apps).map(
                (app) =>
                  html`<a
                    class="button"
                    href=${app.href ?? '#'}
                    @click=${(e: Event) => {
                      if (!app.href) e.preventDefault();
                      this.fire('app-select', { id: app.id });
                    }}
                  >
                    <span aria-hidden="true">${app.icon}</span>${app.label}
                  </a>`,
              )}
            </div>
            <slot name="apps-footer"></slot>
          </war-popover>`
        : nothing
    }
    ${
      this.locales
        ? this.dropdown(
            this.text('appBarLanguage'),
            this.localize.locale.slice(0, 2).toUpperCase(),
            this.locales.map((code) => ({
              id: code,
              // Each language is named in its own language.
              label:
                new Intl.DisplayNames([code], { type: 'language' }).of(code) ??
                code,
            })),
            (locale) => {
              this.lang = locale;
              if (this.syncDocumentLocale)
                this.ownerDocument.documentElement.lang = locale;
              this.fire('locale-select', { locale });
            },
          )
        : nothing
    }
    ${
      this.showThemeToggle
        ? html`<button
            type="button"
            part="theme-toggle"
            aria-label=${this.text('appBarTheme')}
            aria-pressed=${String(this.theme === 'dark')}
            @click=${() => {
              this.theme = this.theme === 'dark' ? 'light' : 'dark';
              this.setAttribute('data-war-theme', this.theme);
              this.fire('theme-change', { theme: this.theme });
            }}
          >
            ◐
          </button>`
        : nothing
    }
    ${
      this.user
        ? this.dropdown(
            `${this.text('appBarAccount')}: ${this.user.name}`,
            this.user.avatar
              ? html`<img src=${this.user.avatar} alt="" width="24" />`
              : initials,
            this.userMenuItems ?? [],
            (id) => this.fire('user-menu-select', { id }),
            {
              header: this.user.email
                ? `${this.user.name} · ${this.user.email}`
                : this.user.name,
            },
          )
        : nothing
    }
    ${
      this.primaryAction
        ? html`<button
            type="button"
            part="primary-action"
            @click=${() => this.fire('primary-action', undefined)}
          >
            ${this.primaryAction}
          </button>`
        : html`<slot name="primary-action"></slot>`
    }`;
  }

  private heading(): unknown {
    const level = Math.min(6, Math.max(1, this.headingLevel));
    return html`<h1
      part="title"
      role="heading"
      aria-level=${level}
      title=${this.pageTitle}
    >
      <bdi>${this.pageTitle}</bdi>
    </h1>`;
  }

  private renderStart(): unknown {
    const brand = html`${
      this.brandLogoSrc
        ? html`<img
            src=${this.brandLogoSrc}
            alt=${this.brandTitle ? '' : 'Logo'}
          />`
        : nothing
    }<bdi>${this.brandTitle}</bdi>${
      this.brandBadge
        ? html`<span part="badge">${this.brandBadge}</span>`
        : nothing
    }`;
    const showMenu =
      this.menuButton === 'always' ||
      (this.menuButton === 'auto' && this.narrow && !!this.items?.length);
    const workspaces = this.clean(this.workspaces);
    const status = {
      saved: 'appBarSaved',
      saving: 'appBarSaving',
      unsaved: 'appBarUnsaved',
      offline: 'appBarOffline',
    } as const;
    const stamp = this.lastSavedAt ? new Date(this.lastSavedAt) : undefined;
    const subtitle = [
      this.pageSubtitle,
      stamp && !Number.isNaN(stamp.getTime())
        ? this.format.date(stamp, { dateStyle: 'medium', timeStyle: 'short' })
        : '',
    ]
      .filter(Boolean)
      .join(' · ');
    return html`${
        showMenu
          ? html`<button
              type="button"
              part="menu-button"
              aria-label=${this.text('appBarMenu')}
              aria-expanded=${String(this.drawer)}
              @click=${() => (this.drawer = !this.drawer)}
            >
              <slot name="menu-icon">☰</slot>
            </button>`
          : nothing
      }
      ${
        this.showBackButton
          ? html`<button
              type="button"
              part="back"
              aria-label=${this.backLabel || this.text('appBarBack')}
              @click=${() => {
                if (!this.fire('back', { href: this.backHref }, true)) return;
                const view = this.ownerDocument.defaultView!;
                if (this.backHref) view.location.assign(this.backHref);
                else view.history.back();
              }}
            >
              <slot name="back-icon"
                >${this.direction === 'rtl' ? '→' : '←'}</slot
              >
            </button>`
          : nothing
      }
      <slot name="start"></slot>
      <slot name="brand">
        ${
          this.brandTitle || this.brandLogoSrc
            ? this.brandHref
              ? html`<a part="brand" href=${this.brandHref}>${brand}</a>`
              : html`<span part="brand">${brand}</span>`
            : nothing
        }
      </slot>
      ${
        workspaces.length
          ? this.dropdown(
              this.text('appBarWorkspace'),
              html`<bdi
                  >${
                    workspaces.find((w) => w.id === this.activeWorkspace)
                      ?.label ?? this.text('appBarWorkspace')
                  }</bdi
                >
                ▾`,
              workspaces,
              (id) => {
                this.activeWorkspace = id;
                this.fire('workspace-change', { id });
              },
              { searchable: true, value: this.activeWorkspace },
            )
          : nothing
      }
      ${
        this.pageTitle
          ? html`<div part="titles">
              ${this.heading()}
              ${
                subtitle
                  ? html`<p part="subtitle"><bdi>${subtitle}</bdi></p>`
                  : nothing
              }
            </div>`
          : nothing
      }
      ${
        this.saveStatus
          ? html`<span
              part="status"
              role="status"
              data-status=${this.saveStatus}
              >${this.text(status[this.saveStatus])}</span
            >`
          : nothing
      }`;
  }

  private renderCrumbs(): unknown {
    const all = this.clean(this.breadcrumbs);
    if (!all.length) return nothing;
    // On narrow bars only the parent of the current page is kept.
    const crumbs = this.narrow && all.length > 1 ? [all.at(-2)!] : all;
    return html`<nav part="row" aria-label="Breadcrumb">
      <ol part="breadcrumbs">
        ${crumbs.map(
          (crumb, index) =>
            html`<li>
              ${
                index
                  ? html`<span aria-hidden="true"
                      >${this.breadcrumbSeparator}
                    </span>`
                  : nothing
              }
              ${
                crumb.href
                  ? html`<a
                      href=${crumb.href}
                      aria-current=${crumb === all.at(-1) ? 'page' : nothing}
                      ><bdi>${crumb.label}</bdi></a
                    >`
                  : html`<bdi aria-current="page">${crumb.label}</bdi>`
              }
            </li>`,
        )}
      </ol>
    </nav>`;
  }

  override render(): unknown {
    const landmark =
      this.landmark === 'auto'
        ? this.closest('article, aside, main, nav, section')
          ? 'none'
          : this.position === 'bottom'
            ? 'navigation'
            : 'banner'
        : this.landmark;
    const collapsedNav =
      this.narrow &&
      this.menuButton !== 'never' &&
      this.overflowBehavior !== 'scroll';
    return html`${
        this.skipLinkHref
          ? html`<a part="skip" href=${this.skipLinkHref}
              >${this.text('appBarSkip')}</a
            >`
          : nothing
      }
      <header
        part="base"
        role=${landmark === 'none' ? nothing : landmark}
        aria-label=${this.label || nothing}
        data-testid=${this.testId || nothing}
        data-surface=${this.surface}
        data-density=${this.density}
        data-variant=${this.variant}
        data-divider=${this.divider}
        data-elevation=${this.elevation}
        data-bottom-layout=${this.bottomLayout}
        ?data-elevate=${this.elevateOnScroll}
        ?data-glass=${this.glassOnScroll}
        ?data-scrolled=${this.scrolled}
        ?data-shrunk=${this.scrolled}
        ?data-selection=${this.selectionMode}
        @keydown=${this.onKey}
        @focusin=${(e: Event) => {
          this.away = false;
          const target = e.composedPath()[0] as HTMLElement;
          if (this.toolbarNavigation && this.toolbarItems().includes(target))
            this.rove(target);
        }}
      >
        ${
          this.announcement && !this.dismissed
            ? html`<div
                part="announcement"
                role="status"
                data-severity=${this.announcementVariant}
              >
                <span>${this.announcement}</span>
                ${
                  this.dismissibleAnnouncement
                    ? html`<button
                        type="button"
                        aria-label=${this.text('appBarDismiss')}
                        @click=${() => {
                          this.dismissed = true;
                          this.fire('announcement-dismiss', undefined);
                        }}
                      >
                        ×
                      </button>`
                    : nothing
                }
              </div>`
            : nothing
        }
        <div part="row"><slot name="top-bar"></slot></div>
        <div
          part="inner"
          role=${this.toolbarNavigation ? 'toolbar' : nothing}
          ?data-has-nav=${!collapsedNav && !!this.items?.length}
        >
          ${
            this.selectionMode
              ? html`<div class="zone" data-zone="start">
                    <button
                      type="button"
                      aria-label=${this.text('appBarClearSelection')}
                      @click=${() => this.fire('selection-clear', undefined)}
                    >
                      <slot name="close-icon">×</slot>
                    </button>
                    <strong>${this.selectionText()}</strong>
                  </div>
                  <div class="zone" data-zone="center"></div>
                  <div class="zone" data-zone="end">
                    <slot name="selection-actions"></slot>
                  </div>`
              : html`<div class="zone" data-zone="start">
                    ${this.renderStart()}
                  </div>
                  <div class="zone" data-zone="center">
                    <slot name="center"></slot>
                    ${collapsedNav ? nothing : this.renderNav()}
                  </div>
                  <div class="zone" data-zone="end">
                    ${this.renderSearch()} ${this.renderEnd()}
                    <slot name="end"></slot>
                  </div>`
          }
        </div>
        ${this.renderCrumbs()}
        <div part="row"><slot name="bottom-bar"></slot></div>
        ${
          this.loading
            ? html`<span
                part="progress"
                role="progressbar"
                aria-label=${this.text('appBarLoading')}
                aria-valuenow=${this.loadingProgress ?? nothing}
                ?data-indeterminate=${this.loadingProgress === undefined}
                style=${
                  this.loadingProgress === undefined
                    ? nothing
                    : `transform:scaleX(${Math.min(100, Math.max(0, this.loadingProgress)) / 100})`
                }
              ></span>`
            : nothing
        }
        ${
          this.showScrollProgress
            ? html`<span
                part="scroll-progress"
                style=${`transform:scaleX(${this.progress})`}
              ></span>`
            : nothing
        }
      </header>
      ${
        this.drawer
          ? html`<dialog
              part="drawer"
              aria-label=${this.text('appBarNavigation')}
              @close=${() => (this.drawer = false)}
              @click=${(e: Event) => {
                if (e.target === e.currentTarget) this.drawer = false;
              }}
            >
              <button type="button" @click=${() => (this.drawer = false)}>
                ${this.text('appBarClose')}
              </button>
              ${this.drawerList(this.clean(this.items))}
            </dialog>`
          : nothing
      }
      <span part="live" aria-live="polite"></span>`;
  }
}

defineWarElement('app-bar', WarAppBar);
