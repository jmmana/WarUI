import {
  formatCount,
  formatCurrency,
  formatDate,
  formatNumber,
  formatRelativeTime,
} from '@warlockcode/warui-core/i18n/formatters';
import { formatMessage, Messages, type Message } from '@warlockcode/warui-core';
import { createTheme, paletteTokens } from '@warlockcode/warui-themes';
import { html, nothing } from 'lit';
import { onServer } from '../../base/server-dialog.js';
import { watchLocale } from '../../base/locale-watch.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { tabsStyles } from './tabs-styles.js';
import {
  tabKey,
  type WarTabsAdapter,
  type WarTabsBrand,
  type WarTabsCause,
  type WarTabsChangeDetail,
  type WarTabsGroup,
  type WarTabsItem,
  type WarTabsState,
} from './types.js';
import { en as tabsEnglish } from '@warlockcode/warui-core/i18n/messages/tabs';
import { registerMessages } from '../../base/messages.js';

registerMessages('tabs', 'en', tabsEnglish);

export type {
  WarTabsAdapter,
  WarTabsBrand,
  WarTabsCause,
  WarTabsChangeDetail,
  WarTabsEventMap,
  WarTabsGroup,
  WarTabsItem,
  WarTabsState,
} from './types.js';

interface Tab extends Omit<WarTabsItem, 'value'> {
  value: string;
}

interface Edit {
  undo: () => void;
  redo: () => void;
}

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const fields = 'input, select, textarea';
const catalog = new Messages();

/** Marker CSS for pages where scripts are off: every panel stays readable. */
export const tabsProgressiveCss =
  'war-tabs:not(:defined) > [data-label]::before { content: attr(data-label); display: block; font-weight: bold; }';

let sizeObserver: ResizeObserver | undefined;
const sizeTargets = new Map<Element, (width: number) => void>();

/** All instances share one ResizeObserver. */
function watchSize(
  element: Element,
  callback: (width: number) => void,
): () => void {
  if (typeof ResizeObserver !== 'function') return () => {};
  sizeObserver ??= new ResizeObserver((entries) => {
    for (const entry of entries)
      sizeTargets.get(entry.target)?.(entry.contentRect.width);
  });
  sizeTargets.set(element, callback);
  sizeObserver.observe(element);
  return () => {
    sizeTargets.delete(element);
    sizeObserver?.unobserve(element);
  };
}

/**
 * Tab list with panels. Each panel is a child with `slot="<value>"`; tabs come
 * from `items` or from the `data-label` of those children.
 *
 * @tag war-tabs
 * @slot - Panels use a named slot equal to their tab value.
 * @slot extra - Content beside the tab list.
 * @slot empty - Replaces the empty panel message.
 * @slot tooltip - Replaces the tooltip content.
 * @csspart tablist - Scrollable tab list.
 * @csspart tab - A tab; the current one also has the `selected` part.
 * @csspart panel - A tab panel.
 * @csspart indicator - Sliding selection marker.
 * @csspart menu - Overflow or actions menu.
 * @fires {CustomEvent<WarTabsChangeDetail>} war-change - The selected tab changed.
 * @fires {CustomEvent<string>} war-value-change - The new value, for two-way binding.
 * @fires {CustomEvent<{ value: string }>} war-panel-render - A panel is shown for the first time.
 * @fires {CustomEvent<WarTabsChangeDetail>} war-beforechange - Cancelable, before a change.
 * @fires {CustomEvent<{ value: string }>} war-close - Cancelable, a tab is closing.
 * @fires {CustomEvent<{ item: WarTabsItem }>} war-add - Cancelable, a tab is being added.
 * @fires {CustomEvent<{ value: string; from: number; to: number }>} war-reorder - Cancelable, a tab is moving.
 * @fires {CustomEvent<{ value: string; label: string }>} war-rename - Cancelable, a tab is renamed.
 * @fires {CustomEvent<{ source: string; message: string }>} war-error - A recoverable problem.
 */
export class WarTabs extends WarElement {
  static override styles = [WarElement.styles, tabsStyles];

  static override properties = {
    items: { attribute: false },
    value: { type: String, reflect: true },
    defaultValue: { type: String, attribute: 'default-value' },
    valueField: { type: String, attribute: 'value-field' },
    controlled: { type: Boolean },
    label: { type: String },
    description: { type: String },
    orientation: { type: String, reflect: true },
    activation: { type: String },
    lazy: { type: Boolean },
    theme: { type: String, reflect: true },
    focusDisabled: { type: Boolean, attribute: 'focus-disabled' },
    wrap: { type: Boolean },
    keymap: { attribute: false },
    badgeMax: { type: Number, attribute: 'badge-max' },
    iconPosition: { type: String, attribute: 'icon-position' },
    tabTemplate: { attribute: false },
    emptyTemplate: { attribute: false },
    beforeLeave: { attribute: false },
    syncUrl: { type: String, attribute: 'sync-url' },
    urlParam: { type: String, attribute: 'url-param' },
    persistKey: { type: String, attribute: 'persist-key' },
    persistTtl: { type: Number, attribute: 'persist-ttl' },
    persistState: { type: Boolean, attribute: 'persist-state' },
    storage: { attribute: false },
    hashTarget: { type: Boolean, attribute: 'hash-target' },
    controls: { type: Boolean },
    loop: { type: Boolean },
    shortcuts: { type: Boolean },
    shortcutKeys: { attribute: false },
    historyLimit: { type: Number, attribute: 'history-limit' },
    position: { type: String, reflect: true },
    scrollButtons: { type: Boolean, attribute: 'scroll-buttons' },
    overflow: { type: String },
    maxVisible: { type: Number, attribute: 'max-visible' },
    fill: { type: String, reflect: true },
    minTabWidth: { type: String, attribute: 'min-tab-width' },
    listWidth: { type: String, attribute: 'list-width' },
    collapsed: { type: Boolean },
    responsive: { type: Boolean },
    breakpoints: { attribute: false },
    fallback: { type: String },
    indicator: { type: String, reflect: true },
    size: { type: String, reflect: true },
    density: { type: String, reflect: true },
    variant: { type: String, reflect: true },
    sticky: { type: Boolean, reflect: true },
    offsetTop: { type: Number, attribute: 'offset-top' },
    align: { type: String, reflect: true },
    keepAlive: { type: Boolean, attribute: 'keep-alive' },
    unloadAfter: { type: Number, attribute: 'unload-after' },
    transition: { type: String, reflect: true },
    duration: { type: Number },
    panelHeight: { type: String, attribute: 'panel-height' },
    keepScroll: { type: Boolean, attribute: 'keep-scroll' },
    preload: { type: String },
    preloadLimit: { type: Number, attribute: 'preload-limit' },
    closable: { type: Boolean },
    closeSelect: { type: String, attribute: 'close-select' },
    addable: { type: Boolean },
    addPosition: { type: String, attribute: 'add-position' },
    maxTabs: { type: Number, attribute: 'max-tabs' },
    reorderable: { type: Boolean },
    renamable: { type: Boolean },
    uniqueNames: { type: Boolean, attribute: 'unique-names' },
    detachable: { type: Boolean },
    detachHook: { attribute: false },
    contextMenu: { type: Boolean, attribute: 'context-menu' },
    longPress: { type: Number, attribute: 'long-press' },
    recentLimit: { type: Number, attribute: 'recent-limit' },
    groups: { attribute: false },
    confirmClose: { attribute: false },
    validate: { type: Boolean },
    mode: { type: String },
    linear: { type: Boolean },
    dirty: { attribute: false },
    warnUnsaved: { type: Boolean, attribute: 'warn-unsaved' },
    permissions: { attribute: false },
    permissionMode: { type: String, attribute: 'permission-mode' },
    pattern: { type: String },
    undoable: { type: Boolean },
    debug: { type: Boolean },
    announce: { type: Boolean },
    announceLevel: { type: String, attribute: 'announce-level' },
    textAlternative: { type: String, attribute: 'text-alternative' },
    motion: { type: String, reflect: true },
    touchTargets: {
      type: Boolean,
      reflect: true,
      attribute: 'touch-targets',
    },
    brand: { attribute: false },
    palette: { type: String },
    fontScale: { type: Number, attribute: 'font-scale' },
    messages: { attribute: false },
    locale: { type: String },
    numberFormat: { attribute: false },
    numberingSystem: { type: String, attribute: 'numbering-system' },
    dateFormat: { attribute: false },
    calendar: { type: String },
    timeZone: { type: String, attribute: 'time-zone' },
    relativeDates: { type: Boolean, attribute: 'relative-dates' },
    unitSystem: { type: String, attribute: 'unit-system' },
    sortTabs: { type: Boolean, attribute: 'sort-tabs' },
    abbreviate: { type: Number },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    writingMode: { type: String, attribute: 'writing-mode' },
    adapter: { attribute: false },
    data: { attribute: false },
    maxRendered: { type: Number, attribute: 'max-rendered' },
    animateChanges: { type: Boolean, attribute: 'animate-changes' },
    renderBudget: { type: Number, attribute: 'render-budget' },
    loading: { type: Boolean },
    clock: { attribute: false },
    testIds: { type: Boolean, attribute: 'test-ids' },
    focused: { state: true },
    layout: { state: true },
    menu: { state: true },
    editing: { state: true },
    tip: { state: true },
    notice: { state: true },
    detached: { state: true },
    shown: { state: true },
  };

  /** Tabs as data. When empty they are read from the panel children. */
  declare items: WarTabsItem[];
  /** Selected tab. Empty selects the first enabled tab. */
  declare value: string;
  /** Tab shown first and restored by `reset()`. */
  declare defaultValue: string;
  /** Key property of object values. */
  declare valueField: string;
  /** The host application owns `value`; selection only emits `war-change`. */
  declare controlled: boolean;
  /** Accessible name of the tab list. */
  declare label: string;
  /** Longer description of the tab list. */
  declare description: string;
  /** Layout and arrow key axis. */
  declare orientation: 'horizontal' | 'vertical';
  /** Whether arrows select the tab or only move focus. */
  declare activation: 'automatic' | 'manual';
  /** Create panel content only when first shown. */
  declare lazy: boolean;
  /** Local theme. `auto` follows the page. */
  declare theme: 'light' | 'dark' | 'auto' | 'high-contrast';
  /** Keep disabled tabs reachable by keyboard. */
  declare focusDisabled: boolean;
  /** Arrows wrap at the ends. */
  declare wrap: boolean;
  /** Replaces the keys of the `next`, `previous`, `first` and `last` actions. */
  declare keymap: Partial<
    Record<'next' | 'previous' | 'first' | 'last', string>
  >;
  /** Largest count shown literally in a badge. */
  declare badgeMax: number;
  /** Where the icon sits. */
  declare iconPosition: 'start' | 'end' | 'top';
  /** Renders the content of a tab. */
  declare tabTemplate:
    ((item: WarTabsItem, state: { selected: boolean }) => unknown) | undefined;
  /** Renders the content of an empty panel. */
  declare emptyTemplate: ((item: WarTabsItem) => unknown) | undefined;
  /** Return false, or a message, to stay on the current tab. May be async. */
  declare beforeLeave:
    | ((
        from: string,
        to: string,
      ) => boolean | string | Promise<boolean | string>)
    | undefined;
  /** Keeps the selection in the address. */
  declare syncUrl: '' | 'hash' | 'query' | 'path';
  /** Name of the query or hash parameter. */
  declare urlParam: string;
  /** Storage key of the last used tab and of the saved layout. */
  declare persistKey: string;
  /** Milliseconds the stored tab stays valid; 0 never expires. */
  declare persistTtl: number;
  /** Also remember form values per tab. */
  declare persistState: boolean;
  /** Storage used by `persistKey`; defaults to `localStorage`. */
  declare storage: Storage | undefined;
  /** An address fragment opens the tab that contains the target. */
  declare hashTarget: boolean;
  /** Show previous and next buttons. */
  declare controls: boolean;
  /** `next()` and `previous()` wrap around. */
  declare loop: boolean;
  /** Alt plus a number selects that tab. */
  declare shortcuts: boolean;
  /** Extra shortcuts: `KeyboardEvent.code` (with Alt) to tab value. */
  declare shortcutKeys: Record<string, string>;
  /** Number of recent tabs kept for `back()`. */
  declare historyLimit: number;
  /** Side of the content that holds the list. */
  declare position: 'top' | 'bottom' | 'start' | 'end';
  /** Show buttons that scroll the list. */
  declare scrollButtons: boolean;
  /** How extra tabs are handled. */
  declare overflow: 'scroll' | 'menu';
  /** Tabs shown before the more menu. */
  declare maxVisible: number;
  /** Width rule of the tabs. */
  declare fill: 'content' | 'equal' | 'stretch';
  /** Smallest tab width as a CSS length. */
  declare minTabWidth: string;
  /** Width of a vertical list as a CSS length. */
  declare listWidth: string;
  /** Vertical list shows icons only. */
  declare collapsed: boolean;
  /** Change the form by container width. */
  declare responsive: boolean;
  /** Widths below which the accordion or the dropdown is used. */
  declare breakpoints: { accordion?: number; select?: number };
  /** Form used on narrow containers. */
  declare fallback: 'accordion' | 'select';
  /** Selection marker style. */
  declare indicator: 'line' | 'pill' | 'background' | 'slide';
  /** Tab size. */
  declare size: 'sm' | 'md' | 'lg';
  /** Spacing density. */
  declare density: 'compact' | 'comfortable' | 'spacious';
  /** Visual style. */
  declare variant: 'line' | 'card' | 'pill' | 'segmented';
  /** Keep the list visible while the panel scrolls. */
  declare sticky: boolean;
  /** Distance from the top of a sticky list, in pixels. */
  declare offsetTop: number;
  /** Alignment of the tabs in the list. */
  declare align: 'start' | 'center' | 'end';
  /** Hidden panels keep their content. */
  declare keepAlive: boolean;
  /** Milliseconds a hidden panel is kept before it is unloaded. */
  declare unloadAfter: number;
  /** Panel change animation. */
  declare transition: 'none' | 'fade' | 'slide';
  /** Animation duration in milliseconds. */
  declare duration: number;
  /** Fixed panel height as a CSS length; the panel scrolls. */
  declare panelHeight: string;
  /** Restore the scroll position of each panel. */
  declare keepScroll: boolean;
  /** When likely tabs are prepared. */
  declare preload: 'none' | 'hover' | 'idle';
  /** Most panels prepared ahead of time. */
  declare preloadLimit: number;
  /** Tabs have a close button. */
  declare closable: boolean;
  /** Neighbour selected after closing the current tab. */
  declare closeSelect: 'next' | 'previous';
  /** Show the add button. */
  declare addable: boolean;
  /** Where a new tab goes. */
  declare addPosition: 'end' | 'after';
  /** Most tabs that can be open; 0 is unlimited. */
  declare maxTabs: number;
  /** Tabs can be dragged or moved with Alt and Shift plus arrows. */
  declare reorderable: boolean;
  /** Double click or F2 edits a label. */
  declare renamable: boolean;
  /** Renaming refuses repeated labels. */
  declare uniqueNames: boolean;
  /** Offer to detach a tab. */
  declare detachable: boolean;
  /** Receives the panel nodes of a detached tab. */
  declare detachHook: ((value: string, nodes: Element[]) => void) | undefined;
  /** Right click or Shift F10 opens tab actions. */
  declare contextMenu: boolean;
  /** Milliseconds of a touch that opens tab actions; 0 is off. */
  declare longPress: number;
  /** Closed tabs kept for `restore()`. */
  declare recentLimit: number;
  /** Named, coloured, collapsible groups. */
  declare groups: WarTabsGroup[];
  /** Asked before closing a modified tab. */
  declare confirmClose:
    ((item: WarTabsItem) => boolean | Promise<boolean>) | undefined;
  /** Count invalid fields of each panel. */
  declare validate: boolean;
  /** `steps` turns the tabs into a wizard. */
  declare mode: 'tabs' | 'steps';
  /** Steps cannot be skipped. */
  declare linear: boolean;
  /** Tabs the host marks as unsaved. */
  declare dirty: string[];
  /** Warn before leaving the page with unsaved tabs. */
  declare warnUnsaved: boolean;
  /** Permissions granted by the host. The server must still check them. */
  declare permissions: string[];
  /** What happens to tabs without permission. */
  declare permissionMode: 'disable' | 'hide';
  /** `workspace` enables add, close, reorder and a saved layout. */
  declare pattern: '' | 'workspace';
  /** Record close, move and rename for undo and redo. */
  declare undoable: boolean;
  /** Show the tab model under the panels. */
  declare debug: boolean;
  /** Announce changes through a live region. */
  declare announce: boolean;
  /** How much is announced. */
  declare announceLevel: 'minimal' | 'verbose';
  /** Where the text version of the tabs is shown. */
  declare textAlternative: 'off' | 'hidden' | 'visible';
  /** Motion preference override. */
  declare motion: 'auto' | 'reduce' | 'full';
  /** Always use finger sized targets. */
  declare touchTargets: boolean;
  /** Brand values turned into theme tokens on the element. */
  declare brand: WarTabsBrand | undefined;
  /** Palette used by tab groups. */
  declare palette: 'blues' | 'orange-blue' | 'okabe-ito' | 'brand';
  /** Multiplier of the font size. */
  declare fontScale: number;
  /** Replacements of built-in texts, by key. */
  declare messages: Record<string, Message>;
  /** Locale of texts and formats; empty follows the page. */
  declare locale: string;
  /** Number format of counts and amounts. */
  declare numberFormat: Intl.NumberFormatOptions;
  /** Numbering system such as `arab` or `deva`. */
  declare numberingSystem: string;
  /** Format of item dates. */
  declare dateFormat: Intl.DateTimeFormatOptions;
  /** Calendar such as `islamic` or `buddhist`. */
  declare calendar: string;
  /** Time zone of item dates. */
  declare timeZone: string;
  /** Show item dates relative to now. */
  declare relativeDates: boolean;
  /** Adds an imperial conversion hint to metric amounts. */
  declare unitSystem: 'metric' | 'imperial';
  /** Order tabs by label with locale rules. */
  declare sortTabs: boolean;
  /** Longest label in characters; 0 keeps labels whole. */
  declare abbreviate: number;
  /** Lengthen and mark texts to find layout problems. */
  declare pseudoLocale: boolean;
  /** Writing mode of the labels. */
  declare writingMode: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';
  /** Converts `data` into items. */
  declare adapter: WarTabsAdapter | undefined;
  /** Source data of `adapter`. */
  declare data: unknown;
  /** Most tabs in the DOM; 0 renders all. */
  declare maxRendered: number;
  /** Animate added tabs. */
  declare animateChanges: boolean;
  /** Milliseconds an update may take before it is reported. */
  declare renderBudget: number;
  /** The tab data is still loading. */
  declare loading: boolean;
  /** Time source for tests. */
  declare clock: (() => number) | undefined;
  /** Add `data-testid` hooks. */
  declare testIds: boolean;

  declare private focused: string;
  declare private layout: 'tabs' | 'accordion' | 'select';
  declare private menu: { type: 'more' | 'actions'; value: string } | null;
  declare private editing: string;
  declare private tip: string;
  declare private notice: string;
  declare private detached: string[];
  declare private shown: number;

  /** Duration of the last update in milliseconds. */
  get lastRenderMs(): number {
    return this.renderMs;
  }

  private renderMs = 0;

  private readonly live = new LiveRegionController(this);
  private readonly seen = new Set<string>();
  private readonly cloned = new Map<
    string,
    { template: HTMLTemplateElement; nodes: ChildNode[] }
  >();
  private readonly unloadTimers = new Map<
    string,
    ReturnType<typeof setTimeout>
  >();
  private readonly scrolls = new Map<string, number>();
  private readonly shared = new Map<string, unknown>();
  private readonly closed: { item: Tab; index: number }[] = [];
  private readonly past: string[] = [];
  private readonly undos: Edit[] = [];
  private readonly redos: Edit[] = [];
  private readonly stats = new Map<string, number>();
  private readonly eventLog: { name: string; detail: unknown }[] = [];
  private readonly problems: string[] = [];
  private readonly added = new Set<string>();
  private observer?: MutationObserver;
  private pressTimer?: ReturnType<typeof setTimeout>;
  private dragged = '';
  private lastValue = '';
  private lastSummary = '';
  private paused = false;
  private started = 0;

  constructor() {
    super();
    this.items = [];
    this.value = '';
    this.defaultValue = '';
    this.valueField = 'id';
    this.controlled = false;
    this.label = '';
    this.description = '';
    this.orientation = 'horizontal';
    this.activation = 'automatic';
    this.lazy = false;
    this.theme = 'auto';
    this.focusDisabled = false;
    this.wrap = true;
    this.keymap = {};
    this.badgeMax = 99;
    this.iconPosition = 'start';
    this.syncUrl = '';
    this.urlParam = 'tab';
    this.persistKey = '';
    this.persistTtl = 0;
    this.persistState = false;
    this.hashTarget = false;
    this.controls = false;
    this.loop = false;
    this.shortcuts = false;
    this.shortcutKeys = {};
    this.historyLimit = 20;
    this.position = 'top';
    this.scrollButtons = false;
    this.overflow = 'scroll';
    this.maxVisible = 0;
    this.fill = 'content';
    this.minTabWidth = '';
    this.listWidth = '';
    this.collapsed = false;
    this.responsive = false;
    this.breakpoints = { accordion: 480 };
    this.fallback = 'accordion';
    this.indicator = 'line';
    this.size = 'md';
    this.density = 'comfortable';
    this.variant = 'line';
    this.sticky = false;
    this.offsetTop = 0;
    this.align = 'start';
    this.keepAlive = true;
    this.unloadAfter = 0;
    this.transition = 'none';
    this.duration = 200;
    this.panelHeight = '';
    this.keepScroll = false;
    this.preload = 'none';
    this.preloadLimit = 2;
    this.closable = false;
    this.closeSelect = 'next';
    this.addable = false;
    this.addPosition = 'end';
    this.maxTabs = 0;
    this.reorderable = false;
    this.renamable = false;
    this.uniqueNames = false;
    this.detachable = false;
    this.contextMenu = false;
    this.longPress = 0;
    this.recentLimit = 10;
    this.groups = [];
    this.validate = false;
    this.mode = 'tabs';
    this.linear = false;
    this.dirty = [];
    this.warnUnsaved = false;
    this.permissions = [];
    this.permissionMode = 'disable';
    this.pattern = '';
    this.undoable = false;
    this.debug = false;
    this.announce = false;
    this.announceLevel = 'minimal';
    this.textAlternative = 'off';
    this.motion = 'auto';
    this.touchTargets = false;
    this.palette = 'okabe-ito';
    this.fontScale = 1;
    this.messages = {};
    this.locale = '';
    this.numberFormat = {};
    this.numberingSystem = '';
    this.dateFormat = { dateStyle: 'medium' };
    this.calendar = '';
    this.timeZone = '';
    this.relativeDates = false;
    this.unitSystem = 'metric';
    this.sortTabs = false;
    this.abbreviate = 0;
    this.pseudoLocale = false;
    this.writingMode = 'horizontal-tb';
    this.maxRendered = 0;
    this.animateChanges = false;
    this.renderBudget = 0;
    this.loading = false;
    this.testIds = false;
    this.focused = '';
    this.layout = 'tabs';
    this.menu = null;
    this.editing = '';
    this.tip = '';
    this.notice = '';
    this.detached = [];
    this.shown = 0;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (typeof MutationObserver === 'function') {
      this.observer = new MutationObserver(() => this.requestUpdate());
      this.observer.observe(this, {
        childList: true,
        subtree: true,
        attributeFilter: ['slot', 'data-label', 'data-disabled'],
      });
      this.disposables.add(() => this.observer?.disconnect());
    }
    this.toggleAttribute(
      'nested',
      !!this.parentElement?.closest(this.localName),
    );
    const view = this.ownerDocument.defaultView;
    const listen = (
      target: EventTarget,
      type: string,
      listener: (event: Event) => void,
    ) => {
      target.addEventListener(type, listener);
      this.disposables.add(() => target.removeEventListener(type, listener));
    };
    listen(this, 'keydown', (event) => this.onShortcut(event as KeyboardEvent));
    listen(this, 'war-panel-state', (event) => this.onPanelState(event));
    if (view) {
      listen(view, 'popstate', () => this.readAddress());
      listen(view, 'hashchange', () => this.readAddress());
      listen(view, 'beforeunload', (event) => {
        if (this.warnUnsaved && this.dirtyTabs().length) event.preventDefault();
      });
      listen(view, 'scroll', () => this.checkStuck());
    }
    this.disposables.add(
      watchLocale(this, () => {
        this.requestUpdate();
        this.emit('localechange', { locale: this.resolvedLocale() });
      }),
    );
    this.disposables.add(watchSize(this, (width) => this.resize(width)));
    this.disposables.add(() => {
      for (const timer of this.unloadTimers.values()) clearTimeout(timer);
      this.unloadTimers.clear();
      clearTimeout(this.pressTimer);
    });
  }

  protected override firstUpdated(): void {
    this.restoreLayout();
    const stored = this.readStored();
    if (!this.value && stored) this.apply(stored, 'storage');
    this.readAddress();
    if (!this.value && this.defaultValue) this.value = this.defaultValue;
  }

  /* Model */

  private panels(): HTMLElement[] {
    return Array.from(this.children ?? []).filter(
      (child): child is HTMLElement => !!child.slot,
    );
  }

  private panel(value: string): HTMLElement | undefined {
    return this.panels().find((panel) => panel.slot === value);
  }

  private source(): WarTabsItem[] {
    if (this.adapter && this.data !== undefined) {
      try {
        return this.adapter.toModel(this.data);
      } catch (error) {
        this.report('adapter', error);
        return this.items;
      }
    }
    if (this.items.length) return this.items;
    return this.panels()
      .filter((panel) => !['extra', 'empty', 'tooltip'].includes(panel.slot))
      .filter((panel) => !panel.slot.startsWith('header-'))
      .map((panel) => {
        const data = panel.dataset;
        return {
          value: panel.slot,
          label: data.label ?? panel.slot,
          disabled: panel.hasAttribute('data-disabled'),
          ...(data.icon ? { icon: data.icon } : {}),
          ...(data.badge ? { badge: Number(data.badge) || data.badge } : {}),
          ...(data.tooltip ? { tooltip: data.tooltip } : {}),
          ...(data.href ? { href: data.href } : {}),
        };
      });
  }

  /** Every tab with a text key, before windowing. */
  private tabs(): Tab[] {
    const seen = new Set<string>();
    const result: Tab[] = [];
    for (const item of this.source()) {
      if (!item || item.value === undefined || item.value === null) {
        this.report('items', 'A tab without a value was skipped');
        continue;
      }
      const value = tabKey(item.value, this.valueField);
      if (seen.has(value)) {
        this.report('duplicate', `Duplicate tab value ${value}`);
        continue;
      }
      seen.add(value);
      const locked =
        !!item.permission && !this.permissions.includes(item.permission);
      result.push({
        ...item,
        value,
        label: item.label || value,
        disabled: item.disabled || (locked && this.permissionMode !== 'hide'),
        hidden: item.hidden || (locked && this.permissionMode === 'hide'),
      });
    }
    if (this.sortTabs) {
      const collator = new Intl.Collator(this.resolvedLocale(), {
        numeric: true,
        sensitivity: 'base',
      });
      result.sort((a, b) => collator.compare(a.label, b.label));
    }
    return [
      ...result.filter((tab) => tab.pinned),
      ...result.filter((tab) => !tab.pinned),
    ];
  }

  private current(): string {
    const tabs = this.tabs().filter((tab) => !tab.hidden);
    const wanted = this.value || this.defaultValue;
    const match = tabs.find((tab) => tab.value === wanted);
    return (match ?? tabs.find((tab) => !tab.disabled))?.value ?? '';
  }

  private find(value: string): Tab | undefined {
    return this.tabs().find((tab) => tab.value === value);
  }

  private enabled(): Tab[] {
    return this.tabs().filter((tab) => !tab.disabled && !tab.hidden);
  }

  private report(source: string, error: unknown): void {
    const message = error instanceof Error ? error.message : String(error);
    const key = `${source}:${message}`;
    if (this.problems.includes(key)) return;
    this.problems.push(key);
    queueMicrotask(() => this.fire('error', { source, message }));
  }

  /** Clears reported errors and renders again. */
  retry(value?: string): void {
    this.problems.length = 0;
    if (value !== undefined) this.fire('retry', { value });
    this.requestUpdate();
  }

  private fire(
    name: string,
    detail: unknown,
    options: { cancelable?: boolean } = {},
  ): boolean {
    this.eventLog.push({ name: `war-${name}`, detail });
    if (this.eventLog.length > 50) this.eventLog.shift();
    return this.emit(name, detail, options);
  }

  /* Texts and formats */

  private resolvedLocale(): string {
    const base =
      this.locale ||
      this.closest('[lang]')?.getAttribute('lang') ||
      this.ownerDocument.documentElement.lang ||
      'en';
    const extensions = [
      this.calendar ? `ca-${this.calendar}` : '',
      this.numberingSystem ? `nu-${this.numberingSystem}` : '',
    ].filter(Boolean);
    return extensions.length ? `${base}-u-${extensions.join('-')}` : base;
  }

  private pseudo(text: string): string {
    if (!this.pseudoLocale) return text;
    const accents: Record<string, string> = {
      a: 'á',
      e: 'é',
      i: 'í',
      o: 'ó',
      u: 'ú',
    };
    const mapped = text.replace(/[aeiou]/g, (letter) => accents[letter]!);
    return `[${mapped}${'~'.repeat(Math.ceil(text.length / 3))}]`;
  }

  private text(
    key: string,
    values: Record<string, string | number> = {},
  ): string {
    const locale = this.resolvedLocale();
    if (!catalog.has(key, locale))
      void catalog.load(locale).then(() => {
        if (catalog.has(key, locale)) this.requestUpdate();
      });
    const override = this.messages[key];
    try {
      return this.pseudo(
        override === undefined
          ? catalog.format(key, locale, values)
          : formatMessage(override, locale, values),
      );
    } catch (error) {
      this.report('message', error);
      return key;
    }
  }

  /** Replaces built-in texts. */
  setMessages(messages: Record<string, Message>): void {
    this.messages = { ...this.messages, ...messages };
  }

  private shortLabel(label: string): string {
    const text = this.pseudo(label);
    if (!this.abbreviate) return text;
    const graphemes = Array.from(
      new Intl.Segmenter(this.resolvedLocale()).segment(text),
      (part) => part.segment,
    );
    return graphemes.length > this.abbreviate
      ? `${graphemes.slice(0, this.abbreviate - 1).join('')}…`
      : text;
  }

  private meta(tab: Tab): string[] {
    const locale = this.resolvedLocale();
    const parts: string[] = [];
    try {
      if (tab.date !== undefined) {
        const date = new Date(tab.date);
        if (this.relativeDates) {
          const now = this.clock?.() ?? Date.now();
          const days = Math.round((date.getTime() - now) / 86_400_000);
          parts.push(
            formatRelativeTime(days, 'day', locale, { numeric: 'auto' }),
          );
        } else {
          parts.push(
            formatDate(date, locale, {
              ...this.dateFormat,
              ...(this.timeZone ? { timeZone: this.timeZone } : {}),
            }),
          );
        }
      }
      if (tab.amount !== undefined) {
        if (tab.currency)
          parts.push(formatCurrency(tab.amount, tab.currency, locale));
        else if (tab.unit) {
          const unit = (amount: number, name: string) =>
            formatNumber(amount, locale, {
              ...this.numberFormat,
              style: 'unit',
              unit: name,
              maximumFractionDigits: 1,
            });
          const hint =
            this.unitSystem === 'imperial' && tab.unit === 'kilometer'
              ? ` (${unit(tab.amount * 0.621371, 'mile')})`
              : '';
          parts.push(unit(tab.amount, tab.unit) + hint);
        } else parts.push(formatNumber(tab.amount, locale, this.numberFormat));
      }
    } catch (error) {
      this.report('format', error);
    }
    return parts;
  }

  /* Selection */

  /** Selects a tab from code. Invalid values are ignored. */
  select(value: string): void {
    this.choose(value, 'api');
  }

  private choose(value: string, cause: WarTabsCause): void {
    const previousValue = this.current();
    const tab = this.find(value);
    if (!tab || tab.disabled || tab.hidden || value === previousValue) return;
    if (!this.reachable(value)) return;
    const detail = this.detail(value, previousValue, cause);
    if (!this.fire('beforechange', detail, { cancelable: true })) return;
    const guard = this.beforeLeave?.(previousValue, value);
    const finish = (answer: boolean | string | undefined) => {
      if (answer === false || typeof answer === 'string') {
        this.notice = typeof answer === 'string' ? answer : '';
        return;
      }
      this.commit(detail);
    };
    if (guard instanceof Promise)
      void guard.then(finish, (error: unknown) =>
        this.report('beforeLeave', error),
      );
    else finish(guard);
  }

  private detail(
    value: string,
    previousValue: string,
    cause: WarTabsCause,
  ): WarTabsChangeDetail {
    return {
      value,
      previousValue,
      cause,
      index: this.tabs().findIndex((tab) => tab.value === value),
      programmatic: cause !== 'pointer' && cause !== 'keyboard',
    };
  }

  private commit(detail: WarTabsChangeDetail): void {
    this.notice = '';
    if (!this.controlled) this.apply(detail.value, detail.cause);
    this.fire('change', detail);
    this.fire('value-change', detail.value);
  }

  private apply(value: string, cause: WarTabsCause): void {
    const previous = this.current();
    this.saveScroll(previous);
    if (previous && cause !== 'history') {
      this.past.push(previous);
      while (this.past.length > this.historyLimit) this.past.shift();
    }
    this.value = value;
    this.stats.set(value, (this.stats.get(value) ?? 0) + 1);
    this.fire('interaction', { value, cause });
    this.writeStored(value);
    if (cause !== 'url') this.writeAddress(value);
  }

  /** Returns to the default tab. */
  reset(): void {
    const value = this.defaultValue || this.enabled()[0]?.value || '';
    this.forget();
    this.choose(value, 'api');
  }

  /** Returns to the tab shown before. */
  back(): void {
    const value = this.past.pop();
    if (value !== undefined) this.choose(value, 'history');
  }

  /** Recently shown tabs, oldest first. */
  get history(): readonly string[] {
    return [...this.past];
  }

  private step(offset: number): void {
    const tabs = this.enabled();
    let index = tabs.findIndex((tab) => tab.value === this.current()) + offset;
    if (this.loop) index = (index + tabs.length) % tabs.length;
    const target = tabs[index];
    if (target) this.choose(target.value, 'api');
  }

  /** Selects the following tab. */
  next(): void {
    if (this.mode === 'steps') this.complete(this.current());
    this.step(1);
  }

  /** Selects the preceding tab. */
  previous(): void {
    this.step(-1);
  }

  private reachable(value: string): boolean {
    if (this.mode !== 'steps' || !this.linear) return true;
    const tabs = this.tabs();
    const index = tabs.findIndex((tab) => tab.value === value);
    return tabs.slice(0, index).every((tab) => tab.completed);
  }

  /** Marks a step as done. */
  complete(value: string, completed = true): void {
    this.change(value, { completed });
  }

  /** Moves focus to a tab. */
  focusTab(value: string): void {
    this.focused = value;
    this.button(value)?.focus();
  }

  /* Persistence and address */

  private store(): Storage | undefined {
    if (!this.persistKey) return undefined;
    try {
      return this.storage ?? this.ownerDocument.defaultView?.localStorage;
    } catch {
      return undefined;
    }
  }

  private readJson<T>(key: string): T | undefined {
    try {
      const raw = this.store()?.getItem(key);
      return raw ? (JSON.parse(raw) as T) : undefined;
    } catch {
      return undefined;
    }
  }

  private writeJson(key: string, value: unknown): void {
    try {
      this.store()?.setItem(key, JSON.stringify(value));
    } catch (error) {
      this.report('storage', error);
    }
  }

  private readStored(): string | undefined {
    const stored = this.readJson<{ value: string; at: number }>(
      this.persistKey,
    );
    if (!stored) return undefined;
    const now = this.clock?.() ?? Date.now();
    if (this.persistTtl && now - stored.at > this.persistTtl) return undefined;
    return this.find(stored.value) ? stored.value : undefined;
  }

  private writeStored(value: string): void {
    this.writeJson(this.persistKey, {
      value,
      at: this.clock?.() ?? Date.now(),
    });
  }

  /** Removes the stored tab, layout and form values. */
  forget(): void {
    for (const suffix of ['', ':layout', ':fields'])
      this.store()?.removeItem(this.persistKey + suffix);
  }

  private saveLayout(): void {
    if (this.pattern === 'workspace' || this.tabs().some((tab) => tab.pinned))
      this.writeJson(`${this.persistKey}:layout`, this.items);
  }

  private restoreLayout(): void {
    const layout = this.readJson<WarTabsItem[]>(`${this.persistKey}:layout`);
    if (Array.isArray(layout)) this.items = layout;
  }

  private readAddress(): void {
    const location = this.ownerDocument.defaultView?.location;
    if (!location) return;
    if (this.hashTarget && location.hash) {
      this.openTarget(location.hash.slice(1));
      return;
    }
    if (!this.syncUrl) return;
    let value: string | null | undefined;
    if (this.syncUrl === 'query')
      value = new URLSearchParams(location.search).get(this.urlParam);
    else if (this.syncUrl === 'hash')
      value = new URLSearchParams(location.hash.slice(1)).get(this.urlParam);
    else value = location.pathname.split('/').pop();
    const tab = value ? this.find(value) : undefined;
    if (tab && !tab.disabled && tab.value !== this.current())
      this.commit(this.detail(tab.value, this.current(), 'url'));
  }

  private writeAddress(value: string): void {
    const view = this.ownerDocument.defaultView;
    if (!this.syncUrl || !view) return;
    const url = new URL(view.location.href);
    if (this.syncUrl === 'query') url.searchParams.set(this.urlParam, value);
    else if (this.syncUrl === 'hash')
      url.hash = new URLSearchParams({ [this.urlParam]: value }).toString();
    else url.pathname = url.pathname.replace(/[^/]*$/, value);
    if (!this.fire('navigate', { value, href: url.href }, { cancelable: true }))
      return;
    try {
      view.history.pushState(view.history.state, '', url);
    } catch (error) {
      this.report('address', error);
    }
  }

  /** Opens the tab holding the element with this id and focuses it. */
  openTarget(id: string): boolean {
    const panel = this.panels().find(
      (child) => child.id === id || child.querySelector(`#${CSS.escape(id)}`),
    );
    const target =
      panel?.id === id
        ? panel
        : panel?.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
    if (!panel || !target) return false;
    this.choose(panel.slot, 'url');
    void this.updateComplete.then(() => {
      target.tabIndex = target.tabIndex < 0 ? -1 : target.tabIndex;
      target.scrollIntoView?.({ block: 'nearest' });
      target.focus();
    });
    return true;
  }

  /* Editing tabs */

  private raw(): WarTabsItem[] {
    return [...(this.items.length ? this.items : this.source())];
  }

  private indexIn(items: WarTabsItem[], value: string): number {
    return items.findIndex(
      (item) => tabKey(item.value, this.valueField) === value,
    );
  }

  private change(value: string, patch: Partial<WarTabsItem>): void {
    const items = this.raw();
    const index = this.indexIn(items, value);
    if (index < 0) return;
    items[index] = { ...items[index]!, ...patch };
    this.items = items;
    this.saveLayout();
  }

  /** Updates one tab in place. */
  updateTab(value: string, patch: Partial<WarTabsItem>): void {
    this.change(value, patch);
  }

  /** Holds rendering until `resume()`. */
  pause(): void {
    this.paused = true;
  }

  /** Renders the changes held by `pause()`. */
  resume(): void {
    this.paused = false;
    this.requestUpdate();
  }

  protected override shouldUpdate(): boolean {
    return !this.paused;
  }

  private record(edit: Edit): void {
    if (!this.undoable) return;
    this.undos.push(edit);
    if (this.undos.length > this.historyLimit) this.undos.shift();
    this.redos.length = 0;
  }

  /** Reverts the last close, move or rename. */
  undo(): void {
    const edit = this.undos.pop();
    if (!edit) return;
    edit.undo();
    this.redos.push(edit);
  }

  /** Applies the last reverted edit again. */
  redo(): void {
    const edit = this.redos.pop();
    if (!edit) return;
    edit.redo();
    this.undos.push(edit);
  }

  private get workspace(): boolean {
    return this.pattern === 'workspace';
  }

  /** Adds a tab and selects it. */
  addTab(item?: WarTabsItem): boolean {
    const items = this.raw();
    if (this.maxTabs && items.length >= this.maxTabs) {
      this.notice = this.text('tabsMax', { count: this.maxTabs });
      return false;
    }
    let count = items.length + 1;
    while (this.indexIn(items, `tab-${count}`) >= 0) count += 1;
    const next = item ?? {
      value: `tab-${count}`,
      label: this.text('tabsNew', { count }),
    };
    const value = tabKey(next.value, this.valueField);
    if (this.indexIn(items, value) >= 0) return false;
    if (!this.fire('add', { item: next }, { cancelable: true })) return false;
    const after =
      this.addPosition === 'after'
        ? this.indexIn(items, this.current()) + 1
        : items.length;
    items.splice(after, 0, next);
    this.added.add(value);
    this.items = items;
    this.saveLayout();
    this.choose(value, 'api');
    return true;
  }

  /** Removes a tab without asking. */
  removeTab(value: string): void {
    const items = this.raw();
    const index = this.indexIn(items, value);
    if (index < 0) return;
    const wasCurrent = value === this.current();
    const tabs = this.enabled();
    const at = tabs.findIndex((tab) => tab.value === value);
    const after = tabs[at + 1];
    const before = tabs[at - 1];
    const neighbour =
      this.closeSelect === 'previous' ? (before ?? after) : (after ?? before);
    items.splice(index, 1);
    this.items = items;
    // An empty `items` would fall back to the markup, so drop that panel too.
    if (!items.length) this.panel(value)?.remove();
    this.saveLayout();
    if (wasCurrent && neighbour) {
      const detail = this.detail(neighbour.value, value, 'removed');
      this.value = neighbour.value;
      this.fire('change', detail);
      this.fire('value-change', neighbour.value);
    }
  }

  /** Closes a tab as the user would: cancelable, confirmed and restorable. */
  async close(value: string): Promise<boolean> {
    const tab = this.find(value);
    if (!tab || tab.pinned || tab.closable === false) return false;
    if (tab.modified || this.dirty.includes(value)) {
      const ok = this.confirmClose
        ? await this.confirmClose(tab)
        : (this.ownerDocument.defaultView?.confirm?.(
            this.text('tabsConfirmClose', { label: tab.label }),
          ) ?? true);
      if (!ok) return false;
    }
    if (!this.fire('close', { value }, { cancelable: true })) return false;
    const index = this.indexIn(this.raw(), value);
    const item = this.raw()[index] as Tab;
    const entry = { item, index };
    this.closed.unshift(entry);
    this.closed.length = Math.min(this.closed.length, this.recentLimit);
    this.removeTab(value);
    this.record({
      undo: () => this.restore(value),
      redo: () => this.removeTab(value),
    });
    this.say(this.text('tabsClosed', { label: tab.label }));
    return true;
  }

  /** Closed tabs, most recent first. */
  get recentlyClosed(): readonly string[] {
    return this.closed.map(({ item }) => tabKey(item.value, this.valueField));
  }

  /** Reopens the last closed tab, or the one with this value. */
  restore(value?: string): void {
    const at = value === undefined ? 0 : this.recentlyClosed.indexOf(value);
    const [entry] = at < 0 ? [] : this.closed.splice(at, 1);
    if (!entry) return;
    const items = this.raw();
    items.splice(entry.index, 0, entry.item);
    this.items = items;
    this.saveLayout();
    this.choose(tabKey(entry.item.value, this.valueField), 'api');
  }

  /** Moves a tab to a new position. */
  move(value: string, to: number): boolean {
    const items = this.raw();
    const from = this.indexIn(items, value);
    const target = Math.max(0, Math.min(items.length - 1, to));
    if (from < 0 || from === target) return false;
    if (items[from]!.fixed || items[target]!.fixed) return false;
    const detail = { value, from, to: target };
    if (!this.fire('reorder', detail, { cancelable: true })) return false;
    const shift = (a: number, b: number) => {
      const list = this.raw();
      list.splice(b, 0, ...list.splice(a, 1));
      this.items = list;
      this.saveLayout();
    };
    shift(from, target);
    this.record({
      undo: () => shift(target, from),
      redo: () => shift(from, target),
    });
    this.say(
      this.text('tabsMoved', {
        label: items[from]!.label,
        position: target + 1,
      }),
    );
    return true;
  }

  /** Changes a label. */
  rename(value: string, label: string): boolean {
    const tab = this.find(value);
    const name = label.trim();
    if (!tab || !name || name === tab.label) return false;
    if (this.uniqueNames && this.tabs().some((other) => other.label === name)) {
      this.notice = this.text('tabsDuplicateName');
      return false;
    }
    const detail = { value, label: name };
    if (!this.fire('rename', detail, { cancelable: true })) return false;
    const old = tab.label;
    this.change(value, { label: name });
    this.record({
      undo: () => this.change(value, { label: old }),
      redo: () => this.change(value, { label: name }),
    });
    this.say(this.text('tabsRenamed', { label: name }));
    return true;
  }

  /** Pins or unpins a tab. */
  pin(value: string, pinned = true): void {
    this.change(value, { pinned });
    this.writeJson(`${this.persistKey}:layout`, this.items);
  }

  /** Copies a tab next to itself. */
  duplicate(value: string): void {
    const items = this.raw();
    const index = this.indexIn(items, value);
    if (index < 0) return;
    let copy = `${value}-copy`;
    while (this.indexIn(items, copy) >= 0) copy += '-copy';
    items.splice(index + 1, 0, { ...items[index]!, value: copy });
    this.items = items;
    this.saveLayout();
  }

  /** Hands a panel to the host, for example to open it in a window. */
  detach(value: string): void {
    if (this.detached.includes(value)) return;
    if (!this.fire('detach', { value }, { cancelable: true })) return;
    const panel = this.panel(value);
    this.detachHook?.(value, panel ? [panel] : []);
    this.detached = [...this.detached, value];
  }

  /** Returns a detached panel. Its nodes and state were kept. */
  attach(value: string): void {
    const panel = this.detachedNodes.get(value);
    if (panel) this.append(panel);
    this.detached = this.detached.filter((item) => item !== value);
    this.fire('attach', { value });
  }

  private readonly detachedNodes = new Map<string, HTMLElement>();

  /** Releases timers, observers and stored references. */
  destroy(): void {
    this.remove();
    this.cloned.clear();
    this.shared.clear();
    this.closed.length = 0;
    this.eventLog.length = 0;
  }

  /* Forms */

  private fieldsOf(value: string): Field[] {
    const panel = this.panel(value);
    return panel ? Array.from(panel.querySelectorAll<Field>(fields)) : [];
  }

  /** Invalid fields, or the count set by the host, of one tab. */
  errorCount(value: string): number {
    const tab = this.find(value);
    if (tab?.errorCount !== undefined) return tab.errorCount;
    if (!this.validate) return 0;
    return this.fieldsOf(value).filter((field) => !field.validity.valid).length;
  }

  /** Opens the first tab with an error and focuses the field. */
  focusFirstError(): boolean {
    const tab = this.tabs().find((item) => this.errorCount(item.value) > 0);
    if (!tab) return false;
    this.choose(tab.value, 'api');
    void this.updateComplete.then(() =>
      this.fieldsOf(tab.value)
        .find((field) => !field.validity.valid)
        ?.focus(),
    );
    return true;
  }

  /** Values of named fields in every panel, hidden ones included. */
  get values(): Record<string, string> {
    const result: Record<string, string> = {};
    for (const tab of this.tabs())
      for (const field of this.fieldsOf(tab.value)) {
        if (!field.name || field.disabled) continue;
        if (
          field instanceof HTMLInputElement &&
          ['checkbox', 'radio'].includes(field.type) &&
          !field.checked
        )
          continue;
        result[field.name] = field.value;
      }
    return result;
  }

  /** Collects every panel for one submit and lists the tabs with problems. */
  submit(): {
    values: Record<string, string>;
    problems: { value: string; count: number }[];
  } {
    this.validate = true;
    const problems = this.tabs()
      .map((tab) => ({
        value: tab.value,
        count: this.errorCount(tab.value),
      }))
      .filter((entry) => entry.count > 0);
    const result = { values: this.values, problems };
    this.notice = problems.length
      ? problems
          .map(
            ({ value, count }) =>
              `${this.find(value)!.label}: ${this.text('tabsErrors', { count })}`,
          )
          .join('. ')
      : '';
    if (problems.length) this.focusFirstError();
    else this.fire('submit', result);
    this.requestUpdate();
    return result;
  }

  private dirtyTabs(): string[] {
    return this.tabs()
      .filter((tab) => tab.modified || this.dirty.includes(tab.value))
      .map((tab) => tab.value);
  }

  private settle(name: 'save-all' | 'discard-all'): void {
    const values = this.dirtyTabs();
    if (!this.fire(name, { values }, { cancelable: true })) return;
    this.dirty = [];
    for (const value of values) this.change(value, { modified: false });
  }

  /** Asks the host to save every unsaved tab. */
  saveAll(): void {
    this.settle('save-all');
  }

  /** Asks the host to discard every unsaved tab. */
  discardAll(): void {
    for (const value of this.dirtyTabs())
      for (const field of this.fieldsOf(value)) {
        if (field instanceof HTMLSelectElement) continue;
        field.value = field.defaultValue;
      }
    this.settle('discard-all');
  }

  private saveScroll(value: string): void {
    const node = this.panelNode(value);
    if (node && this.keepScroll) this.scrolls.set(value, node.scrollTop);
    if (!this.persistState || !this.persistKey) return;
    const stored =
      this.readJson<Record<string, string>>(`${this.persistKey}:fields`) ?? {};
    this.writeJson(`${this.persistKey}:fields`, {
      ...stored,
      ...this.values,
    });
  }

  private restoreFields(value: string): void {
    if (!this.persistState) return;
    const stored = this.readJson<Record<string, string>>(
      `${this.persistKey}:fields`,
    );
    for (const field of this.fieldsOf(value))
      if (field.name && stored?.[field.name] !== undefined)
        field.value = stored[field.name]!;
  }

  /* Description and state */

  /** The tabs and the selection as a sentence and a list. */
  describe(): string {
    const tabs = this.tabs().filter((tab) => !tab.hidden);
    const current = tabs.find((tab) => tab.value === this.current());
    const summary = this.text('tabsSummary', {
      total: tabs.length,
      label: current?.label ?? '',
    });
    return `${summary} ${tabs.map((tab) => tab.label).join(', ')}`;
  }

  /** What changed since the last selection, in words. */
  describeChanges(): string {
    return this.lastSummary || this.text('tabsUnchanged');
  }

  /** Plain snapshot for tests and debugging. */
  getState(): WarTabsState {
    return {
      value: this.current(),
      tabs: this.tabs().map((tab) => ({
        value: tab.value,
        label: tab.label,
        disabled: !!tab.disabled,
        hidden: !!tab.hidden,
      })),
      layout: this.layout,
      closed: [...this.recentlyClosed],
      history: [...this.past],
    };
  }

  /** Selections per tab, kept only in memory. */
  getStats(): Record<string, number> {
    return Object.fromEntries(this.stats);
  }

  /** The last 50 events. */
  getEventLog(): readonly { name: string; detail: unknown }[] {
    return [...this.eventLog];
  }

  /** Local timings and warnings. Nothing is sent anywhere. */
  diagnostics(): { renderMs: number; tabs: number; warnings: string[] } {
    return {
      renderMs: this.lastRenderMs,
      tabs: this.tabs().length,
      warnings: [...this.problems],
    };
  }

  /** The converted data, when `adapter` can write it back. */
  fromModel(): unknown {
    return this.adapter?.fromModel?.(this.raw());
  }

  /** Builds a static view of all panels, or the current one. */
  async printView(scope: 'all' | 'active' = 'all'): Promise<HTMLElement> {
    const tabs = this.tabs().filter(
      (tab) => !tab.hidden && (scope === 'all' || tab.value === this.current()),
    );
    try {
      const { buildPrintView } = await import('./tabs-print.js');
      return buildPrintView(
        this.ownerDocument,
        tabs.map((tab) => {
          this.materialise(tab.value);
          const panel = this.panel(tab.value);
          return { label: tab.label, nodes: panel ? [panel] : [] };
        }),
      );
    } catch (error) {
      this.report('print', error);
      const fallback = this.ownerDocument.createElement('div');
      fallback.textContent = this.describe();
      return fallback;
    }
  }

  /** Prints through a temporary view in the page. */
  async print(scope: 'all' | 'active' = 'all'): Promise<void> {
    const view = await this.printView(scope);
    this.ownerDocument.body.append(view);
    this.ownerDocument.defaultView?.print();
    view.remove();
  }

  private say(message: string): void {
    if (this.announce) this.live.announce(message);
  }

  /* Panels */

  private materialise(value: string): void {
    const panel = this.panel(value);
    const template = panel?.querySelector(':scope > template');
    if (!panel || !(template instanceof HTMLTemplateElement)) return;
    const content = template.content.cloneNode(true) as DocumentFragment;
    this.cloned.set(value, { template, nodes: [...content.childNodes] });
    panel.append(content);
    template.remove();
    this.restoreFields(value);
  }

  private unload(value: string): void {
    const entry = this.cloned.get(value);
    const panel = this.panel(value);
    if (!entry || !panel || value === this.current()) return;
    for (const node of entry.nodes) node.remove();
    panel.append(entry.template);
    this.cloned.delete(value);
    this.seen.delete(value);
    this.requestUpdate();
  }

  private retire(value: string): void {
    const tab = this.find(value);
    if (!tab) return;
    const keep = tab.keepAlive ?? this.keepAlive;
    if (keep && !this.unloadAfter) return;
    this.unloadTimers.set(
      value,
      setTimeout(() => this.unload(value), keep ? this.unloadAfter : 0),
    );
  }

  private prepare(value: string): void {
    if (this.seen.has(value) || this.preload === 'none') return;
    const ahead = [...this.cloned.keys()].filter(
      (key) => key !== this.current(),
    ).length;
    if (ahead >= this.preloadLimit) return;
    this.materialise(value);
    this.fire('preload', { value });
  }

  private onPanelState(event: Event): void {
    if (event.target === this) return;
    const { key, value } = (
      event as CustomEvent<{
        key: string;
        value: unknown;
      }>
    ).detail;
    event.stopPropagation();
    this.shared.set(key, value);
    this.applyShared();
    this.fire('link', { key, value });
  }

  private applyShared(): void {
    for (const tab of this.tabs())
      for (const key of tab.link ?? []) {
        if (!this.shared.has(key)) continue;
        this.panel(tab.value)?.setAttribute(
          `data-link-${key}`,
          String(this.shared.get(key)),
        );
      }
  }

  /* Layout */

  private resize(width: number): void {
    this.toggleAttribute('data-narrow', width < 320);
    if (this.responsive) {
      const { accordion = 0, select = 0 } = this.breakpoints;
      this.layout =
        width < select ? 'select' : width < accordion ? this.fallback : 'tabs';
    }
    this.reveal();
  }

  private reveal(): void {
    this.button(this.current())?.scrollIntoView?.({
      block: 'nearest',
      inline: 'nearest',
    });
    const list = this.renderRoot.querySelector<HTMLElement>('.list');
    if (!list) return;
    this.toggleAttribute(
      'data-overflow-end',
      list.scrollWidth - list.clientWidth - Math.abs(list.scrollLeft) > 1,
    );
    if (list.scrollWidth > list.clientWidth + 1 && list.clientWidth)
      this.fire('overflow', {
        hidden: list.scrollWidth - list.clientWidth,
      });
    const mark = this.renderRoot.querySelector<HTMLElement>('.indicator');
    const button = this.button(this.current())?.parentElement;
    if (mark && button) {
      mark.style.setProperty('width', `${button.offsetWidth}px`);
      mark.style.setProperty('transform', `translateX(${button.offsetLeft}px)`);
    }
  }

  /** Scrolls the list by most of its width; negative goes back. */
  scrollList(direction: 1 | -1): void {
    const list = this.renderRoot.querySelector<HTMLElement>('.list');
    if (!list) return;
    const sign = this.direction === 'rtl' ? -direction : direction;
    list.scrollBy?.({
      left: sign * Math.max(80, list.clientWidth * 0.8),
      behavior: 'smooth',
    });
  }

  private checkStuck(): void {
    if (!this.sticky) return;
    const top = this.getBoundingClientRect().top;
    this.toggleAttribute('data-stuck', top < this.offsetTop);
  }

  /* Interaction */

  private button(value: string): HTMLElement | undefined {
    return this.buttons().find((node) => node.dataset.value === value);
  }

  private buttons(): HTMLElement[] {
    return Array.from(
      this.renderRoot?.querySelectorAll<HTMLElement>('.tab') ?? [],
    );
  }

  private get vertical(): boolean {
    return (
      this.orientation === 'vertical' ||
      this.position === 'start' ||
      this.position === 'end'
    );
  }

  /** Every key the component answers to, for help screens. */
  get keys(): { key: string; action: string }[] {
    const vertical = this.vertical;
    return [
      { key: vertical ? 'ArrowDown' : 'ArrowRight', action: 'next' },
      { key: vertical ? 'ArrowUp' : 'ArrowLeft', action: 'previous' },
      { key: 'Home', action: 'first' },
      { key: 'End', action: 'last' },
      { key: 'Enter', action: 'select' },
      { key: 'Space', action: 'select' },
      { key: 'Escape', action: 'dismiss tooltip or menu' },
      ...(this.closable || this.workspace
        ? [{ key: 'Delete', action: 'close' }]
        : []),
      ...(this.renamable ? [{ key: 'F2', action: 'rename' }] : []),
      ...(this.reorderable || this.workspace
        ? [{ key: 'Alt+Shift+Arrow', action: 'move' }]
        : []),
      ...(this.contextMenu ? [{ key: 'Shift+F10', action: 'actions' }] : []),
      ...(this.shortcuts ? [{ key: 'Alt+1…9', action: 'select tab' }] : []),
      ...(this.undoable
        ? [{ key: 'Control+Z / Control+Y', action: 'undo / redo' }]
        : []),
    ];
  }

  private onShortcut(event: KeyboardEvent): void {
    const origin = event.composedPath()[0] as HTMLElement;
    if (origin.matches?.(`${fields}, [contenteditable]`)) return;
    const control = event.ctrlKey || event.metaKey;
    const key = event.key.toLowerCase();
    let handled = true;
    if (this.shortcuts && event.altKey && /^Digit[1-9]$/.test(event.code)) {
      const tab = this.enabled()[Number(event.code.slice(5)) - 1];
      if (tab) this.choose(tab.value, 'keyboard');
    } else if (event.altKey && this.shortcutKeys[event.code]) {
      this.choose(this.shortcutKeys[event.code]!, 'keyboard');
    } else if (this.shortcuts && event.altKey && event.code === 'PageDown')
      this.next();
    else if (this.shortcuts && event.altKey && event.code === 'PageUp')
      this.previous();
    else if (this.undoable && control && key === 'z') this.undo();
    else if (this.undoable && control && key === 'y') this.redo();
    else if (event.altKey && event.shiftKey && event.code === 'KeyT')
      this.restore();
    else handled = false;
    if (handled) event.preventDefault();
  }

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    const target = event.target as HTMLElement;
    if (!target.classList.contains('tab')) return;
    const value = target.dataset.value ?? '';
    if (event.key === 'Escape') {
      this.tip = '';
      this.menu = null;
      return;
    }
    if (event.key === 'F2' && this.renamable) {
      event.preventDefault();
      this.editing = value;
      return;
    }
    if (event.key === 'Delete' && (this.closable || this.workspace)) {
      event.preventDefault();
      void this.close(value);
      return;
    }
    if (this.contextMenu && event.key === 'F10' && event.shiftKey) {
      event.preventDefault();
      this.openMenu(value);
      return;
    }
    const vertical = this.vertical;
    const rtl = !vertical && this.direction === 'rtl';
    const next =
      this.keymap.next ??
      (vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight');
    const previous =
      this.keymap.previous ??
      (vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft');
    const first = this.keymap.first ?? 'Home';
    const last = this.keymap.last ?? 'End';
    if (![next, previous, first, last].includes(event.key)) return;
    event.preventDefault();
    if (
      event.altKey &&
      event.shiftKey &&
      (this.reorderable || this.workspace)
    ) {
      const at = this.indexIn(this.raw(), value);
      this.move(value, at + (event.key === next ? 1 : -1));
      void this.updateComplete.then(() => this.focusTab(value));
      return;
    }
    const enabled = this.buttons().filter(
      (node) => !(node as HTMLButtonElement).disabled,
    );
    const index = enabled.indexOf(target);
    let to = index + (event.key === next ? 1 : -1);
    if (this.wrap) to = (to + enabled.length) % enabled.length;
    const found =
      event.key === first
        ? enabled[0]
        : event.key === last
          ? enabled.at(-1)
          : enabled[to];
    if (!found) return;
    this.focused = found.dataset.value ?? '';
    found.focus();
    if (this.activation === 'automatic') this.choose(this.focused, 'keyboard');
  };

  private readonly onFocusOut = (event: FocusEvent): void => {
    const next = event.relatedTarget as Node | null;
    this.tip = '';
    if (!next || !this.renderRoot.querySelector('.list')?.contains(next))
      this.focused = '';
  };

  private onClick(event: MouseEvent, tab: Tab): void {
    if (tab.disabled) {
      event.preventDefault();
      this.notice = tab.reason ?? '';
      return;
    }
    if (tab.href) {
      const modified =
        event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey;
      if (modified) return;
      const detail = { value: tab.value, href: tab.href };
      if (!this.fire('navigate', detail, { cancelable: true }))
        event.preventDefault();
    }
    this.choose(tab.value, event.detail ? 'pointer' : 'keyboard');
  }

  private openMenu(value: string): void {
    this.menu = { type: 'actions', value };
    void this.updateComplete.then(() =>
      this.renderRoot.querySelector<HTMLElement>('.popup button')?.focus(),
    );
  }

  private press(value: string, event: PointerEvent): void {
    clearTimeout(this.pressTimer);
    if (!this.longPress || event.pointerType === 'mouse') return;
    this.pressTimer = setTimeout(() => this.openMenu(value), this.longPress);
  }

  private readonly release = (): void => clearTimeout(this.pressTimer);

  /* Rendering */

  protected override willUpdate(): void {
    this.started = performance.now();
  }

  protected override updated(changed: Map<string, unknown>): void {
    this.reflect(changed);
    const value = this.current();
    this.toggleAttribute('data-empty', !value);
    if (value) this.show(value);
    for (const [key, panel] of this.detachedPanels())
      this.detachedNodes.set(key, panel);
    this.applyShared();
    this.renderMs = performance.now() - this.started;
    if (this.renderBudget && this.lastRenderMs > this.renderBudget)
      this.fire('budget', { ms: this.lastRenderMs });
  }

  private detachedPanels(): [string, HTMLElement][] {
    return this.detached.flatMap((value) => {
      const panel = this.panel(value);
      return panel ? [[value, panel] as [string, HTMLElement]] : [];
    });
  }

  private reflect(changed: Map<string, unknown>): void {
    if (this.theme === 'light' || this.theme === 'dark')
      this.setAttribute('data-war-theme', this.theme);
    else this.removeAttribute('data-war-theme');
    this.setAttribute('data-axis', this.vertical ? 'vertical' : 'horizontal');
    this.setAttribute('data-layout', this.layout);
    const token = (name: string, value: string) => {
      if (value) this.style.setProperty(name, value);
      else if (this.style.getPropertyValue(name))
        this.style.removeProperty(name);
    };
    token('--war-tabs-min-width', this.minTabWidth);
    // A collapsed list shrinks to its icons, whatever width it had expanded.
    token('--war-tabs-list-width', this.collapsed ? '' : this.listWidth);
    token(
      '--war-tabs-writing-mode',
      this.writingMode === 'horizontal-tb' ? '' : this.writingMode,
    );
    token(
      '--war-tabs-font-scale',
      this.fontScale === 1 ? '' : String(this.fontScale),
    );
    token(
      '--war-tabs-duration',
      this.duration === 200 ? '' : `${this.duration}ms`,
    );
    if (changed.has('brand') && this.brand) {
      try {
        for (const [name, value] of Object.entries(
          createTheme(this.brand).tokens,
        ))
          this.style.setProperty(name, value);
      } catch (error) {
        this.report('brand', error);
      }
    }
    if (changed.has('groups') || changed.has('palette')) this.requestUpdate();
    const bar = this.renderRoot.querySelector<HTMLElement>('.bar');
    if (bar && this.sticky) bar.style.setProperty('top', `${this.offsetTop}px`);
  }

  private show(value: string): void {
    const first = !this.seen.has(value);
    const previous = this.lastValue;
    this.seen.add(value);
    clearTimeout(this.unloadTimers.get(value));
    for (const panel of this.panels()) {
      const key = panel.slot;
      if (this.lazy && !this.seen.has(key)) continue;
      if (!this.keepAlive && key !== value) continue;
      this.materialise(key);
    }
    if (previous !== value) {
      this.lastValue = value;
      this.switched(previous, value);
    }
    if (first) {
      this.fire('panel-render', { value });
      this.reveal();
      if (this.preload === 'idle') this.preloadNext(value);
    }
  }

  private preloadNext(value: string): void {
    const tabs = this.enabled();
    const next = tabs[tabs.findIndex((tab) => tab.value === value) + 1];
    if (!next) return;
    const view = this.ownerDocument.defaultView;
    const run = () => this.prepare(next.value);
    if (view?.requestIdleCallback) view.requestIdleCallback(run);
    else setTimeout(run, 0);
  }

  private switched(previous: string, value: string): void {
    const node = this.panelNode(value);
    if (node && this.keepScroll) node.scrollTop = this.scrolls.get(value) ?? 0;
    if (!previous) return;
    const tabs = this.tabs();
    const at = (key: string) => tabs.findIndex((tab) => tab.value === key);
    this.style.setProperty(
      '--war-tabs-slide-from',
      at(value) > at(previous) ? '2rem' : '-2rem',
    );
    this.reveal();
    this.retire(previous);
    const label = (key: string) => this.find(key)?.label ?? key;
    this.lastSummary = this.text('tabsChanged', {
      from: label(previous),
      to: label(value),
    });
    this.say(
      this.announceLevel === 'verbose'
        ? this.text('tabsSelected', {
            label: label(value),
            position: at(value) + 1,
            total: tabs.length,
          })
        : label(value),
    );
  }

  private panelNode(value: string): HTMLElement | undefined {
    return Array.from(
      this.renderRoot?.querySelectorAll<HTMLElement>('[data-panel]') ?? [],
    ).find((node) => node.dataset.panel === value);
  }

  private renderContent(tab: Tab, selected: boolean) {
    if (this.tabTemplate) {
      try {
        return this.tabTemplate(tab, { selected });
      } catch (error) {
        this.report('tabTemplate', error);
      }
    }
    const iconOnly = tab.iconOnly || (this.collapsed && this.vertical);
    const errors = this.errorCount(tab.value);
    const modified = tab.modified || this.dirty.includes(tab.value);
    const locked =
      !!tab.permission && !this.permissions.includes(tab.permission);
    const marker = (symbol: string, text: string) =>
      html`<span class="marker" aria-hidden="true">${symbol}</span
        ><span class="sr">${text}</span>`;
    const count = typeof tab.badge === 'number' ? tab.badge : undefined;
    return html`${
        tab.avatar
          ? html`<img class="avatar" src=${tab.avatar} alt="" />`
          : nothing
      }${
        tab.icon
          ? html`<span class="icon" aria-hidden="true">${tab.icon}</span>`
          : nothing
      }<span class=${iconOnly ? 'sr' : 'text'}
        ><bdi>${this.shortLabel(tab.label)}</bdi></span
      >${this.meta(tab).map((part) => html`<small><bdi>${part}</bdi></small>`)}${
        tab.badge !== undefined
          ? html`<span class="badge" aria-hidden="true"
                >${
                  count === undefined
                    ? tab.badge
                    : formatCount(count, this.badgeMax, this.resolvedLocale())
                }</span
              ><span class="sr"
                >${
                  count === undefined
                    ? tab.badge
                    : this.text('tabsUnread', { count })
                }</span
              >`
          : nothing
      }${tab.dot ? marker('●', this.text('tabsUnread', { count: 1 })) : nothing}${
        modified ? marker('*', this.text('tabsModified')) : nothing
      }${
        errors
          ? marker('⚠', this.text('tabsErrors', { count: errors }))
          : nothing
      }${tab.error ? marker('⚠', tab.error) : nothing}${
        tab.loading ? marker('…', this.text('tabsLoading')) : nothing
      }${locked ? marker('🔒', this.text('tabsLocked')) : nothing}${
        tab.pinned ? marker('📌', this.text('tabsPinned')) : nothing
      }${
        this.mode === 'steps' && tab.completed
          ? marker('✓', this.text('tabsCompleted'))
          : nothing
      }`;
  }

  private renderTab(tab: Tab, index: number, total: number, current: string) {
    const selected = tab.value === current;
    const stop = this.focused || current;
    const disabled = !!tab.disabled || !this.reachable(tab.value);
    const hardDisabled = disabled && !this.focusDisabled && !tab.reason;
    const group = this.groups.find((entry) => entry.id === tab.group);
    const tip = tab.tooltip ?? tab.reason ?? (tab.iconOnly ? tab.label : '');
    const description = tab.description ?? tab.reason;
    const state = [
      selected ? 'selected' : '',
      disabled ? 'disabled' : '',
      tab.loading ? 'loading' : '',
      tab.error ? 'error' : '',
      tab.modified ? 'modified' : '',
    ]
      .filter(Boolean)
      .join(' ');
    const classes = `tab icon-${this.iconPosition}`;
    const part = selected ? 'tab selected' : 'tab';
    const over = () => {
      this.tip = tip ? tab.value : '';
      if (this.preload === 'hover') this.prepare(tab.value);
    };
    const content =
      this.editing === tab.value
        ? html`<input
            class="rename"
            aria-label=${this.text('tabsRename')}
            .value=${tab.label}
            @keydown=${(event: KeyboardEvent) => {
              event.stopPropagation();
              const input = event.target as HTMLInputElement;
              if (event.key === 'Enter') this.finishRename(input.value);
              else if (event.key === 'Escape') this.finishRename();
            }}
            @blur=${(event: Event) =>
              this.finishRename((event.target as HTMLInputElement).value)}
          />`
        : this.renderContent(tab, selected);
    const node =
      tab.href && !disabled
        ? html`<a
            class=${classes}
            part=${part}
            role="tab"
            id="tab-${index}"
            href=${tab.href}
            data-value=${tab.value}
            data-state=${state}
            aria-selected=${selected}
            aria-current=${selected ? 'page' : nothing}
            aria-controls="panel-${index}"
            tabindex=${tab.value === stop ? '0' : '-1'}
            @click=${(event: MouseEvent) => this.onClick(event, tab)}
            >${content}</a
          >`
        : html`<button
            type="button"
            class=${classes}
            part=${part}
            role="tab"
            id="tab-${index}"
            data-value=${tab.value}
            data-state=${state}
            data-testid=${this.testIds ? `war-tab-${tab.value}` : nothing}
            aria-selected=${selected ? 'true' : 'false'}
            aria-controls="panel-${index}"
            aria-posinset=${index + 1}
            aria-setsize=${total}
            aria-disabled=${disabled ? 'true' : nothing}
            aria-label=${tab.iconOnly ? this.pseudo(tab.label) : nothing}
            aria-describedby=${description ? `description-${index}` : nothing}
            aria-description=${group ? group.label : nothing}
            aria-keyshortcuts=${
              this.shortcuts && index < 9 ? `Alt+${index + 1}` : nothing
            }
            title=${this.longPress ? this.text('tabsHint') : nothing}
            tabindex=${tab.value === stop ? '0' : '-1'}
            ?disabled=${hardDisabled}
            @click=${(event: MouseEvent) => this.onClick(event, tab)}
            @dblclick=${() => {
              if (this.renamable) this.editing = tab.value;
            }}
            @focus=${over}
            @pointerenter=${over}
            @pointerleave=${() => (this.tip = '')}
            @pointerdown=${(event: PointerEvent) =>
              this.press(tab.value, event)}
            @pointerup=${this.release}
            @pointercancel=${this.release}
          >
            ${content}
          </button>`;
    const position = this.groups.findIndex((entry) => entry.id === tab.group);
    return html`<div
      class="item anchor ${group ? 'grouped' : ''} ${
        this.animateChanges && this.added.has(tab.value) ? 'new' : ''
      }"
      role="presentation"
      data-item=${tab.value}
      data-color=${group ? (group.color ?? position + 1) : nothing}
      draggable=${
        this.reorderable || this.workspace || this.detachable ? 'true' : 'false'
      }
      @dragstart=${() => (this.dragged = tab.value)}
      @dragend=${(event: DragEvent) => {
        // Dropped outside every tab: the user dragged it out.
        if (this.detachable && event.dataTransfer?.dropEffect === 'none')
          this.detach(tab.value);
      }}
      @dragover=${(event: Event) => event.preventDefault()}
      @drop=${(event: Event) => {
        event.preventDefault();
        if (this.dragged)
          this.move(this.dragged, this.indexIn(this.raw(), tab.value));
        this.dragged = '';
      }}
      @contextmenu=${(event: Event) => {
        if (!this.contextMenu) return;
        event.preventDefault();
        this.openMenu(tab.value);
      }}
    >
      ${node}${
        (this.closable || this.workspace || tab.closable) &&
        tab.closable !== false &&
        !tab.pinned
          ? html`<button
              type="button"
              class="tool close"
              tabindex="-1"
              aria-label=${this.text('tabsClose', { label: tab.label })}
              @click=${() => void this.close(tab.value)}
            >
              ×
            </button>`
          : nothing
      }${
        description
          ? html`<span class="sr" id="description-${index}"
              >${description}</span
            >`
          : nothing
      }${
        this.tip === tab.value
          ? html`<span class="popup tip" role="tooltip" part="tooltip"
              ><slot name="tooltip">${tip}</slot></span
            >`
          : nothing
      }
    </div>`;
  }

  private finishRename(label?: string): void {
    const value = this.editing;
    if (!value) return;
    this.editing = '';
    if (label !== undefined) this.rename(value, label);
    void this.updateComplete.then(() => this.focusTab(value));
  }

  private actions(value: string): [string, () => void][] {
    const tab = this.find(value);
    if (!tab) return [];
    const at = this.indexIn(this.raw(), value);
    const others = (list: Tab[]) => {
      for (const other of list) void this.close(other.value);
    };
    return [
      [this.text('tabsDuplicate'), () => this.duplicate(value)],
      [this.text('tabsMoveLeft'), () => this.move(value, at - 1)],
      [this.text('tabsMoveRight'), () => this.move(value, at + 1)],
      [
        this.text(tab.pinned ? 'tabsUnpin' : 'tabsPin'),
        () => this.pin(value, !tab.pinned),
      ],
      ...(this.renamable
        ? [
            [this.text('tabsRename'), () => (this.editing = value)] as [
              string,
              () => void,
            ],
          ]
        : []),
      ...(this.detachable
        ? [
            [this.text('tabsDetach'), () => this.detach(value)] as [
              string,
              () => void,
            ],
          ]
        : []),
      [this.text('tabsCloseTab'), () => void this.close(value)],
      [
        this.text('tabsCloseOthers'),
        () => others(this.tabs().filter((other) => other.value !== value)),
      ],
      [
        this.text('tabsCloseAfter'),
        () => {
          const tabs = this.tabs();
          others(tabs.slice(tabs.findIndex((o) => o.value === value) + 1));
        },
      ],
    ];
  }

  /** Puts the actions menu under its tab, inside the host's inline edges. */
  private placeMenu(): void {
    if (this.menu?.type !== 'actions') return;
    const popup = this.renderRoot.querySelector<HTMLElement>('.menu');
    const tab = this.button(this.menu.value);
    if (!popup || !tab) return;
    popup.style.left = popup.style.top = '0px';
    const origin = popup.getBoundingClientRect();
    const anchor = tab.getBoundingClientRect();
    const host = this.getBoundingClientRect();
    const left = Math.max(
      host.left,
      Math.min(anchor.left, host.right - origin.width),
    );
    popup.style.left = `${left - origin.left}px`;
    popup.style.top = `${anchor.bottom - origin.top}px`;
  }

  private renderMenu(hidden: Tab[]) {
    if (!this.menu) return nothing;
    const { type, value } = this.menu;
    const entries: [string, () => void][] =
      type === 'more'
        ? hidden.map((tab) => [
            tab.label,
            () => this.choose(tab.value, 'pointer'),
          ])
        : this.actions(value);
    return html`<div
      class="popup menu"
      part="menu"
      role="menu"
      @keydown=${(event: KeyboardEvent) => {
        const items = [
          ...this.renderRoot.querySelectorAll<HTMLElement>('.menu button'),
        ];
        const index = items.indexOf(event.target as HTMLElement);
        if (event.key === 'Escape') {
          this.menu = null;
          this.focusTab(value || this.current());
        } else if (event.key === 'ArrowDown')
          items[(index + 1) % items.length]?.focus();
        else if (event.key === 'ArrowUp') items.at(index - 1)?.focus();
        else return;
        event.preventDefault();
      }}
    >
      ${entries.map(
        ([text, run]) =>
          html`<button
            type="button"
            role="menuitem"
            @click=${() => {
              this.menu = null;
              run();
            }}
          >
            ${text}
          </button>`,
      )}
    </div>`;
  }

  private visible(current: string): { tabs: Tab[]; hidden: Tab[] } {
    const collapsed = new Set(
      this.groups.filter((group) => group.collapsed).map((group) => group.id),
    );
    const all = this.tabs().filter(
      (tab) =>
        !tab.hidden &&
        (!tab.group || !collapsed.has(tab.group) || tab.value === current),
    );
    const limit =
      this.overflow === 'menu' ? this.maxVisible || 5 : this.maxRendered;
    if (!limit || all.length <= limit) return { tabs: all, hidden: [] };
    const at = all.findIndex((tab) => tab.value === current);
    let tabs: Tab[];
    if (this.overflow === 'menu') {
      // The current tab is promoted into the last visible place.
      tabs =
        at < limit
          ? all.slice(0, limit)
          : [...all.slice(0, limit - 1), all[at]!];
    } else {
      const start = Math.max(
        0,
        Math.min(at - Math.floor(limit / 2), all.length - limit),
      );
      tabs = all.slice(start, start + limit);
    }
    return { tabs, hidden: all.filter((tab) => !tabs.includes(tab)) };
  }

  private renderPanel(tab: Tab, index: number, current: string) {
    const selected = tab.value === current;
    const render =
      selected ||
      (this.seen.has(tab.value) ? true : !this.lazy && this.keepAlive);
    const panel = this.panel(tab.value);
    const empty =
      !tab.content &&
      (!panel || (!panel.children.length && !panel.textContent?.trim()));
    let body: unknown;
    if (this.detached.includes(tab.value))
      body = html`<p>${this.text('tabsDetached')}</p>
        <button type="button" @click=${() => this.attach(tab.value)}>
          ${this.text('tabsAttach')}
        </button>`;
    else if (tab.loading)
      body = html`<p role="status">${this.text('tabsLoading')}</p>`;
    else if (tab.error)
      body = html`<div role="alert">
        <p>${tab.error || this.text('tabsLoadError')}</p>
        <button type="button" @click=${() => this.retry(tab.value)}>
          ${this.text('tabsRetry')}
        </button>
      </div>`;
    else if (empty && selected)
      body = this.emptyTemplate
        ? this.emptyTemplate(tab)
        : html`<slot name="empty"
            ><p>${this.text('tabsEmpty')}</p>
            <button
              type="button"
              @click=${() => this.fire('empty-action', { value: tab.value })}
            >
              ${this.text('tabsEmptyAction')}
            </button></slot
          >`;
    else if (render)
      body = html`<slot name=${tab.value}>${tab.content ?? ''}</slot>`;
    else body = nothing;
    return html`<div
        class="header"
        ?hidden=${!selected || !this.querySelector(`:scope > [slot="header-${CSS.escape(tab.value)}"]`)}
      >
        <slot name="header-${tab.value}"></slot>
      </div>
      <div
        role="tabpanel"
        part="panel"
        id="panel-${index}"
        data-panel=${tab.value}
        class=${this.panelHeight ? 'scroll' : ''}
        aria-labelledby="tab-${index}"
        tabindex="0"
        ?hidden=${!selected}
      >
        ${body}
      </div>`;
  }

  private renderAccordion(tabs: Tab[], current: string) {
    return tabs.map(
      (tab, index) =>
        html`<h3>
            <button
              type="button"
              class="section-title tab"
              id="tab-${index}"
              data-value=${tab.value}
              aria-expanded=${tab.value === current}
              aria-controls="panel-${index}"
              ?disabled=${tab.disabled}
              @click=${(event: MouseEvent) => this.onClick(event, tab)}
            >
              ${this.renderContent(tab, tab.value === current)}
            </button>
          </h3>
          ${this.renderPanel(tab, index, current)}`,
    );
  }

  private tool(label: string, symbol: string, run: () => void) {
    return html`<button
      type="button"
      class="tool"
      aria-label=${label}
      @click=${run}
    >
      ${symbol}
    </button>`;
  }

  override render() {
    const current = this.current();
    const { tabs, hidden } = this.visible(current);
    if (this.loading)
      return html`<p role="status">${this.text('tabsLoading')}</p>`;
    if (!tabs.length)
      return html`<p role="status">${this.text('tabsNoTabs')}</p>
        ${
          this.addable
            ? this.tool(this.text('tabsAdd'), '+', () => this.addTab())
            : nothing
        }`;
    const total = tabs.length + hidden.length;
    const position = this.tabs().findIndex((tab) => tab.value === current) + 1;
    const colors = this.groups.length
      ? Object.values(paletteTokens(this.palette, 8))
      : [];
    const list =
      this.layout === 'select'
        ? html`<select
            aria-label=${this.label || this.text('tabsMore')}
            @change=${(event: Event) =>
              this.choose((event.target as HTMLSelectElement).value, 'pointer')}
          >
            ${tabs.map(
              (tab) =>
                html`<option
                  value=${tab.value}
                  ?selected=${tab.value === current}
                  ?disabled=${tab.disabled}
                >
                  ${tab.label}
                </option>`,
            )}
          </select>`
        : html`<div
            class="list"
            part="tablist"
            role="tablist"
            aria-label=${this.label || nothing}
            aria-describedby=${this.description ? 'description' : nothing}
            aria-orientation=${this.vertical ? 'vertical' : 'horizontal'}
            @keydown=${this.onKeyDown}
            @focusout=${this.onFocusOut}
            @wheel=${(event: WheelEvent) => {
              const node = event.currentTarget as HTMLElement;
              if (this.vertical || node.scrollWidth <= node.clientWidth) return;
              event.preventDefault();
              node.scrollLeft += event.deltaY || event.deltaX;
            }}
          >
            ${tabs.map((tab, index) => {
              const group = this.groups.find((g) => g.id === tab.group);
              const starts = group && tabs[index - 1]?.group !== group.id;
              return html`${
                starts
                  ? html`<button
                      type="button"
                      class="group"
                      data-group=${group.id}
                      aria-expanded=${!group.collapsed}
                      @click=${() => {
                        this.groups = this.groups.map((g) =>
                          g.id === group.id
                            ? { ...g, collapsed: !g.collapsed }
                            : g,
                        );
                      }}
                    >
                      ${group.label}
                    </button>`
                  : nothing
              }${this.renderTab(tab, index, total, current)}`;
            })}
            ${
              this.indicator === 'slide'
                ? html`<span class="indicator" part="indicator"></span>`
                : nothing
            }
          </div>`;
    const bar = html`<div class="bar" part="bar">
      ${
        this.scrollButtons
          ? this.tool(this.text('tabsScrollBack'), '‹', () =>
              this.scrollList(-1),
            )
          : nothing
      }${list}${
        this.scrollButtons
          ? this.tool(this.text('tabsScrollForward'), '›', () =>
              this.scrollList(1),
            )
          : nothing
      }
      ${
        hidden.length && this.overflow === 'menu'
          ? html`<span class="anchor"
              ><button
                type="button"
                class="tool more"
                aria-haspopup="menu"
                aria-expanded=${this.menu?.type === 'more'}
                @click=${() =>
                  (this.menu = this.menu ? null : { type: 'more', value: '' })}
              >
                ${this.text('tabsMore')}</button
              >${
                this.menu?.type === 'more' ? this.renderMenu(hidden) : nothing
              }</span
            >`
          : hidden.length
            ? html`<small
                >${this.text('tabsHidden', { count: hidden.length })}</small
              >`
            : nothing
      }
      ${
        this.contextMenu
          ? this.tool(this.text('tabsActions'), '⋮', () =>
              this.openMenu(current),
            )
          : nothing
      }
      ${
        this.addable || this.workspace
          ? this.tool(this.text('tabsAdd'), '+', () => this.addTab())
          : nothing
      }
      <slot name="extra"></slot>
    </div>`;
    const stepper =
      this.controls || this.mode === 'steps'
        ? html`<div class="controls">
            <button type="button" @click=${() => this.previous()}>
              ${this.text('tabsPrevious')}
            </button>
            <span role="status"
              >${this.text('tabsStep', { position, total })}</span
            >
            <button type="button" @click=${() => this.next()}>
              ${this.text('tabsNext')}
            </button>
          </div>`
        : nothing;
    if (!onServer())
      queueMicrotask(() => {
        this.paint(colors);
        this.placeMenu();
      });
    return html`${
      this.layout === 'accordion'
        ? html`<div class="panels">${this.renderAccordion(tabs, current)}</div>`
        : html`${bar}
            <div class="panels">
              ${tabs.map((tab, index) => this.renderPanel(tab, index, current))}
              ${stepper}
            </div>`
    }
    ${this.menu?.type === 'actions' ? this.renderMenu(hidden) : nothing}
    ${
      this.description
        ? html`<span class="sr" id="description">${this.description}</span>`
        : nothing
    }
    ${
      this.notice
        ? html`<p class="notice" role="alert">${this.notice}</p>`
        : nothing
    }
    ${
      this.textAlternative === 'off'
        ? nothing
        : html`<p
            class=${this.textAlternative === 'hidden' ? 'sr' : 'alternative'}
          >
            ${this.describe()}
          </p>`
    }
    ${
      this.debug
        ? html`<pre class="debug">${JSON.stringify(this.getState())}</pre>`
        : nothing
    }`;
  }

  /** Group colours and panel size are set through the CSSOM (CSP safe). */
  private paint(colors: string[]): void {
    for (const node of this.renderRoot.querySelectorAll<HTMLElement>(
      '[data-color]',
    )) {
      const color = colors[(Number(node.dataset.color) - 1) % colors.length];
      if (color) node.style.setProperty('--war-tabs-group-color', color);
    }
    for (const node of this.renderRoot.querySelectorAll<HTMLElement>(
      '[data-item]',
    )) {
      const width = this.find(node.dataset.item!)?.width;
      if (width) node.style.setProperty('width', width);
    }
    for (const node of this.renderRoot.querySelectorAll<HTMLElement>(
      '[data-panel]',
    ))
      if (this.panelHeight) node.style.setProperty('height', this.panelHeight);
      else node.style.removeProperty('height');
  }
}

defineWarElement('tabs', WarTabs);

declare global {
  interface HTMLElementTagNameMap {
    'war-tabs': WarTabs;
  }
}
