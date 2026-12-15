import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { FocusRestoreController } from '../../controllers/focus-restore.js';
import { FocusTrapController } from '../../controllers/focus-trap.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import {
  abbreviate,
  filterTree,
  fitPanels,
  flatten,
  mapTree,
  mergeConfig,
  parseState,
  pathTo,
  pseudo,
  sanitizeItems,
  sortTree,
  type WarSidebarAction,
  type WarSidebarItem,
  type WarSidebarState,
} from './sidebar-model.js';
import { sidebarStyles } from './sidebar-styles.js';
import { en as sidebarEnglish } from '@warlockcode/warui-core/i18n/messages/sidebar';
import { registerMessages } from '../../base/messages.js';

registerMessages('sidebar', 'en', sidebarEnglish);

export type { WarSidebarItem } from './sidebar-model.js';

export interface WarSidebarNavigateDetail {
  id: string;
  href: string | undefined;
  item: WarSidebarItem;
}

export interface WarSidebarToggleDetail {
  open: boolean;
  collapsed: boolean;
}

/** Detail of the other events; `programmatic` marks changes made from code. */
export interface WarSidebarChangeDetail {
  id: string;
  programmatic: boolean;
  expanded?: boolean;
  action?: string;
  value?: string | number;
}

export interface WarSidebarSnapshot {
  collapsed: boolean;
  open: boolean;
  closed: boolean;
  active: string;
  expanded: string[];
  visible: string[];
}

interface UiState {
  narrow: boolean;
  peek: boolean;
  menuFor: string;
  showNotifications: boolean;
  tourStep: number;
  first: number;
  tipsOff: boolean;
  announcement: string;
}

interface Row {
  item: WarSidebarItem;
  depth: number;
  position: number;
  size: number;
  section: string;
}

interface Section {
  key: string;
  title: string;
  items: readonly WarSidebarItem[];
}

const ROW_HEIGHT = 44;
const HISTORY = 20;

const safeUrl = (value: string | undefined): string | undefined => {
  if (!value) return undefined;
  const scheme = /^\s*([a-z][a-z\d+.-]*):/i.exec(value)?.[1]?.toLowerCase();
  return !scheme || ['http', 'https', 'mailto', 'tel'].includes(scheme)
    ? value
    : undefined;
};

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

  private put<K extends keyof UiState>(key: K, value: UiState[K]): void {
    if (this.ui[key] === value) return;
    this.ui[key] = value;
    this.requestUpdate();
  }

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

  // Environment

  private mediaBelow(width: number): MediaQueryList | undefined {
    return width > 0
      ? this.ownerDocument.defaultView?.matchMedia?.(
          `(max-width: ${width - 0.02}px)`,
        )
      : undefined;
  }

  private readonly onMedia = (): void => {
    this.put('narrow', this.media?.matches ?? false);
  };

  private watchBreakpoint(): void {
    this.media?.removeEventListener('change', this.onMedia);
    this.media =
      this.resizeMode === 'container'
        ? undefined
        : this.mediaBelow(this.breakpoint);
    this.media?.addEventListener('change', this.onMedia);
    this.onMedia();
  }

  private readonly onAuto = (): void => {
    this.applyAuto(this.autoMedia?.matches ?? false);
  };

  /** Collapses below the limit and restores the user's choice above it. */
  private applyAuto(small: boolean): void {
    if (small && this.beforeAuto === undefined) {
      this.beforeAuto = this.collapsed;
      this.collapsed = true;
    } else if (!small && this.beforeAuto !== undefined) {
      this.collapsed = this.beforeAuto;
      this.beforeAuto = undefined;
    }
  }

  private watchAutoCollapse(): void {
    this.autoMedia?.removeEventListener('change', this.onAuto);
    this.autoMedia = this.mediaBelow(this.autoCollapse);
    this.autoMedia?.addEventListener('change', this.onAuto);
    if (this.autoMedia) this.onAuto();
  }

  private onResize(): void {
    const available = this.parentElement?.clientWidth ?? 0;
    if (this.resizeMode === 'container' && this.breakpoint > 0 && available)
      this.put('narrow', available < this.breakpoint);
    if (this.minContentWidth > 0 && available) this.fit(available);
    const width = this.offsetWidth;
    if (width !== this.lastWidth) {
      this.lastWidth = width;
      this.style.setProperty('--war-sidebar-current-width', `${width}px`);
      this.change('resize', '', { value: width, programmatic: true });
    }
  }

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

  private readonly onEscape = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    this.close();
  };

  private readonly onShortcut = (event: KeyboardEvent): void => {
    if (!this.shortcut || event.defaultPrevented) return;
    const target = event.composedPath()[0] as HTMLElement | undefined;
    if (
      target?.isContentEditable ||
      target?.matches?.('input, textarea, select')
    )
      return;
    const parts = this.shortcut.toLowerCase().split('+');
    const wants = (name: string) => parts.includes(name);
    if (
      event.key.toLowerCase() !== parts.at(-1) ||
      (wants('mod') && !(event.metaKey || event.ctrlKey)) ||
      (wants('alt') && !event.altKey) ||
      (wants('shift') && !event.shiftKey)
    )
      return;
    event.preventDefault();
    this.toggle();
  };

  // Texts and formats

  private text(key: string, values?: Record<string, string | number>): string {
    const own = this.messages?.[key];
    if (own === undefined) {
      const message = this.localize.message(key, values);
      return this.pseudoLocale ? pseudo(message) : message;
    }
    // Plural variants are written as `key.one`, `key.other` and so on.
    const count = values?.['count'];
    const template =
      typeof count === 'number'
        ? (this.messages?.[
            `${key}.${new Intl.PluralRules(this.localize.locale).select(count)}`
          ] ?? own)
        : own;
    return template.replace(/\{(\w+)\}|#/g, (match, name: string | undefined) =>
      String(values?.[name ?? 'count'] ?? match),
    );
  }

  private number(
    value: number,
    options: Intl.NumberFormatOptions = {},
  ): string {
    return new Intl.NumberFormat(this.localize.locale, {
      ...this.numberFormat,
      ...options,
      ...(this.numberingSystem
        ? { numberingSystem: this.numberingSystem }
        : {}),
    }).format(value);
  }

  private date(value: string | number | Date): string {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    const locale = this.localize.locale;
    if (this.dateFormat === 'relative') {
      const seconds = (date.getTime() - (this.clock?.() ?? Date.now())) / 1000;
      const [unit, length] =
        Math.abs(seconds) >= 86400
          ? (['day', 86400] as const)
          : Math.abs(seconds) >= 3600
            ? (['hour', 3600] as const)
            : (['minute', 60] as const);
      return new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(
        Math.round(seconds / length),
        unit,
      );
    }
    return new Intl.DateTimeFormat(locale, {
      ...(this.dateFormat ?? { dateStyle: 'medium' }),
      ...(this.timeZone ? { timeZone: this.timeZone } : {}),
      ...(this.calendar ? { calendar: this.calendar } : {}),
    }).format(date);
  }

  private name(item: WarSidebarItem): string {
    const locale = this.localize.locale;
    const label =
      this.saved.renamed?.[item.id] ??
      item.labels?.[locale] ??
      item.labels?.[locale.split('-')[0] ?? ''] ??
      item.label;
    return this.pseudoLocale ? pseudo(label) : label;
  }

  private details(item: WarSidebarItem): string {
    const parts: string[] = [];
    if (item.value !== undefined)
      parts.push(
        this.number(
          item.value,
          item.currency
            ? { style: 'currency', currency: item.currency }
            : item.unit
              ? { style: 'unit', unit: item.unit }
              : {},
        ),
      );
    if (item.date !== undefined) parts.push(this.date(item.date));
    return parts.join(' · ');
  }

  private badge(item: WarSidebarItem): string {
    if (typeof item.badge !== 'number') return item.badge ?? '';
    return item.badge > this.maxBadge
      ? `${this.number(this.maxBadge)}+`
      : this.number(item.badge);
  }

  // Model

  private slotted(): WarSidebarItem[] {
    return [...this.querySelectorAll(':scope > a, :scope > button')]
      .filter((node) => !node.hasAttribute('slot'))
      .map((node, index) => {
        const label = node.textContent?.trim() ?? '';
        const data = (name: string) =>
          node.getAttribute(`data-${name}`) ?? undefined;
        return {
          id: data('id') ?? node.getAttribute('href') ?? `item-${index}`,
          label,
          href: node.getAttribute('href') ?? undefined,
          group: data('group'),
          icon: data('icon'),
          image: data('image'),
          badge: data('badge'),
          avatar: node.hasAttribute('data-avatar'),
          disabled: node.hasAttribute('disabled'),
          hidden: node.hasAttribute('hidden'),
        };
      });
  }

  /** Every item after adapters, lazy children and sanitising. */
  private source(): WarSidebarItem[] {
    let list: unknown = this.items;
    if (this.adapter) {
      try {
        list = this.adapter(this.data);
      } catch (error) {
        this.fail('adapter', error);
        list = [];
      }
    }
    this.warnings = [];
    const clean = sanitizeItems(list ?? this.slotted(), this.warnings);
    return this.lazy.size
      ? mapTree(clean, (item) => {
          const children = this.lazy.get(item.id);
          return children ? { ...item, children } : item;
        })
      : clean;
  }

  /** The tree as the user sees it, before search. */
  private personal(source: WarSidebarItem[]): WarSidebarItem[] {
    const hidden = new Set(this.saved.hidden);
    const allowed = this.permissions && new Set(this.permissions);
    let tree = mapTree(source, (item) => {
      if (item.hidden || hidden.has(item.id)) return undefined;
      return item.requires && allowed && !allowed.has(item.requires)
        ? { ...item, disabled: true, children: undefined, lazy: false }
        : item;
    });
    if (this.sortLabels) {
      const collator = new Intl.Collator(this.localize.locale, {
        numeric: true,
        sensitivity: 'base',
      });
      tree = sortTree(tree, (a, b) =>
        collator.compare(this.name(a), this.name(b)),
      );
    }
    if (this.adaptive) {
      const usage = this.saved.usage ?? {};
      tree = sortTree(tree, (a, b) => (usage[b.id] ?? 0) - (usage[a.id] ?? 0));
    }
    const order = this.saved.order;
    if (order?.length) {
      const at = (item: WarSidebarItem) => {
        const index = order.indexOf(item.id);
        return index < 0 ? order.length : index;
      };
      tree = sortTree(tree, (a, b) => at(a) - at(b));
    }
    return tree;
  }

  private sections(): Section[] {
    const needle = this.query.trim().toLocaleLowerCase(this.localize.locale);
    let tree = this.tree;
    if (this.tag)
      tree = filterTree(tree, (item) => item.tags?.includes(this.tag) ?? false);
    if (needle)
      tree = filterTree(tree, (item) =>
        this.name(item)
          .toLocaleLowerCase(this.localize.locale)
          .includes(needle),
      );
    const sections: Section[] = [];
    const all = flatten(this.tree);
    const pick = (ids: readonly string[] | undefined, prefix: string) =>
      (ids ?? []).flatMap((id) => {
        const item = all.find((entry) => entry.id === id);
        return item
          ? [{ ...item, id: item.id, children: undefined, group: prefix }]
          : [];
      });
    if (!needle && !this.tag) {
      const favorites = this.favorites
        ? pick(this.saved.favorites, 'favorites')
        : [];
      if (favorites.length)
        sections.push({
          key: 'favorites',
          title: this.text('sidebarFavorites'),
          items: favorites,
        });
      const recent = pick(
        this.saved.recent?.slice(0, this.recentLimit),
        'recent',
      );
      if (this.recentLimit && recent.length)
        sections.push({
          key: 'recent',
          title: this.text('sidebarRecent'),
          items: recent,
        });
    }
    const groups = new Map<string, WarSidebarItem[]>();
    for (const item of tree) {
      const key = item.group ?? '';
      groups.set(key, [...(groups.get(key) ?? []), item]);
    }
    for (const [group, items] of groups)
      sections.push({ key: `group:${group}`, title: group, items });
    return sections;
  }

  private isOpen(item: WarSidebarItem): boolean {
    return this.query || this.tag ? true : this.expanded.includes(item.id);
  }

  private rows(sections: Section[]): Row[] {
    const rows: Row[] = [];
    const walk = (
      items: readonly WarSidebarItem[],
      depth: number,
      section: string,
    ) => {
      const real = items.filter((item) => !item.type);
      for (const item of items) {
        rows.push({
          item,
          depth,
          section,
          position: real.indexOf(item) + 1,
          size: real.length,
        });
        if (item.children && this.isOpen(item))
          walk(item.children, depth + 1, section);
      }
    };
    for (const section of sections)
      if (!this.saved.closedGroups?.includes(section.key))
        walk(section.items, 1, section.key);
    return rows;
  }

  private isCurrent(item: WarSidebarItem): boolean {
    return (
      item.id === this.active ||
      Boolean(this.currentPath && item.href === this.currentPath)
    );
  }

  /** Ancestors and the current item, for breadcrumbs. */
  get activePath(): WarSidebarItem[] {
    return pathTo(sanitizeItems(this.items ?? this.slotted()), (item) =>
      this.isCurrent(item),
    );
  }

  // State

  private get storageKey(): string {
    return `war-sidebar:${this.persistKey}${this.workspace ? `:${this.workspace}` : ''}`;
  }

  private load(): void {
    if (!this.persistKey) return;
    let text: string | null = null;
    try {
      text =
        this.ownerDocument.defaultView?.localStorage.getItem(this.storageKey) ??
        null;
    } catch {
      return;
    }
    const state = parseState(text);
    this.saved = this.configVersion
      ? mergeConfig(sanitizeItems(this.items ?? []), state, this.configVersion)
      : state;
    if (this.saved.collapsed !== undefined)
      this.collapsed = this.saved.collapsed;
    if (this.saved.pinned !== undefined) this.pinned = this.saved.pinned;
    if (this.saved.width) this.width = this.saved.width;
    if (this.saved.expanded && !this.controlled)
      this.expanded = this.saved.expanded;
  }

  private save(patch: WarSidebarState): void {
    this.saved = { ...this.saved, ...patch };
    this.requestUpdate();
    if (!this.persistKey) return;
    try {
      this.ownerDocument.defaultView?.localStorage.setItem(
        this.storageKey,
        JSON.stringify(this.saved),
      );
    } catch {
      // Storage can be full or blocked; the choice then lasts for this visit.
    }
  }

  /** Saves a menu edit that `undo()` can step back. */
  private edit(patch: WarSidebarState, id: string, action: string): void {
    this.history = [...this.history, this.saved].slice(-HISTORY);
    this.save(patch);
    this.change('change', id, { action });
  }

  /** Reverts the last menu edit. */
  undo(): boolean {
    const previous = this.history.pop();
    if (!previous) return false;
    this.saved = {};
    this.save(previous);
    this.change('change', '', { action: 'undo', programmatic: true });
    return true;
  }

  /** Forgets every saved choice. */
  reset(): void {
    this.saved = {};
    this.history = [];
    this.expanded = [];
    this.width = 0;
    this.save({});
    this.change('change', '', { action: 'reset', programmatic: true });
  }

  // Events

  private change(
    name: string,
    id: string,
    extra: Partial<WarSidebarChangeDetail> = {},
  ): void {
    const detail = { id, programmatic: false, ...extra };
    this.log = [...this.log, `${name}:${extra.action ?? id}`].slice(-50);
    this.emit<WarSidebarChangeDetail>(name, detail);
  }

  private fail(action: string, error: unknown): void {
    this.change('error', '', {
      action,
      value: error instanceof Error ? error.message : 'Unknown error',
    });
  }

  private notify(): void {
    this.log = [...this.log, 'toggle:'].slice(-50);
    this.emit<WarSidebarToggleDetail>('toggle', {
      open: this.open,
      collapsed: this.collapsed,
    });
  }

  private say(message: string): void {
    if (this.announce !== 'off') this.put('announcement', message);
  }

  private close(): void {
    if (!this.open) return;
    this.open = false;
    this.notify();
  }

  /** Opens or closes the overlay, or collapses or expands the panel. */
  toggle(): void {
    if (this.floating) this.open = !this.open;
    else if (this.closed) this.closed = false;
    else {
      this.collapsed = !this.collapsed;
      this.save({ collapsed: this.collapsed });
      this.say(
        this.text(this.collapsed ? 'sidebarCollapsed' : 'sidebarExpanded'),
      );
    }
    this.notify();
  }

  private setExpanded(
    id: string,
    expanded: boolean,
    programmatic: boolean,
  ): void {
    const item = flatten(this.tree).find((entry) => entry.id === id);
    if (!item) return;
    if (!this.controlled || programmatic) {
      let next = this.expanded.filter((entry) => entry !== id);
      if (expanded) {
        if (this.accordion) {
          const keep = new Set(
            pathTo(this.tree, (entry) => entry.id === id).map(
              (entry) => entry.id,
            ),
          );
          next = next.filter((entry) => keep.has(entry));
        }
        next.push(id);
      }
      this.expanded = next;
      this.save({ expanded: next });
    }
    this.change('expand', id, { expanded, programmatic });
    if (expanded && item.lazy && !item.children) void this.loadInto(item);
  }

  /** Expands a parent, or collapses it with `false`. */
  expandItem(id: string, expanded = true): void {
    this.setExpanded(id, expanded, true);
  }

  /** Marks an item as current and reveals it. */
  setActive(id: string): void {
    this.active = id;
    this.change('active-change', id, { programmatic: true });
  }

  /** Focuses the item with this id, or the current or first one. */
  override focus(options?: FocusOptions & { id?: string }): void {
    const links = this.links();
    (
      (options?.id
        ? links.find((link) => link.dataset['id'] === options.id)
        : links.find((link) => link.hasAttribute('aria-current'))) ?? links[0]
    )?.focus(options);
  }

  private async loadInto(item: WarSidebarItem): Promise<void> {
    if (!this.loadChildren || this.pending.has(item.id)) return;
    this.pending.add(item.id);
    this.failed.delete(item.id);
    this.requestUpdate();
    try {
      this.lazy.set(item.id, await this.loadChildren(item));
    } catch (error) {
      this.failed.add(item.id);
      this.fail('load-children', error);
    }
    this.pending.delete(item.id);
    this.requestUpdate();
  }

  /** A readable summary of the menu and its state. */
  describe(): string {
    const all = flatten(this.tree).filter((item) => !item.type);
    const current = all.find((item) => this.isCurrent(item));
    return [
      this.text('sidebarCount', { count: all.length }),
      all
        .map((item) => {
          const badge = this.badge(item);
          return badge ? `${this.name(item)} (${badge})` : this.name(item);
        })
        .join(', '),
      current ? `→ ${this.name(current)}` : '',
      this.collapsed ? this.text('sidebarCollapsed') : '',
    ]
      .filter(Boolean)
      .join('. ');
  }

  /** What changed in the last menu update, in words. */
  describeChanges(): string {
    return this.changes;
  }

  private diff(before: WarSidebarItem[], after: WarSidebarItem[]): string {
    const index = (list: WarSidebarItem[]) =>
      new Map(
        flatten(list)
          .filter((item) => !item.type)
          .map((item) => [item.id, item]),
      );
    const old = index(before);
    const next = index(after);
    const names = (list: WarSidebarItem[]) =>
      list.map((item) => this.name(item)).join(', ');
    const parts: [string, WarSidebarItem[]][] = [
      ['sidebarAdded', [...next.values()].filter((item) => !old.has(item.id))],
      [
        'sidebarRemoved',
        [...old.values()].filter((item) => !next.has(item.id)),
      ],
      [
        'sidebarChanged',
        [...next.values()].filter((item) => {
          const was = old.get(item.id);
          return (
            was &&
            (was.label !== item.label ||
              was.badge !== item.badge ||
              was.value !== item.value)
          );
        }),
      ],
    ];
    return parts
      .filter(([, list]) => list.length)
      .map(([key, list]) => this.text(key, { names: names(list) }))
      .join('. ');
  }

  /** State snapshot for tests and diagnostics. */
  getState(): WarSidebarSnapshot {
    return {
      collapsed: this.collapsed,
      open: this.open,
      closed: this.closed,
      active: this.active,
      expanded: [...this.expanded],
      visible: this.visibleRows
        .filter((row) => !row.item.type)
        .map((row) => row.item.id),
    };
  }

  /** Local counters, warnings and recent events. Nothing is sent anywhere. */
  diagnostics(): {
    renders: number;
    rows: number;
    warnings: string[];
    events: string[];
    usage: Record<string, number>;
  } {
    return {
      renders: this.renders,
      rows: this.visibleRows.length,
      warnings: [...this.warnings],
      events: [...this.log],
      usage: { ...this.saved.usage },
    };
  }

  // Lifecycle

  private get floating(): boolean {
    return this.overlay || this.ui.narrow;
  }

  private get rail(): boolean {
    return (
      !this.floating &&
      (this.collapsed || (this.pinnable && !this.pinned && !this.ui.peek))
    );
  }

  override willUpdate(changed: PropertyValues): void {
    this.renders += 1;
    if (changed.has('persistKey') || changed.has('workspace')) this.load();
    if (
      (changed.has('breakpoint') || changed.has('resizeMode')) &&
      this.isConnected
    )
      this.watchBreakpoint();
    if (changed.has('autoCollapse') && this.isConnected)
      this.watchAutoCollapse();
    const before = this.tree;
    this.tree = this.personal(this.source());
    if (changed.has('items') && changed.get('items')) {
      this.changes = this.diff(before, this.tree);
      if (this.changes) this.say(this.changes);
    }
    if (changed.has('error') && this.error) this.say(this.error);
    if (changed.has('active') || changed.has('currentPath')) {
      const parents = pathTo(this.tree, (item) => this.isCurrent(item))
        .slice(0, -1)
        .map((item) => item.id)
        .filter((id) => !this.expanded.includes(id));
      if (parents.length && !this.controlled)
        this.expanded = [...this.expanded, ...parents];
    }
  }

  override updated(changed: PropertyValues): void {
    this.toggleAttribute('data-peek', this.ui.peek);
    const state = [
      this.rail ? 'collapsed' : 'expanded',
      this.open ? 'open' : '',
      this.loading ? 'loading' : '',
      this.error ? 'error' : '',
      this.tree.length ? '' : 'empty',
    ]
      .filter(Boolean)
      .join(' ');
    // Writing an unchanged attribute still notifies the observer, so compare first.
    if (this.dataset['state'] !== state) this.dataset['state'] = state;
    for (const text of this.renderRoot.querySelectorAll<HTMLElement>('.text'))
      text
        .closest('.item')
        ?.toggleAttribute(
          'data-truncated',
          text.scrollWidth > text.clientWidth,
        );
    if (changed.has('active') || changed.has('currentPath'))
      this.renderRoot.querySelector('[aria-current="page"]')?.scrollIntoView?.({
        block: 'nearest',
        behavior: this.motion === 'full' ? 'smooth' : 'auto',
      });
    this.indicate();
    const modal = this.floating && this.open;
    if (modal === this.modal) return;
    this.modal = modal;
    if (modal) {
      this.restore.capture();
      this.ownerDocument.addEventListener('keydown', this.onEscape);
      this.focus();
      this.trap.activate();
    } else {
      this.ownerDocument.removeEventListener('keydown', this.onEscape);
      this.trap.deactivate();
      this.restore.restore();
    }
  }

  private indicate(): void {
    const list = this.renderRoot.querySelector<HTMLElement>('.list');
    if (!list || !this.scrollIndicators) return;
    list.toggleAttribute('data-more-start', list.scrollTop > 0);
    list.toggleAttribute(
      'data-more-end',
      list.scrollTop + list.clientHeight < list.scrollHeight - 1,
    );
  }

  private onScroll(event: Event): void {
    this.indicate();
    if (this.virtual)
      this.put(
        'first',
        Math.max(
          0,
          Math.floor((event.target as HTMLElement).scrollTop / ROW_HEIGHT) - 5,
        ),
      );
  }

  // Interaction

  private proceed(item: WarSidebarItem): void {
    this.save({
      usage: {
        ...this.saved.usage,
        [item.id]: (this.saved.usage?.[item.id] ?? 0) + 1,
      },
      recent: [
        item.id,
        ...(this.saved.recent ?? []).filter((id) => id !== item.id),
      ].slice(0, 20),
    });
    if (!this.controlled && !this.currentPath && this.active !== item.id) {
      this.active = item.id;
      this.change('active-change', item.id);
    }
    if (this.floating) this.close();
  }

  private emitNavigate(item: WarSidebarItem): boolean {
    return this.emit<WarSidebarNavigateDetail>(
      'navigate',
      { id: item.id, href: item.href, item },
      { cancelable: true },
    );
  }

  private activate(event: MouseEvent, item: WarSidebarItem): void {
    if (item.disabled) {
      event.preventDefault();
      return;
    }
    // Leave modified clicks to the browser (new tab, download).
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    if (!item.href && (item.children || item.lazy)) {
      this.openParent(item);
      return;
    }
    let allowed: boolean | Promise<boolean> = true;
    try {
      if (this.beforeNavigate) allowed = this.beforeNavigate(item);
      else if (this.dirty)
        allowed =
          this.ownerDocument.defaultView?.confirm(
            this.text('sidebarUnsaved'),
          ) ?? true;
    } catch (error) {
      this.fail('before-navigate', error);
      allowed = false;
    }
    if (typeof allowed !== 'boolean') {
      event.preventDefault();
      void allowed.then(
        (yes) => {
          if (!yes || !this.emitNavigate(item)) return;
          this.proceed(item);
          const href = safeUrl(item.href);
          if (href) this.ownerDocument.defaultView?.location.assign(href);
        },
        (error: unknown) => this.fail('before-navigate', error),
      );
      return;
    }
    if (!allowed) {
      event.preventDefault();
      return;
    }
    if (!this.emitNavigate(item)) event.preventDefault();
    this.proceed(item);
  }

  private openParent(item: WarSidebarItem): void {
    if (this.rail) {
      this.toggle();
      this.setExpanded(item.id, true, false);
    } else this.setExpanded(item.id, !this.expanded.includes(item.id), false);
  }

  private links(): HTMLElement[] {
    return [
      ...this.renderRoot.querySelectorAll<HTMLElement>(
        'nav .item:not([aria-disabled="true"])',
      ),
    ];
  }

  /** Focus sequence inside the panel, including slotted header and footer controls. */
  private stops(): HTMLElement[] {
    const slotted = (name: string) => [
      ...this.querySelectorAll<HTMLElement>(
        `:scope > [slot="${name}"]:is(a[href], button), :scope > [slot="${name}"] :is(a[href], button, input, select)`,
      ),
    ];
    return [
      ...slotted('header'),
      ...this.renderRoot.querySelectorAll<HTMLElement>(
        'nav :is(a[href], button, input, select, [tabindex="0"])',
      ),
      ...slotted('footer'),
    ];
  }

  private move(id: string, step: number): void {
    const trail = pathTo(this.tree, (item) => item.id === id);
    const self = trail.at(-1);
    if (!self) return;
    const siblings = (trail.at(-2)?.children ?? this.tree).filter(
      (item) => (item.group ?? '') === (self.group ?? ''),
    );
    const at = siblings.findIndex((item) => item.id === id);
    const to = at + step;
    const other = siblings[to];
    if (!other) return;
    const order = flatten(this.tree).map((item) => item.id);
    const from = order.indexOf(id);
    order.splice(from, 1);
    order.splice(order.indexOf(other.id) + (step > 0 ? 1 : 0), 0, id);
    this.edit({ order }, id, 'reorder');
    this.say(
      this.text('sidebarMoved', { label: this.name(self), position: to + 1 }),
    );
  }

  private drop(target: string): void {
    const id = this.dragged;
    this.dragged = '';
    if (!id || id === target) return;
    const order = flatten(this.tree).map((item) => item.id);
    const from = order.indexOf(id);
    const to = order.indexOf(target);
    if (from < 0 || to < 0) return;
    order.splice(from, 1);
    order.splice(to, 0, id);
    this.edit({ order }, id, 'reorder');
  }

  private handleKey(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      if (this.ui.menuFor || this.ui.showNotifications) {
        event.preventDefault();
        const id = this.ui.menuFor;
        this.put('menuFor', '');
        this.put('showNotifications', false);
        this.focus({ id });
        return;
      }
      this.put('tipsOff', true);
      return;
    }
    const links = this.links();
    const target = event.composedPath()[0] as HTMLElement;
    const at = links.indexOf(target);
    if (at < 0) return;
    this.put('tipsOff', false);
    const id = target.dataset['id'] ?? '';
    const item = flatten(this.tree).find((entry) => entry.id === id);
    if (event.altKey && this.sortable && /^Arrow(Up|Down)$/.test(event.key)) {
      event.preventDefault();
      this.move(id, event.key === 'ArrowUp' ? -1 : 1);
      void this.updateComplete.then(() => this.focus({ id }));
      return;
    }
    if (
      item &&
      (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10'))
    ) {
      event.preventDefault();
      this.put('menuFor', id);
      return;
    }
    const rtl = this.localize.direction === 'rtl';
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    if (item && (event.key === forward || event.key === back)) {
      const parent = item.children || item.lazy;
      const isOpen = this.expanded.includes(id);
      event.preventDefault();
      if (event.key === forward) {
        if (parent && !isOpen) this.setExpanded(id, true, false);
        else if (parent) links[at + 1]?.focus();
      } else if (parent && isOpen) this.setExpanded(id, false, false);
      else {
        const above = pathTo(this.tree, (entry) => entry.id === id).at(-2);
        if (above) this.focus({ id: above.id });
      }
      return;
    }
    const next: Record<string, number> = {
      ArrowDown: (at + 1) % links.length,
      ArrowUp: (at - 1 + links.length) % links.length,
      Home: 0,
      End: links.length - 1,
    };
    let index = next[event.key];
    if (
      index === undefined &&
      event.key.length === 1 &&
      event.key !== ' ' &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey
    ) {
      const now = this.clock?.() ?? Date.now();
      this.typed = now - this.typedAt > 600 ? '' : this.typed;
      this.typed += event.key.toLocaleLowerCase(this.localize.locale);
      this.typedAt = now;
      const ordered = [...links.slice(at + 1), ...links.slice(0, at + 1)];
      const match = ordered.find((link) =>
        link
          .querySelector('.text')
          ?.textContent?.toLocaleLowerCase(this.localize.locale)
          .startsWith(this.typed),
      );
      if (match) index = links.indexOf(match);
    }
    if (index === undefined) return;
    event.preventDefault();
    links[index]?.focus();
  }

  private hover(inside: boolean): void {
    clearTimeout(this.hoverTimer);
    if (!(this.hoverExpand || this.pinnable) || this.floating) return;
    if (inside) this.put('peek', this.collapsed || !this.pinned);
    else
      this.hoverTimer = setTimeout(() => {
        this.put('peek', false);
      }, this.hoverDelay);
  }

  private setWidth(value: number): void {
    this.width = Math.round(
      Math.min(this.maxWidth, Math.max(this.minWidth, value)),
    );
    this.save({ width: this.width });
    this.change('change', '', { action: 'width', value: this.width });
  }

  /** Dragging far past the minimum collapses to the rail. */
  private dragTo(value: number): void {
    if (this.collapsible && value < this.minWidth - 40) {
      if (!this.collapsed) this.toggle();
      return;
    }
    if (this.collapsed) this.toggle();
    this.setWidth(value);
  }

  private startResize(event: PointerEvent): void {
    event.preventDefault();
    const view = this.ownerDocument.defaultView;
    if (!view) return;
    const box = this.getBoundingClientRect();
    const fromRight =
      (this.side === 'end') !== (this.localize.direction === 'rtl');
    const move = (next: PointerEvent) =>
      this.dragTo(
        fromRight ? box.right - next.clientX : next.clientX - box.left,
      );
    const stop = () => {
      view.removeEventListener('pointermove', move);
      view.removeEventListener('pointerup', stop);
    };
    view.addEventListener('pointermove', move);
    view.addEventListener('pointerup', stop);
  }

  private resizeKey(event: KeyboardEvent): void {
    const grow =
      (this.side === 'end') !== (this.localize.direction === 'rtl')
        ? 'ArrowLeft'
        : 'ArrowRight';
    const current = this.width || 256;
    const next =
      event.key === 'Home'
        ? this.minWidth
        : event.key === 'End'
          ? this.maxWidth
          : event.key === grow
            ? current + 16
            : /^Arrow(Left|Right)$/.test(event.key)
              ? current - 16
              : undefined;
    if (next === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    this.setWidth(next);
  }

  // Rendering

  private button(
    label: string,
    glyph: unknown,
    action: () => void,
    pressed?: boolean,
  ): TemplateResult {
    return html`<button
      class="tool"
      type="button"
      aria-label=${label}
      title=${label}
      aria-pressed=${pressed === undefined ? nothing : String(pressed)}
      @click=${action}
    >
      <span aria-hidden="true">${glyph}</span>
    </button>`;
  }

  private content(item: WarSidebarItem, current: boolean): unknown {
    const rail = this.rail;
    const label = this.name(item);
    if (this.itemTemplate) {
      try {
        return html`<span class="text sr">${label}</span>${this.itemTemplate(
            item,
            { active: current, collapsed: rail },
          )}`;
      } catch (error) {
        this.warnings.push(`Template failed for ${item.id}`);
        queueMicrotask(() => this.fail('item-template', error));
      }
    }
    const image = safeUrl(item.image);
    const badge = this.badge(item);
    const details = [item.description, this.details(item)]
      .filter(Boolean)
      .join(' · ');
    const locked =
      item.requires && this.permissions?.includes(item.requires) === false;
    return html`<span
        class="icon"
        part="icon"
        aria-hidden="true"
        data-color=${item.color ?? nothing}
        ><slot name=${`icon-${item.id}`}
          >${
            image
              ? html`<img
                  src=${image}
                  alt=""
                  loading="lazy"
                  ?data-avatar=${item.avatar}
                />`
              : (item.icon ?? (rail ? label.slice(0, 1) : nothing))
          }</slot
        ></span
      ><span class="body"
        ><bdi class="text" part="label"
          >${abbreviate(label, this.maxLabel, this.localize.locale)}</bdi
        >${
          details ? html`<bdi class="description">${details}</bdi>` : nothing
        }</span
      ><span class="trailing" part="badge"
        >${badge ? html`<span class="badge">${badge}</span>` : nothing}${
          item.dot
            ? html`<span
                class="dot"
                data-tone=${item.dot}
                role="img"
                aria-label=${item.dot}
              ></span>`
            : nothing
        }${
          locked
            ? html`<span role="img" aria-label=${this.text('sidebarLocked')}
                >🔒</span
              >`
            : nothing
        }${
          item.loading || this.pending.has(item.id)
            ? html`<span
                class="spin"
                role="img"
                aria-label=${this.text('sidebarLoading')}
              ></span>`
            : nothing
        }${
          item.progress === undefined
            ? nothing
            : html`<progress
                max="100"
                value=${item.progress}
                aria-label=${label}
              ></progress>`
        }</span
      >${
        rail || item.tooltip || (this.maxLabel && label.length > this.maxLabel)
          ? html`<span class="tooltip" aria-hidden="true"
              >${item.tooltip ?? label}</span
            >`
          : html`<span class="tooltip" aria-hidden="true" hidden></span>`
      }`;
  }

  private renderLink(row: Row) {
    const { item } = row;
    const current = this.isCurrent(item) && row.section !== 'recent';
    const parent = Boolean(item.children || item.lazy);
    const href = item.disabled ? undefined : safeUrl(item.href);
    const name = this.rail ? this.name(item) : nothing;
    const expands = parent && !href ? String(this.isOpen(item)) : nothing;
    const described = item.tooltip ?? nothing;
    const click = (event: MouseEvent) => this.activate(event, item);
    const content = this.content(item, current);
    const badged = Boolean(item.badge || item.dot);
    return href
      ? html`<a
          class="item"
          part="item"
          href=${href}
          data-id=${item.id}
          data-testid=${`sidebar-item-${item.id}`}
          ?data-tip=${Boolean(item.tooltip)}
          ?data-badged=${badged}
          aria-label=${name}
          aria-description=${described}
          aria-current=${current ? 'page' : nothing}
          @click=${click}
          >${content}</a
        >`
      : html`<button
          class="item"
          part="item"
          type="button"
          data-id=${item.id}
          data-testid=${`sidebar-item-${item.id}`}
          ?data-tip=${Boolean(item.tooltip)}
          ?data-badged=${badged}
          aria-label=${name}
          aria-description=${described}
          aria-current=${current ? 'page' : nothing}
          aria-expanded=${expands}
          aria-disabled=${item.disabled ? 'true' : nothing}
          @click=${click}
        >
          ${content}
        </button>`;
  }

  private extras(row: Row) {
    const { item } = row;
    const label = this.name(item);
    const actions = item.actions ?? this.itemActions;
    const favorite = this.saved.favorites?.includes(item.id) ?? false;
    const parent = Boolean(item.children || item.lazy);
    return html`${
        parent && (item.href || !this.rail)
          ? html`<button
              class="tool extra expander"
              type="button"
              aria-label=${this.text('sidebarToggleSection', { label })}
              aria-expanded=${String(this.isOpen(item))}
              @click=${() => this.openParent(item)}
            >
              <span aria-hidden="true">${this.isOpen(item) ? '▾' : '▸'}</span>
            </button>`
          : nothing
      }<span class="extra">
        ${
          this.favorites
            ? this.button(
                this.text('sidebarFavorite', { label }),
                favorite ? '★' : '☆',
                () => {
                  const list = this.saved.favorites ?? [];
                  this.edit(
                    {
                      favorites: favorite
                        ? list.filter((id) => id !== item.id)
                        : [...list, item.id],
                    },
                    item.id,
                    'favorite',
                  );
                },
                favorite,
              )
            : nothing
        }
        ${
          actions?.length
            ? this.button(this.text('sidebarActions', { label }), '⋯', () => {
                this.put('menuFor', this.ui.menuFor === item.id ? '' : item.id);
              })
            : nothing
        }
        ${
          this.editing
            ? html`${this.button(
                  this.text('sidebarMoveUp', { label }),
                  '↑',
                  () => this.move(item.id, -1),
                )}${this.button(
                  this.text('sidebarMoveDown', { label }),
                  '↓',
                  () => this.move(item.id, 1),
                )}${this.button(this.text('sidebarHide', { label }), '✕', () =>
                  this.edit(
                    { hidden: [...(this.saved.hidden ?? []), item.id] },
                    item.id,
                    'hide',
                  ),
                )}<input
                  aria-label=${this.text('sidebarRename', { label })}
                  .value=${label}
                  @change=${(event: Event) => {
                    const value = (
                      event.target as HTMLInputElement
                    ).value.trim();
                    if (value)
                      this.edit(
                        {
                          renamed: {
                            ...this.saved.renamed,
                            [item.id]: value,
                          },
                        },
                        item.id,
                        'rename',
                      );
                  }}
                />`
            : nothing
        }
      </span>`;
  }

  private renderRow(row: Row, flat: boolean): TemplateResult {
    const { item } = row;
    if (item.type === 'divider')
      return html`<li role="presentation"><hr /></li>`;
    if (item.type === 'spacer')
      return html`<li class="spacer" role="presentation"></li>`;
    const actions = item.actions ?? this.itemActions ?? [];
    const nested = !flat && item.children && this.isOpen(item);
    const real = item.children?.filter((child) => !child.type) ?? [];
    return html`<li
      aria-posinset=${row.position}
      aria-setsize=${row.size}
      aria-level=${flat ? row.depth : nothing}
      style=${flat ? `padding-inline-start:${row.depth - 1}rem` : nothing}
    >
      <div
        class="row"
        draggable=${this.sortable ? 'true' : nothing}
        @dragstart=${() => {
          this.dragged = item.id;
        }}
        @dragover=${(event: DragEvent) => {
          if (!this.dragged) return;
          event.preventDefault();
          (event.currentTarget as HTMLElement).classList.add('drop');
        }}
        @dragleave=${(event: DragEvent) =>
          (event.currentTarget as HTMLElement).classList.remove('drop')}
        @drop=${(event: DragEvent) => {
          event.preventDefault();
          (event.currentTarget as HTMLElement).classList.remove('drop');
          this.drop(item.id);
        }}
        @contextmenu=${(event: MouseEvent) => {
          if (!actions.length) return;
          event.preventDefault();
          this.put('menuFor', item.id);
        }}
      >
        ${this.renderLink(row)}${this.extras(row)}
      </div>
      ${
        this.ui.menuFor === item.id
          ? html`<div class="menu" role="group">
              ${actions.map(
                (action) =>
                  html`<button
                    class="tool"
                    type="button"
                    @click=${() => {
                      this.put('menuFor', '');
                      this.change('action', item.id, { action: action.id });
                      this.focus({ id: item.id });
                    }}
                  >
                    ${action.label}
                  </button>`,
              )}
            </div>`
          : nothing
      }
      ${
        item.error || this.failed.has(item.id)
          ? html`<div class="state extra" role="alert">
              ${item.error ?? ''}
              <button
                class="tool"
                type="button"
                @click=${() => {
                  this.change('retry', item.id);
                  if (this.failed.has(item.id)) void this.loadInto(item);
                }}
              >
                ${this.text('sidebarRetry')}
              </button>
            </div>`
          : nothing
      }
      ${
        nested
          ? html`<ul>
              ${(item.children ?? []).map((child) =>
                this.renderRow(
                  {
                    item: child,
                    depth: row.depth + 1,
                    section: row.section,
                    position: real.indexOf(child) + 1,
                    size: real.length,
                  },
                  false,
                ),
              )}
            </ul>`
          : nothing
      }
    </li>`;
  }

  private renderSections(sections: Section[]) {
    if (this.virtual) {
      const height =
        this.renderRoot.querySelector('.list')?.clientHeight || 440;
      const count = Math.ceil(height / ROW_HEIGHT) + 10;
      const rows = this.visibleRows.slice(this.ui.first, this.ui.first + count);
      const after = this.visibleRows.length - this.ui.first - rows.length;
      return html`<ul>
        <li
          role="presentation"
          style=${`height:${this.ui.first * ROW_HEIGHT}px`}
        ></li>
        ${rows.map((row) => this.renderRow(row, true))}
        <li role="presentation" style=${`height:${after * ROW_HEIGHT}px`}></li>
      </ul>`;
    }
    return sections.map((section, index) => {
      const closed = this.saved.closedGroups?.includes(section.key) ?? false;
      const id = `g-${index}`;
      const real = section.items.filter((item) => !item.type);
      return html`${
          section.title
            ? html`<div class="heading" part="heading" id=${id}>
                ${
                  this.collapsibleGroups
                    ? html`<button
                        class="tool"
                        type="button"
                        aria-expanded=${String(!closed)}
                        @click=${() => {
                          const list = this.saved.closedGroups ?? [];
                          this.save({
                            closedGroups: closed
                              ? list.filter((key) => key !== section.key)
                              : [...list, section.key],
                          });
                          this.change('expand', section.key, {
                            expanded: closed,
                          });
                        }}
                      >
                        ${section.title}
                      </button>`
                    : section.title
                }
                ${
                  section.key === 'recent'
                    ? this.button(this.text('sidebarClearRecent'), '✕', () =>
                        this.edit({ recent: [] }, '', 'clear-recent'),
                      )
                    : nothing
                }
              </div>`
            : nothing
        }
        <ul
          part="section"
          aria-labelledby=${section.title ? id : nothing}
          ?hidden=${closed}
        >
          ${section.items.map((item) =>
            this.renderRow(
              {
                item,
                depth: 1,
                section: section.key,
                position: real.indexOf(item) + 1,
                size: real.length,
              },
              false,
            ),
          )}
        </ul>`;
    });
  }

  private renderTools() {
    const tags = this.tagFilter
      ? [...new Set(flatten(this.tree).flatMap((item) => item.tags ?? []))]
      : [];
    return html`<div class="tools">
      ${
        this.workspaces
          ? html`<select
              aria-label=${this.text('sidebarWorkspace')}
              @change=${(event: Event) => {
                const select = event.target as HTMLSelectElement;
                if (select.value === '+') {
                  select.value = this.workspace;
                  this.change('action', '', { action: 'create-workspace' });
                  return;
                }
                this.workspace = select.value;
                this.change('action', select.value, { action: 'workspace' });
              }}
            >
              ${this.workspaces.map(
                (space) =>
                  html`<option
                    value=${space.id}
                    ?selected=${space.id === this.workspace}
                  >
                    ${space.icon ?? ''} ${space.label}
                  </option>`,
              )}
              <option value="+">${this.text('sidebarCreateWorkspace')}</option>
            </select>`
          : nothing
      }
      ${
        this.searchable
          ? html`<input
              type="search"
              part="search"
              aria-label=${this.text('sidebarSearch')}
              placeholder=${this.text('sidebarSearch')}
              .value=${this.query}
              @input=${(event: Event) => {
                this.query = (event.target as HTMLInputElement).value;
                this.put('first', 0);
              }}
            />`
          : nothing
      }
      ${
        tags.length
          ? html`<div role="group" aria-label=${this.text('sidebarTags')}>
              ${tags.map(
                (tag) =>
                  html`<button
                    class="tool"
                    type="button"
                    aria-pressed=${String(this.tag === tag)}
                    @click=${() => {
                      this.tag = this.tag === tag ? '' : tag;
                    }}
                  >
                    ${tag}
                    (${this.number(
                      flatten(this.tree).filter((item) =>
                        item.tags?.includes(tag),
                      ).length,
                    )})
                  </button>`,
              )}
            </div>`
          : nothing
      }
    </div>`;
  }

  private renderBar() {
    const unread = (this.notifications ?? []).filter(
      (note) => !note.read && !this.saved.read?.includes(note.id),
    ).length;
    return html`<div class="bar">
      ${(this.quickActions ?? []).map((action) =>
        this.button(
          action.shortcut
            ? `${action.label} (${action.shortcut})`
            : action.label,
          action.icon ?? action.label.slice(0, 1),
          () => this.change('action', action.id, { action: 'quick' }),
        ),
      )}
      ${
        this.notifications
          ? this.button(
              `${this.text('sidebarNotifications')} (${this.number(unread)})`,
              `🔔${unread ? this.number(unread) : ''}`,
              () => {
                this.put('showNotifications', !this.ui.showNotifications);
              },
            )
          : nothing
      }
      ${
        safeUrl(this.helpHref)
          ? html`<a
              class="tool"
              href=${this.helpHref}
              aria-label=${this.text('sidebarHelp')}
              >?</a
            >`
          : nothing
      }
      ${
        this.customizable && !this.rail
          ? html`${this.button(
              this.text('sidebarEdit'),
              '✎',
              () => {
                this.editing = !this.editing;
              },
              this.editing,
            )}${
              this.editing
                ? html`${this.button(this.text('sidebarUndo'), '↶', () =>
                    this.undo(),
                  )}${this.button(this.text('sidebarReset'), '⟲', () =>
                    this.reset(),
                  )}`
                : nothing
            }`
          : nothing
      }
      ${
        this.pinnable && !this.floating
          ? this.button(
              this.text('sidebarPin'),
              '📌',
              () => {
                this.pinned = !this.pinned;
                this.save({ pinned: this.pinned });
                this.notify();
              },
              this.pinned,
            )
          : nothing
      }
      ${
        this.floating
          ? this.button(this.text('sidebarClose'), '✕', () => this.close())
          : this.closable
            ? this.button(this.text('sidebarClose'), '✕', () => {
                this.closed = true;
                this.notify();
                void this.updateComplete.then(() =>
                  this.renderRoot
                    .querySelector<HTMLElement>('.reopen')
                    ?.focus(),
                );
              })
            : nothing
      }
    </div>`;
  }

  private renderNotifications() {
    if (!this.ui.showNotifications) return nothing;
    const notes = this.notifications ?? [];
    return html`<div class="panel extra">
      <ul>
        ${notes.map((note) => {
          const read = note.read || this.saved.read?.includes(note.id);
          const text = read ? note.text : html`<strong>${note.text}</strong>`;
          return html`<li>
            ${
              safeUrl(note.href)
                ? html`<a href=${note.href ?? ''}>${text}</a>`
                : text
            }
          </li>`;
        })}
      </ul>
      <button
        class="tool"
        type="button"
        @click=${() => {
          this.save({ read: notes.map((note) => note.id) });
          this.change('action', '', { action: 'notifications-read' });
        }}
      >
        ${this.text('sidebarMarkRead')}
      </button>
    </div>`;
  }

  private renderHint() {
    const step = this.tour?.[this.ui.tourStep];
    if (!step || this.saved.tourSeen) return nothing;
    const done = () => this.save({ tourSeen: true });
    const target = flatten(this.tree).find((item) => item.id === step.item);
    return html`<div class="panel extra hint" role="note">
      <strong>${target ? this.name(target) : ''}</strong>
      <p>${step.text}</p>
      <button
        class="tool"
        type="button"
        @click=${() => {
          if (this.ui.tourStep + 1 >= (this.tour?.length ?? 0)) done();
          else this.put('tourStep', this.ui.tourStep + 1);
        }}
      >
        ${this.text('sidebarNext')}
      </button>
      <button class="tool" type="button" @click=${done}>
        ${this.text('sidebarSkip')}
      </button>
    </div>`;
  }

  private renderBody(sections: Section[]) {
    if (this.loading)
      return html`<div class="state" role="status">
        <slot name="loading">${this.text('sidebarLoading')}</slot>
      </div>`;
    if (this.error)
      return html`<div class="state" role="alert">
        <slot name="error">${this.error}</slot>
        <button
          class="tool"
          type="button"
          @click=${() => this.change('retry', '')}
        >
          ${this.text('sidebarRetry')}
        </button>
      </div>`;
    if (!sections.length)
      return html`<div class="state" role="status">
        ${
          this.query || this.tag
            ? this.text('sidebarNoResults')
            : html`<slot name="empty">${this.text('sidebarEmpty')}</slot>`
        }
      </div>`;
    return this.renderSections(sections);
  }

  override render() {
    const sections = this.sections();
    this.visibleRows = this.rows(sections);
    const floating = this.floating;
    const rail = this.rail;
    const bottom = this.ui.narrow && this.mobileMode === 'bottom';
    const toggle = this.text(
      this.collapsed ? 'sidebarExpand' : 'sidebarCollapse',
    );
    const width =
      this.width && !rail ? `--war-sidebar-width:${this.width}px;` : '';
    return html`
      ${
        floating && this.open
          ? html`<div
              class="backdrop"
              part="backdrop"
              aria-hidden="true"
              @click=${() => this.close()}
            ></div>`
          : nothing
      }
      ${
        (this.closed && !floating) ||
        (this.overlay && this.closable && !this.open)
          ? html`<button
              class="tool reopen"
              type="button"
              aria-label=${this.text('sidebarOpen')}
              @click=${() => this.toggle()}
            >
              <span aria-hidden="true">☰</span>
            </button>`
          : nothing
      }
      <nav
        part="panel"
        aria-label=${this.label || this.text('sidebarLabel')}
        aria-busy=${this.loading ? 'true' : nothing}
        style=${`${width}--_duration:${this.duration}ms`}
        ?data-collapsed=${rail}
        ?data-peek=${this.ui.peek && !floating}
        ?data-overlay=${floating}
        ?data-open=${this.open}
        ?data-closed=${this.closed && !floating}
        ?data-tips-off=${this.ui.tipsOff}
        @keydown=${(event: KeyboardEvent) => this.handleKey(event)}
        @pointerenter=${() => this.hover(true)}
        @pointerleave=${() => {
          this.put('tipsOff', false);
          this.hover(false);
        }}
        @focusin=${() => this.hover(true)}
        @focusout=${() => this.hover(false)}
      >
        <slot name="header"></slot>
        ${
          this.workspaces || this.searchable || this.tagFilter
            ? this.renderTools()
            : nothing
        }
        ${
          this.quickActions ||
          this.notifications ||
          this.helpHref ||
          this.customizable ||
          this.pinnable ||
          this.closable
            ? this.renderBar()
            : nothing
        }
        ${this.renderNotifications()}${this.renderHint()}
        <div class="list" @scroll=${(event: Event) => this.onScroll(event)}>
          ${this.renderBody(sections)}
        </div>
        ${
          this.promoDismissible && this.saved.promoDismissed
            ? nothing
            : html`<div class="extra">
                <slot name="promo"></slot>${
                  this.promoDismissible &&
                  this.querySelector(':scope > [slot="promo"]')
                    ? this.button(this.text('sidebarDismiss'), '✕', () =>
                        this.save({ promoDismissed: true }),
                      )
                    : nothing
                }
              </div>`
        }
        <slot name="footer"></slot>
        ${
          this.collapsible && !floating
            ? html`<button
                class="item toggle"
                part="toggle"
                type="button"
                aria-label=${toggle}
                aria-expanded=${this.collapsed ? 'false' : 'true'}
                aria-keyshortcuts=${
                  this.shortcut.replace(/mod/i, 'Control') || nothing
                }
                title=${this.shortcut ? `${toggle} (${this.shortcut})` : toggle}
                @click=${() => this.toggle()}
              >
                <span aria-hidden="true"
                  >${
                    this.collapsed !==
                    ((this.side === 'end') !==
                      (this.localize.direction === 'rtl'))
                      ? '»'
                      : '«'
                  }</span
                >
              </button>`
            : nothing
        }
        ${
          this.resizable && !floating
            ? html`<div
                class="handle"
                role="separator"
                tabindex="0"
                aria-orientation="vertical"
                aria-label=${this.text('sidebarResize')}
                aria-valuenow=${this.width || 256}
                aria-valuemin=${this.minWidth}
                aria-valuemax=${this.maxWidth}
                @pointerdown=${(event: PointerEvent) => this.startResize(event)}
                @dblclick=${() => {
                  this.width = 0;
                  this.save({ width: 0 });
                }}
                @keydown=${(event: KeyboardEvent) => this.resizeKey(event)}
              ></div>`
            : nothing
        }
      </nav>
      ${
        bottom
          ? html`<div class="bottom">
              ${this.tree
                .filter((item) => !item.type)
                .slice(0, 4)
                .map((item) =>
                  this.renderLink({
                    item,
                    depth: 1,
                    section: 'bottom',
                    position: 0,
                    size: 0,
                  }),
                )}
              <button
                class="item"
                type="button"
                aria-expanded=${String(this.open)}
                @click=${() => this.toggle()}
              >
                <span aria-hidden="true">☰</span>${this.text('sidebarMore')}
              </button>
            </div>`
          : nothing
      }
      <div class="sr" aria-live=${this.announce} role="status">
        ${this.ui.announcement}
      </div>
      ${
        this.textAlternative
          ? html`<p class="sr alternative">${this.describe()}</p>`
          : nothing
      }
    `;
  }
}

defineWarElement('sidebar', WarSidebar);
