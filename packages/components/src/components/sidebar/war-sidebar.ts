import type { PropertyValues, TemplateResult } from 'lit';
import { storageKey } from '../../features/shared/persistence.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { FocusRestoreController } from '../../controllers/focus-restore.js';
import { FocusTrapController } from '../../controllers/focus-trap.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { fitPanels, pseudo, type WarSidebarAction, type WarSidebarItem, type WarSidebarState } from './sidebar-model.js';
import { sidebarStyles } from './sidebar-styles.js';
import { en as sidebarEnglish } from '@warlockcode/warui-core/i18n/messages/sidebar';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import type { WarSidebarNavigateDetail, WarSidebarToggleDetail, WarSidebarChangeDetail, WarSidebarSnapshot, UiState, Row, Section } from './sidebar-types.js';

import { getSidebarHost } from './sidebar-host.js';
import { mediaBelow, onMedia, watchBreakpoint, onAuto, applyAuto, watchAutoCollapse, onResize, floating, rail, setWidth, dragTo, startResize, resizeKey } from './sidebar-responsive.js';
import { text, number, date, name, details, badge } from './sidebar-format.js';
import { slotted, source, personal, sections, isOpen, rows, isCurrent, links, stops } from './sidebar-items.js';
import { put, getStorageKey, load, save, edit, undo, reset, change, fail, notify, say, loadInto, describe, describeChanges, diff, getState, diagnostics } from './sidebar-state.js';
import { activePath, close, toggle, setExpanded, expandItem, setActive, focus, indicate, onScroll, proceed, emitNavigate, activate, openParent } from './sidebar-navigation.js';
import { onEscape, onShortcut, move, drop, handleKey, hover } from './sidebar-keyboard.js';
import { willUpdate, updated } from './sidebar-lifecycle.js';
import { button, content, renderLink, extras } from './sidebar-render-items.js';
import { renderRow, renderSections, renderTools, renderBar, renderNotifications, renderHint, renderBody } from './sidebar-render-sections.js';
import { render } from './sidebar-render-shell.js';

export type { WarSidebarNavigateDetail, WarSidebarToggleDetail, WarSidebarChangeDetail, WarSidebarSnapshot } from './sidebar-types.js';

registerMessages('sidebar', 'en', sidebarEnglish);

export type { WarSidebarItem } from './sidebar-model.js';

/**
 * Side navigation with nested groups, icon-only collapse, an overlay mode for small
 * screens, search, personalisation and saved state.
 * @tag war-sidebar
 * @fires {CustomEvent<WarSidebarNavigateDetail>} war-navigate - Cancelable; cancel it to route in the application.
 * @fires {CustomEvent<WarSidebarToggleDetail>} war-toggle - The sidebar was collapsed, expanded or closed.
 * @fires {CustomEvent<WarSidebarChangeDetail>} war-expand - A parent or group was expanded or collapsed.
 * @fires {CustomEvent<WarSidebarChangeDetail>} war-active-change - The active item changed.
 * @fires {CustomEvent<WarSidebarChangeDetail>} war-action - An item action, quick action, workspace or notification was chosen.
 * @fires {CustomEvent<WarSidebarChangeDetail>} war-change - Favourites, order, names, visibility or width changed.
 * @fires {CustomEvent<WarSidebarChangeDetail>} war-resize - The rendered width changed; `value` is in pixels.
 * @fires {CustomEvent<WarSidebarChangeDetail>} war-error - A host callback failed.
 * @fires {CustomEvent<WarSidebarChangeDetail>} war-retry - The user asked to load again.
 * @slot - `<a>` or `<button>` items with `data-id`, `data-group` and `data-icon`, used when `items` is not set.
 * @slot header - Header and brand area; mark a logo with `data-mark` to keep it when collapsed.
 * @slot footer - Footer and user area.
 * @slot promo - Announcement or promo card.
 * @slot empty - Replaces the empty message.
 * @slot error - Replaces the error message.
 * @slot loading - Replaces the loading message.
 * @csspart panel - The navigation landmark.
 * @csspart item - One link or button.
 * @csspart label - The text of an item.
 * @csspart icon - The icon of an item.
 * @csspart badge - The trailing area of an item.
 * @csspart heading - A group heading.
 * @csspart section - One group of items.
 * @csspart toggle - The collapse button.
 * @csspart search - The search field.
 * @csspart backdrop - The overlay backdrop.
 * @cssprop --war-sidebar-width - Expanded width.
 * @cssprop --war-sidebar-collapsed-width - Width of the icon rail.
 * @cssprop --war-sidebar-background - Panel background.
 * @cssprop --war-sidebar-foreground - Panel text.
 * @cssprop --war-sidebar-active-background - Background of the current item.
 * @cssprop --war-sidebar-active-foreground - Text of the current item.
 * @cssprop --war-sidebar-item-height - Minimum item height.
 * @cssprop --war-sidebar-item-radius - Item corner radius.
 * @cssprop --war-sidebar-offset-top - Space kept for a top bar.
 */
export class WarSidebar extends WarElement {
  /** Loaded when its properties are set; `full` loads all. */
  static override features = defineFeatures({
    tools: {
      props: { workspaces: undefined, searchable: false, tagFilter: false },
      load: () => import('./features/tools.js'),
    },
    bar: {
      props: {
        quickActions: undefined,
        notifications: undefined,
        helpHref: '',
        customizable: false,
        pinnable: false,
        closable: false,
      },
      load: () => import('./features/bar.js'),
    },
  });

  static override properties = {
    items: { attribute: false },
    label: { type: String },
    active: { type: String },
    currentPath: { type: String, attribute: 'current-path' },
    collapsible: { type: Boolean, reflect: true },
    collapsed: { type: Boolean, reflect: true },
    overlay: { type: Boolean, reflect: true },
    open: { type: Boolean, reflect: true },
    breakpoint: { type: Number },
    expanded: { attribute: false },
    accordion: { type: Boolean },
    collapsibleGroups: { type: Boolean, attribute: 'collapsible-groups' },
    controlled: { type: Boolean },
    closable: { type: Boolean },
    closed: { type: Boolean, reflect: true },
    hoverExpand: { type: Boolean, attribute: 'hover-expand' },
    hoverDelay: { type: Number, attribute: 'hover-delay' },
    pinnable: { type: Boolean },
    pinned: { type: Boolean, reflect: true },
    resizable: { type: Boolean },
    width: { type: Number },
    minWidth: { type: Number, attribute: 'min-width' },
    maxWidth: { type: Number, attribute: 'max-width' },
    side: { type: String, reflect: true },
    motion: { type: String, reflect: true },
    duration: { type: Number },
    shortcut: { type: String },
    autoCollapse: { type: Number, attribute: 'auto-collapse' },
    resizeMode: { type: String, attribute: 'resize-mode' },
    persistKey: { type: String, attribute: 'persist-key' },
    position: { type: String, reflect: true },
    mobileMode: { type: String, attribute: 'mobile-mode' },
    density: { type: String, reflect: true },
    size: { type: String, reflect: true },
    variant: { type: String, reflect: true },
    theme: { type: String, reflect: true },
    wrap: { type: Boolean, reflect: true },
    scrollIndicators: { type: Boolean, attribute: 'scroll-indicators' },
    priority: { type: Number },
    minContentWidth: { type: Number, attribute: 'min-content-width' },
    searchable: { type: Boolean },
    query: { type: String },
    workspaces: { attribute: false },
    workspace: { type: String },
    permissions: { attribute: false },
    quickActions: { attribute: false },
    itemActions: { attribute: false },
    favorites: { type: Boolean },
    recentLimit: { type: Number, attribute: 'recent-limit' },
    adaptive: { type: Boolean },
    sortable: { type: Boolean },
    customizable: { type: Boolean },
    editing: { type: Boolean, reflect: true },
    notifications: { attribute: false },
    helpHref: { type: String, attribute: 'help-href' },
    tour: { attribute: false },
    promoDismissible: { type: Boolean, attribute: 'promo-dismissible' },
    tagFilter: { type: Boolean, attribute: 'tag-filter' },
    tag: { type: String },
    dirty: { type: Boolean },
    beforeNavigate: { attribute: false },
    loadChildren: { attribute: false },
    itemTemplate: { attribute: false },
    data: { attribute: false },
    adapter: { attribute: false },
    configVersion: { type: Number, attribute: 'config-version' },
    loading: { type: Boolean, reflect: true },
    error: { type: String },
    virtual: { type: Boolean },
    messages: { attribute: false },
    numberFormat: { attribute: false },
    numberingSystem: { type: String, attribute: 'numbering-system' },
    maxBadge: { type: Number, attribute: 'max-badge' },
    dateFormat: { attribute: false },
    timeZone: { type: String, attribute: 'time-zone' },
    calendar: { type: String },
    sortLabels: { type: Boolean, attribute: 'sort-labels' },
    maxLabel: { type: Number, attribute: 'max-label' },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    writing: { type: String, reflect: true },
    announce: { type: String },
    textAlternative: { type: Boolean, attribute: 'text-alternative' },
    clock: { attribute: false },
  };

  static override styles = [WarElement.styles, sidebarStyles];

  /** Items as data; takes precedence over child links and buttons. */
  declare items: readonly WarSidebarItem[] | undefined;

  /** Accessible name of the navigation landmark. */
  declare label: string;

  /** Id of the current item. */
  declare active: string;

  /** Current router path; marks the item with the same `href`. */
  declare currentPath: string;

  /** Shows the button that collapses to icons. */
  declare collapsible: boolean;

  declare collapsed: boolean;

  /** Floats over the page with a backdrop; shown while `open`. */
  declare overlay: boolean;

  declare open: boolean;

  /** Width in pixels below which the sidebar becomes an overlay; 0 disables it. */
  declare breakpoint: number;

  /** Ids of expanded parents. */
  declare expanded: readonly string[];

  /** Only one sibling parent stays open. */
  declare accordion: boolean;

  /** Group headings become buttons that hide their items. */
  declare collapsibleGroups: boolean;

  /** The application owns `active` and `expanded`; the sidebar only emits events. */
  declare controlled: boolean;

  /** Shows a button that hides the sidebar completely. */
  declare closable: boolean;

  declare closed: boolean;

  /** Expands the icon rail while hovered or focused. */
  declare hoverExpand: boolean;

  declare hoverDelay: number;

  /** Shows the pin button; unpinned sidebars rest as a rail that peeks. */
  declare pinnable: boolean;

  declare pinned: boolean;

  /** Adds a draggable, keyboard operable edge. */
  declare resizable: boolean;

  /** Expanded width in pixels; 0 uses the CSS token. */
  declare width: number;

  declare minWidth: number;

  declare maxWidth: number;

  declare side: 'start' | 'end';

  declare motion: 'auto' | 'reduce' | 'full';

  /** Transition length in milliseconds. */
  declare duration: number;

  /** Key combination that toggles the sidebar, for example "mod+b". */
  declare shortcut: string;

  /** Width in pixels below which the sidebar collapses to icons. */
  declare autoCollapse: number;

  /** Whether `breakpoint` measures the window or the parent element. */
  declare resizeMode: 'viewport' | 'container';

  /** Saves collapsed state, width, open parents and personal choices. */
  declare persistKey: string;

  declare position: 'static' | 'sticky' | 'fixed';

  /** On narrow screens, a drawer or a bottom bar with a drawer. */
  declare mobileMode: 'drawer' | 'bottom';

  declare density: 'compact' | 'comfortable' | 'spacious';

  declare size: 'small' | 'medium' | 'large';

  declare variant: 'bordered' | 'filled' | 'transparent';

  declare theme: '' | 'high-contrast';

  /** Wraps long labels instead of truncating them. */
  declare wrap: boolean;

  declare scrollIndicators: boolean;

  /** Lower values collapse first when sibling sidebars do not fit. */
  declare priority: number;

  declare minContentWidth: number;

  declare searchable: boolean;

  declare query: string;

  declare workspaces: readonly WarSidebarAction[] | undefined;

  declare workspace: string;

  /** Granted permissions. Only a display aid: the server must still check. */
  declare permissions: readonly string[] | undefined;

  declare quickActions: readonly WarSidebarAction[] | undefined;

  /** Actions offered on every item that has none of its own. */
  declare itemActions: readonly WarSidebarAction[] | undefined;

  declare favorites: boolean;

  declare recentLimit: number;

  /** Orders items by how often they are opened on this device. */
  declare adaptive: boolean;

  declare sortable: boolean;

  declare customizable: boolean;

  declare editing: boolean;

  declare notifications:
    | readonly { id: string; text: string; href?: string; read?: boolean }[]
    | undefined;

  declare helpHref: string;

  declare tour: readonly { item: string; text: string }[] | undefined;

  declare promoDismissible: boolean;

  declare tagFilter: boolean;

  declare tag: string;

  /** Unsaved changes: navigation asks for confirmation. */
  declare dirty: boolean;

  declare beforeNavigate:
    ((item: WarSidebarItem) => boolean | Promise<boolean>) | undefined;

  declare loadChildren:
    ((item: WarSidebarItem) => Promise<readonly WarSidebarItem[]>) | undefined;

  declare itemTemplate:
    | ((
        item: WarSidebarItem,
        state: { active: boolean; collapsed: boolean },
      ) => unknown)
    | undefined;

  /** Raw data for `adapter`. */
  declare data: unknown;

  declare adapter: ((data: unknown) => readonly WarSidebarItem[]) | undefined;

  /** Version of the menu definition; saved choices are merged when it changes. */
  declare configVersion: number;

  declare loading: boolean;

  declare error: string;

  /** Renders only the rows in view. */
  declare virtual: boolean;

  /** Replaces built-in texts by key. */
  declare messages: Readonly<Record<string, string>> | undefined;

  declare numberFormat: Intl.NumberFormatOptions | undefined;

  declare numberingSystem: string;

  declare maxBadge: number;

  declare dateFormat: Intl.DateTimeFormatOptions | 'relative' | undefined;

  declare timeZone: string;

  declare calendar: string;

  declare sortLabels: boolean;

  declare maxLabel: number;

  declare pseudoLocale: boolean;

  declare writing: '' | 'vertical';

  declare announce: 'off' | 'polite' | 'assertive';

  /** Adds a hidden sentence that describes the whole menu. */
  declare textAlternative: boolean;

  /** Time source for relative dates. */
  declare clock: (() => number) | undefined;

  /** Reactive view state that is not part of the public API. */
  private readonly ui: UiState = {
    narrow: false,
    peek: false,
    menuFor: '',
    showNotifications: false,
    tourStep: 0,
    first: 0,
    tipsOff: false,
    announcement: '',
  };

  private put<K extends keyof UiState>(key: K, value: UiState[K]): void { put<K>(getSidebarHost(this), key, value); }

  private readonly localize = new LocalizeController(this);

  private readonly restore = new FocusRestoreController(this);

  private readonly trap = new FocusTrapController(this, () => this.stops());

  private media: MediaQueryList | undefined;

  private autoMedia: MediaQueryList | undefined;

  private beforeAuto: boolean | undefined;

  private resizer: ResizeObserver | undefined;

  private modal = false;

  private saved: WarSidebarState = {};

  private history: WarSidebarState[] = [];

  private readonly lazy = new Map<string, readonly WarSidebarItem[]>();

  private readonly pending = new Set<string>();

  private readonly failed = new Set<string>();

  private warnings: string[] = [];

  private log: string[] = [];

  private tree: WarSidebarItem[] = [];

  private visibleRows: Row[] = [];

  private changes = '';

  private renders = 0;

  private typed = '';

  private typedAt = 0;

  private dragged = '';

  private hoverTimer: ReturnType<typeof setTimeout> | undefined;

  private readonly observer =
    typeof MutationObserver === 'undefined'
      ? undefined
      : new MutationObserver(() => this.requestUpdate());

  constructor() {
    super();
    Object.assign(this, {
      items: undefined,
      label: '',
      active: '',
      currentPath: '',
      collapsible: false,
      collapsed: false,
      overlay: false,
      open: false,
      breakpoint: 0,
      expanded: [],
      accordion: false,
      collapsibleGroups: false,
      controlled: false,
      closable: false,
      closed: false,
      hoverExpand: false,
      hoverDelay: 300,
      pinnable: false,
      pinned: false,
      resizable: false,
      width: 0,
      minWidth: 180,
      maxWidth: 420,
      side: 'start',
      motion: 'auto',
      duration: 200,
      shortcut: '',
      autoCollapse: 0,
      resizeMode: 'viewport',
      persistKey: '',
      position: 'static',
      mobileMode: 'drawer',
      density: 'comfortable',
      size: 'medium',
      variant: 'bordered',
      theme: '',
      wrap: false,
      scrollIndicators: false,
      priority: 0,
      minContentWidth: 0,
      searchable: false,
      query: '',
      workspace: '',
      favorites: false,
      recentLimit: 0,
      adaptive: false,
      sortable: false,
      customizable: false,
      editing: false,
      helpHref: '',
      promoDismissible: false,
      tagFilter: false,
      tag: '',
      dirty: false,
      configVersion: 0,
      loading: false,
      error: '',
      virtual: false,
      numberingSystem: '',
      maxBadge: 99,
      timeZone: '',
      calendar: '',
      sortLabels: false,
      maxLabel: 0,
      pseudoLocale: false,
      writing: '',
      announce: 'polite',
      textAlternative: false,
    });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.observer?.observe(this, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
    });
    this.ownerDocument.addEventListener('keydown', this.onShortcut);
    this.watchBreakpoint();
    this.watchAutoCollapse();
    const parent = this.parentElement;
    if (parent && typeof ResizeObserver !== 'undefined') {
      this.resizer = new ResizeObserver(() => this.onResize());
      this.resizer.observe(parent);
      this.resizer.observe(this);
    }
  }

  override disconnectedCallback(): void {
    this.observer?.disconnect();
    this.resizer?.disconnect();
    this.resizer = undefined;
    clearTimeout(this.hoverTimer);
    this.media?.removeEventListener('change', this.onMedia);
    this.media = undefined;
    this.autoMedia?.removeEventListener('change', this.onAuto);
    this.autoMedia = undefined;
    this.modal = false;
    this.ownerDocument.removeEventListener('keydown', this.onEscape);
    this.ownerDocument.removeEventListener('keydown', this.onShortcut);
    super.disconnectedCallback();
  }

  private mediaBelow(width: number): MediaQueryList | undefined { return mediaBelow(getSidebarHost(this), width); }

  private readonly onMedia = (): void => onMedia(getSidebarHost(this));

  private watchBreakpoint(): void { watchBreakpoint(getSidebarHost(this)); }

  private readonly onAuto = (): void => onAuto(getSidebarHost(this));

  /** Collapses below the limit and restores the user's choice above it. */
  private applyAuto(small: boolean): void { applyAuto(getSidebarHost(this), small); }

  private watchAutoCollapse(): void { watchAutoCollapse(getSidebarHost(this)); }

  private onResize(): void { onResize(getSidebarHost(this)); }

  private lastWidth = -1;

  private fit(available: number): void {
    const panels = [...(this.parentElement?.children ?? [])].filter(
      (node): node is WarSidebar => node instanceof WarSidebar,
    );
    const collapse = fitPanels(
      available - this.minContentWidth,
      panels.map((panel) => ({
        width: panel.width || 256,
        collapsed: 64,
        priority: panel.priority,
      })),
    );
    this.applyAuto(collapse[panels.indexOf(this)] ?? false);
  }

  private readonly onEscape = (event: KeyboardEvent): void => onEscape(getSidebarHost(this), event);

  private readonly onShortcut = (event: KeyboardEvent): void => onShortcut(getSidebarHost(this), event);

  private text(key: string, values?: Record<string, string | number>): string { return text(getSidebarHost(this), key, values); }

  private number(value: number, options: Intl.NumberFormatOptions = {},): string { return number(getSidebarHost(this), value, options); }

  private date(value: string | number | Date): string { return date(getSidebarHost(this), value); }

  private name(item: WarSidebarItem): string { return name(getSidebarHost(this), item); }

  private details(item: WarSidebarItem): string { return details(getSidebarHost(this), item); }

  private badge(item: WarSidebarItem): string { return badge(getSidebarHost(this), item); }

  private slotted(): WarSidebarItem[] { return slotted(getSidebarHost(this)); }

  /** Every item after adapters, lazy children and sanitising. */
  private source(): WarSidebarItem[] { return source(getSidebarHost(this)); }

  /** The tree as the user sees it, before search. */
  private personal(source: WarSidebarItem[]): WarSidebarItem[] { return personal(getSidebarHost(this), source); }

  private sections(): Section[] { return sections(getSidebarHost(this)); }

  private isOpen(item: WarSidebarItem): boolean { return isOpen(getSidebarHost(this), item); }

  private rows(sections: Section[]): Row[] { return rows(getSidebarHost(this), sections); }

  private isCurrent(item: WarSidebarItem): boolean { return isCurrent(getSidebarHost(this), item); }

  /** Ancestors and the current item, for breadcrumbs. */
  get activePath(): WarSidebarItem[] { return activePath(getSidebarHost(this)); }

  private get storageKey(): string { return getStorageKey(getSidebarHost(this)); }

  private load(): void { load(getSidebarHost(this)); }

  private save(patch: WarSidebarState): void { save(getSidebarHost(this), patch); }

  /** Saves a menu edit that `undo()` can step back. */
  private edit(patch: WarSidebarState, id: string, action: string): void { edit(getSidebarHost(this), patch, id, action); }

  /** Reverts the last menu edit. */
  undo(): boolean { return undo(getSidebarHost(this)); }

  /** Forgets every saved choice. */
  reset(): void { reset(getSidebarHost(this)); }

  private change(name: string, id: string, extra: Partial<WarSidebarChangeDetail> = {},): void { change(getSidebarHost(this), name, id, extra); }

  private fail(action: string, error: unknown): void { fail(getSidebarHost(this), action, error); }

  private notify(): void { notify(getSidebarHost(this)); }

  private say(message: string): void { say(getSidebarHost(this), message); }

  private close(): void { close(getSidebarHost(this)); }

  /** Opens or closes the overlay, or collapses or expands the panel. */
  toggle(): void { toggle(getSidebarHost(this)); }

  private setExpanded(id: string, expanded: boolean, programmatic: boolean,): void { setExpanded(getSidebarHost(this), id, expanded, programmatic); }

  /** Expands a parent, or collapses it with `false`. */
  expandItem(id: string, expanded = true): void { expandItem(getSidebarHost(this), id, expanded); }

  /** Marks an item as current and reveals it. */
  setActive(id: string): void { setActive(getSidebarHost(this), id); }

  /** Focuses the item with this id, or the current or first one. */
  override focus(options?: FocusOptions & { id?: string }): void { focus(getSidebarHost(this), options); }

  private async loadInto(item: WarSidebarItem): Promise<void> { return loadInto(getSidebarHost(this), item); }

  /** A readable summary of the menu and its state. */
  describe(): string { return describe(getSidebarHost(this)); }

  /** What changed in the last menu update, in words. */
  describeChanges(): string { return describeChanges(getSidebarHost(this)); }

  private diff(before: WarSidebarItem[], after: WarSidebarItem[]): string { return diff(getSidebarHost(this), before, after); }

  /** State snapshot for tests and diagnostics. */
  getState(): WarSidebarSnapshot { return getState(getSidebarHost(this)); }

  /** Local counters, warnings and recent events. Nothing is sent anywhere. */
  diagnostics(): { renders: number; rows: number; warnings: string[]; events: string[]; usage: Record<string, number>; } { return diagnostics(getSidebarHost(this)); }

  private get floating(): boolean { return floating(getSidebarHost(this)); }

  private get rail(): boolean { return rail(getSidebarHost(this)); }

  override willUpdate(changed: PropertyValues): void { willUpdate(getSidebarHost(this), changed); }

  override updated(changed: PropertyValues): void { updated(getSidebarHost(this), changed); }

  private indicate(): void { indicate(getSidebarHost(this)); }

  private onScroll(event: Event): void { onScroll(getSidebarHost(this), event); }

  private proceed(item: WarSidebarItem): void { proceed(getSidebarHost(this), item); }

  private emitNavigate(item: WarSidebarItem): boolean { return emitNavigate(getSidebarHost(this), item); }

  private activate(event: MouseEvent, item: WarSidebarItem): void { activate(getSidebarHost(this), event, item); }

  private openParent(item: WarSidebarItem): void { openParent(getSidebarHost(this), item); }

  private links(): HTMLElement[] { return links(getSidebarHost(this)); }

  /** Focus sequence inside the panel, including slotted header and footer controls. */
  private stops(): HTMLElement[] { return stops(getSidebarHost(this)); }

  private move(id: string, step: number): void { move(getSidebarHost(this), id, step); }

  private drop(target: string): void { drop(getSidebarHost(this), target); }

  private handleKey(event: KeyboardEvent): void { handleKey(getSidebarHost(this), event); }

  private hover(inside: boolean): void { hover(getSidebarHost(this), inside); }

  private setWidth(value: number): void { setWidth(getSidebarHost(this), value); }

  /** Dragging far past the minimum collapses to the rail. */
  private dragTo(value: number): void { dragTo(getSidebarHost(this), value); }

  private startResize(event: PointerEvent): void { startResize(getSidebarHost(this), event); }

  private resizeKey(event: KeyboardEvent): void { resizeKey(getSidebarHost(this), event); }

  private button(label: string, glyph: unknown, action: () => void, pressed?: boolean,): TemplateResult { return button(getSidebarHost(this), label, glyph, action, pressed); }

  private content(item: WarSidebarItem, current: boolean): unknown { return content(getSidebarHost(this), item, current); }

  private renderLink(row: Row) { return renderLink(getSidebarHost(this), row); }

  private extras(row: Row) { return extras(getSidebarHost(this), row); }

  private renderRow(row: Row, flat: boolean): TemplateResult { return renderRow(getSidebarHost(this), row, flat); }

  private renderSections(sections: Section[]) { return renderSections(getSidebarHost(this), sections); }

  private renderTools() { return renderTools(getSidebarHost(this)); }

  private renderBar() { return renderBar(getSidebarHost(this)); }

  private renderNotifications() { return renderNotifications(getSidebarHost(this)); }

  private renderHint() { return renderHint(getSidebarHost(this)); }

  private renderBody(sections: Section[]) { return renderBody(getSidebarHost(this), sections); }

  override render() { return render(getSidebarHost(this)); }
}

defineWarElement('sidebar', WarSidebar);
