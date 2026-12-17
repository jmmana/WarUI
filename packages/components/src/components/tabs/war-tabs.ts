import type { Message } from '@warlockcode/warui-core';
import { watchLocale } from '../../base/locale-watch.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { tabsStyles } from './tabs-styles.js';
import type { WarTabsAdapter, WarTabsBrand, WarTabsCause, WarTabsChangeDetail, WarTabsGroup, WarTabsItem, WarTabsState } from './types.js';
import { en as tabsEnglish } from '@warlockcode/warui-core/i18n/messages/tabs';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import type { Tab, Edit, Field } from './tabs-types.js';
import { fields, watchSize } from './tabs-constants.js';

import { getTabsHost } from './tabs-host.js';
import { TABS_PROPERTIES } from './tabs-properties.js';
import { panels, panel, source, tabs, current, find, enabled, raw, indexIn, detachedPanels, panelNode } from './tabs-model.js';
import { select, choose, detail, commit, apply, reset, back, history, step, next, previous, reachable, complete, focusTab, switched } from './tabs-selection.js';
import { store, readJson, writeJson, readStored, writeStored, forget, saveLayout, restoreLayout, readAddress, writeAddress, openTarget } from './tabs-persistence.js';
import { change, updateTab, record, undo, redo, workspace, addTab, removeTab, close, recentlyClosed, restore, move, rename, pin, duplicate, detach, attach, finishRename } from './tabs-editing.js';
import { fieldsOf, errorCount, focusFirstError, values, submit, dirtyTabs, settle, saveAll, discardAll, saveScroll, restoreFields } from './tabs-forms.js';
import { resolvedLocale, pseudo, text, setMessages, shortLabel, meta, describe, describeChanges, say } from './tabs-locale.js';
import { button, buttons, vertical, keys, onShortcut, onKeyDown, onFocusOut, onClick, openMenu, press } from './tabs-keyboard.js';
import { materialise, unload, retire, prepare, onPanelState, applyShared, show, preloadNext } from './tabs-panels.js';
import { resize, reveal, scrollList, checkStuck, actions, placeMenu, renderMenu, visible } from './tabs-overflow.js';
import { lastRenderMs, firstUpdated, report, retry, fire, pause, resume, shouldUpdate, destroy, getState, getStats, getEventLog, diagnostics, fromModel, printView, print, willUpdate, updated, reflect, paint } from './tabs-lifecycle.js';
import { renderContent, renderTab } from './tabs-render-tab.js';
import { renderPanel, renderAccordion, tool } from './tabs-render-panel.js';
import { render } from './tabs-render.js';

export { tabsProgressiveCss } from './tabs-constants.js';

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
  /** Loaded when its properties are set; `full` loads all. */
  static override features = defineFeatures({
    menu: {
      props: { menu: null },
      load: () => import('./features/menu.js'),
    },
  });

  static override styles = [WarElement.styles, tabsStyles];

  static override properties = TABS_PROPERTIES;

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
  get lastRenderMs(): number { return lastRenderMs(getTabsHost(this)); }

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

  protected override firstUpdated(): void { firstUpdated(getTabsHost(this)); }

  private panels(): HTMLElement[] { return panels(getTabsHost(this)); }

  private panel(value: string): HTMLElement | undefined { return panel(getTabsHost(this), value); }

  private source(): WarTabsItem[] { return source(getTabsHost(this)); }

  /** Every tab with a text key, before windowing. */
  private tabs(): Tab[] { return tabs(getTabsHost(this)); }

  private current(): string { return current(getTabsHost(this)); }

  private find(value: string): Tab | undefined { return find(getTabsHost(this), value); }

  private enabled(): Tab[] { return enabled(getTabsHost(this)); }

  private report(source: string, error: unknown): void { report(getTabsHost(this), source, error); }

  /** Clears reported errors and renders again. */
  retry(value?: string): void { retry(getTabsHost(this), value); }

  private fire(name: string, detail: unknown, options: { cancelable?: boolean } = {},): boolean { return fire(getTabsHost(this), name, detail, options); }

  private resolvedLocale(): string { return resolvedLocale(getTabsHost(this)); }

  private pseudo(text: string): string { return pseudo(getTabsHost(this), text); }

  private text(key: string, values: Record<string, string | number> = {},): string { return text(getTabsHost(this), key, values); }

  /** Replaces built-in texts. */
  setMessages(messages: Record<string, Message>): void { setMessages(getTabsHost(this), messages); }

  private shortLabel(label: string): string { return shortLabel(getTabsHost(this), label); }

  private meta(tab: Tab): string[] { return meta(getTabsHost(this), tab); }

  /** Selects a tab from code. Invalid values are ignored. */
  select(value: string): void { select(getTabsHost(this), value); }

  private choose(value: string, cause: WarTabsCause): void { choose(getTabsHost(this), value, cause); }

  private detail(value: string, previousValue: string, cause: WarTabsCause,): WarTabsChangeDetail { return detail(getTabsHost(this), value, previousValue, cause); }

  private commit(detail: WarTabsChangeDetail): void { commit(getTabsHost(this), detail); }

  private apply(value: string, cause: WarTabsCause): void { apply(getTabsHost(this), value, cause); }

  /** Returns to the default tab. */
  reset(): void { reset(getTabsHost(this)); }

  /** Returns to the tab shown before. */
  back(): void { back(getTabsHost(this)); }

  /** Recently shown tabs, oldest first. */
  get history(): readonly string[] { return history(getTabsHost(this)); }

  private step(offset: number): void { step(getTabsHost(this), offset); }

  /** Selects the following tab. */
  next(): void { next(getTabsHost(this)); }

  /** Selects the preceding tab. */
  previous(): void { previous(getTabsHost(this)); }

  private reachable(value: string): boolean { return reachable(getTabsHost(this), value); }

  /** Marks a step as done. */
  complete(value: string, completed = true): void { complete(getTabsHost(this), value, completed); }

  /** Moves focus to a tab. */
  focusTab(value: string): void { focusTab(getTabsHost(this), value); }

  private store(): Storage | undefined { return store(getTabsHost(this)); }

  private readJson<T>(key: string): T | undefined { return readJson<T>(getTabsHost(this), key); }

  private writeJson(key: string, value: unknown): void { writeJson(getTabsHost(this), key, value); }

  private readStored(): string | undefined { return readStored(getTabsHost(this)); }

  private writeStored(value: string): void { writeStored(getTabsHost(this), value); }

  /** Removes the stored tab, layout and form values. */
  forget(): void { forget(getTabsHost(this)); }

  private saveLayout(): void { saveLayout(getTabsHost(this)); }

  private restoreLayout(): void { restoreLayout(getTabsHost(this)); }

  private readAddress(): void { readAddress(getTabsHost(this)); }

  private writeAddress(value: string): void { writeAddress(getTabsHost(this), value); }

  /** Opens the tab holding the element with this id and focuses it. */
  openTarget(id: string): boolean { return openTarget(getTabsHost(this), id); }

  private raw(): WarTabsItem[] { return raw(getTabsHost(this)); }

  private indexIn(items: WarTabsItem[], value: string): number { return indexIn(getTabsHost(this), items, value); }

  private change(value: string, patch: Partial<WarTabsItem>): void { change(getTabsHost(this), value, patch); }

  /** Updates one tab in place. */
  updateTab(value: string, patch: Partial<WarTabsItem>): void { updateTab(getTabsHost(this), value, patch); }

  /** Holds rendering until `resume()`. */
  pause(): void { pause(getTabsHost(this)); }

  /** Renders the changes held by `pause()`. */
  resume(): void { resume(getTabsHost(this)); }

  protected override shouldUpdate(): boolean { return shouldUpdate(getTabsHost(this)); }

  private record(edit: Edit): void { record(getTabsHost(this), edit); }

  /** Reverts the last close, move or rename. */
  undo(): void { undo(getTabsHost(this)); }

  /** Applies the last reverted edit again. */
  redo(): void { redo(getTabsHost(this)); }

  private get workspace(): boolean { return workspace(getTabsHost(this)); }

  /** Adds a tab and selects it. */
  addTab(item?: WarTabsItem): boolean { return addTab(getTabsHost(this), item); }

  /** Removes a tab without asking. */
  removeTab(value: string): void { removeTab(getTabsHost(this), value); }

  /** Closes a tab as the user would: cancelable, confirmed and restorable. */
  async close(value: string): Promise<boolean> { return close(getTabsHost(this), value); }

  /** Closed tabs, most recent first. */
  get recentlyClosed(): readonly string[] { return recentlyClosed(getTabsHost(this)); }

  /** Reopens the last closed tab, or the one with this value. */
  restore(value?: string): void { restore(getTabsHost(this), value); }

  /** Moves a tab to a new position. */
  move(value: string, to: number): boolean { return move(getTabsHost(this), value, to); }

  /** Changes a label. */
  rename(value: string, label: string): boolean { return rename(getTabsHost(this), value, label); }

  /** Pins or unpins a tab. */
  pin(value: string, pinned = true): void { pin(getTabsHost(this), value, pinned); }

  /** Copies a tab next to itself. */
  duplicate(value: string): void { duplicate(getTabsHost(this), value); }

  /** Hands a panel to the host, for example to open it in a window. */
  detach(value: string): void { detach(getTabsHost(this), value); }

  /** Returns a detached panel. Its nodes and state were kept. */
  attach(value: string): void { attach(getTabsHost(this), value); }

  private readonly detachedNodes = new Map<string, HTMLElement>();

  /** Releases timers, observers and stored references. */
  destroy(): void { destroy(getTabsHost(this)); }

  private fieldsOf(value: string): Field[] { return fieldsOf(getTabsHost(this), value); }

  /** Invalid fields, or the count set by the host, of one tab. */
  errorCount(value: string): number { return errorCount(getTabsHost(this), value); }

  /** Opens the first tab with an error and focuses the field. */
  focusFirstError(): boolean { return focusFirstError(getTabsHost(this)); }

  /** Values of named fields in every panel, hidden ones included. */
  get values(): Record<string, string> { return values(getTabsHost(this)); }

  /** Collects every panel for one submit and lists the tabs with problems. */
  submit(): { values: Record<string, string>; problems: { value: string; count: number }[]; } { return submit(getTabsHost(this)); }

  private dirtyTabs(): string[] { return dirtyTabs(getTabsHost(this)); }

  private settle(name: 'save-all' | 'discard-all'): void { settle(getTabsHost(this), name); }

  /** Asks the host to save every unsaved tab. */
  saveAll(): void { saveAll(getTabsHost(this)); }

  /** Asks the host to discard every unsaved tab. */
  discardAll(): void { discardAll(getTabsHost(this)); }

  private saveScroll(value: string): void { saveScroll(getTabsHost(this), value); }

  private restoreFields(value: string): void { restoreFields(getTabsHost(this), value); }

  /** The tabs and the selection as a sentence and a list. */
  describe(): string { return describe(getTabsHost(this)); }

  /** What changed since the last selection, in words. */
  describeChanges(): string { return describeChanges(getTabsHost(this)); }

  /** Plain snapshot for tests and debugging. */
  getState(): WarTabsState { return getState(getTabsHost(this)); }

  /** Selections per tab, kept only in memory. */
  getStats(): Record<string, number> { return getStats(getTabsHost(this)); }

  /** The last 50 events. */
  getEventLog(): readonly { name: string; detail: unknown }[] { return getEventLog(getTabsHost(this)); }

  /** Local timings and warnings. Nothing is sent anywhere. */
  diagnostics(): { renderMs: number; tabs: number; warnings: string[] } { return diagnostics(getTabsHost(this)); }

  /** The converted data, when `adapter` can write it back. */
  fromModel(): unknown { return fromModel(getTabsHost(this)); }

  /** Builds a static view of all panels, or the current one. */
  async printView(scope: 'all' | 'active' = 'all'): Promise<HTMLElement> { return printView(getTabsHost(this), scope); }

  /** Prints through a temporary view in the page. */
  async print(scope: 'all' | 'active' = 'all'): Promise<void> { return print(getTabsHost(this), scope); }

  private say(message: string): void { say(getTabsHost(this), message); }

  private materialise(value: string): void { materialise(getTabsHost(this), value); }

  private unload(value: string): void { unload(getTabsHost(this), value); }

  private retire(value: string): void { retire(getTabsHost(this), value); }

  private prepare(value: string): void { prepare(getTabsHost(this), value); }

  private onPanelState(event: Event): void { onPanelState(getTabsHost(this), event); }

  private applyShared(): void { applyShared(getTabsHost(this)); }

  private resize(width: number): void { resize(getTabsHost(this), width); }

  private reveal(): void { reveal(getTabsHost(this)); }

  /** Scrolls the list by most of its width; negative goes back. */
  scrollList(direction: 1 | -1): void { scrollList(getTabsHost(this), direction); }

  private checkStuck(): void { checkStuck(getTabsHost(this)); }

  private button(value: string): HTMLElement | undefined { return button(getTabsHost(this), value); }

  private buttons(): HTMLElement[] { return buttons(getTabsHost(this)); }

  private get vertical(): boolean { return vertical(getTabsHost(this)); }

  /** Every key the component answers to, for help screens. */
  get keys(): { key: string; action: string }[] { return keys(getTabsHost(this)); }

  private onShortcut(event: KeyboardEvent): void { onShortcut(getTabsHost(this), event); }

  private readonly onKeyDown = (event: KeyboardEvent): void => onKeyDown(getTabsHost(this), event);

  private readonly onFocusOut = (event: FocusEvent): void => onFocusOut(getTabsHost(this), event);

  private onClick(event: MouseEvent, tab: Tab): void { onClick(getTabsHost(this), event, tab); }

  private openMenu(value: string): void { openMenu(getTabsHost(this), value); }

  private press(value: string, event: PointerEvent): void { press(getTabsHost(this), value, event); }

  private readonly release = (): void => clearTimeout(this.pressTimer);

  protected override willUpdate(): void { willUpdate(getTabsHost(this)); }

  protected override updated(changed: Map<string, unknown>): void { updated(getTabsHost(this), changed); }

  private detachedPanels(): [string, HTMLElement][] { return detachedPanels(getTabsHost(this)); }

  private reflect(changed: Map<string, unknown>): void { reflect(getTabsHost(this), changed); }

  private show(value: string): void { show(getTabsHost(this), value); }

  private preloadNext(value: string): void { preloadNext(getTabsHost(this), value); }

  private switched(previous: string, value: string): void { switched(getTabsHost(this), previous, value); }

  private panelNode(value: string): HTMLElement | undefined { return panelNode(getTabsHost(this), value); }

  private renderContent(tab: Tab, selected: boolean) { return renderContent(getTabsHost(this), tab, selected); }

  private renderTab(tab: Tab, index: number, total: number, current: string) { return renderTab(getTabsHost(this), tab, index, total, current); }

  private finishRename(label?: string): void { finishRename(getTabsHost(this), label); }

  private actions(value: string): [string, () => void][] { return actions(getTabsHost(this), value); }

  /** Puts the actions menu under its tab, inside the host's inline edges. */
  private placeMenu(): void { placeMenu(getTabsHost(this)); }

  private renderMenu(hidden: Tab[]) { return renderMenu(getTabsHost(this), hidden); }

  private visible(current: string): { tabs: Tab[]; hidden: Tab[] } { return visible(getTabsHost(this), current); }

  private renderPanel(tab: Tab, index: number, current: string) { return renderPanel(getTabsHost(this), tab, index, current); }

  private renderAccordion(tabs: Tab[], current: string) { return renderAccordion(getTabsHost(this), tabs, current); }

  private tool(label: string, symbol: string, run: () => void) { return tool(getTabsHost(this), label, symbol, run); }

  override render() { return render(getTabsHost(this)); }

  /** Group colours and panel size are set through the CSSOM (CSP safe). */
  private paint(colors: string[]): void { paint(getTabsHost(this), colors); }
}

defineWarElement('tabs', WarTabs);

declare global {
  interface HTMLElementTagNameMap {
    'war-tabs': WarTabs;
  }
}
