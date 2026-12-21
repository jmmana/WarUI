import type { PropertyDeclarations } from 'lit';
import { type WarBreadcrumbItem, type WarBreadcrumbNavigation } from './breadcrumb-types.js';
import { BreadcrumbDataPropertiesBase } from './breadcrumb-base-data-properties.js';

/** Declares the target, router, prefetch, section, editing, menu and structured data properties of the breadcrumb. */
export class BreadcrumbNavigationPropertiesBase extends BreadcrumbDataPropertiesBase {
  static override properties: PropertyDeclarations = {
    containerWidth: { type: Number, attribute: 'container-width' },
    router: { attribute: false },
    interceptLinks: { type: Boolean, attribute: 'intercept-links' },
    target: { type: String },
    openInNewTab: { type: Boolean, attribute: 'open-in-new-tab' },
    autoCurrent: { type: Boolean, attribute: 'auto-current' },
    matchMode: { type: String, attribute: 'match-mode' },
    address: { type: String },
    upShortcut: { type: Boolean, attribute: 'up-shortcut' },
    beforeNavigate: { attribute: false },
    guardPending: { type: Boolean, attribute: 'guard-pending', reflect: true },
    syncHistory: { type: Boolean, attribute: 'sync-history' },
    prefetch: { type: Boolean },
    prefetchDelay: { type: Number, attribute: 'prefetch-delay' },
    externalIcon: { type: Boolean, attribute: 'external-icon' },
    sectionTrail: { type: Boolean, attribute: 'section-trail' },
    scrollOffset: { type: Number, attribute: 'scroll-offset' },
    scrollBehavior: { type: String, attribute: 'scroll-behavior' },
    scrollContainer: { attribute: false },
    siblingsMenu: { type: Boolean, attribute: 'siblings-menu' },
    childrenMenu: { type: Boolean, attribute: 'children-menu' },
    menuSearch: { type: Boolean, attribute: 'menu-search' },
    searchPlaceholder: { type: String, attribute: 'search-placeholder' },
    loadItems: { attribute: false },
    editable: { type: Boolean, reflect: true },
    pathSeparator: { type: String, attribute: 'path-separator' },
    suggest: { attribute: false },
    suggestions: { type: Array },
    copyButton: { type: Boolean, attribute: 'copy-button' },
    copyFormat: { type: String, attribute: 'copy-format' },
    dropTarget: { type: Boolean, attribute: 'drop-target' },
    acceptTypes: { type: Array, attribute: 'accept-types' },
    contextMenu: { type: Boolean, attribute: 'context-menu' },
    menuItems: { type: Array },
    favorites: { type: Array },
    favoriteButton: { type: Boolean, attribute: 'favorite-button' },
    splitItems: { type: Boolean, attribute: 'split-items' },
    shortcuts: { type: Boolean },
    shortcutHelp: { type: Boolean, attribute: 'shortcut-help' },
    structuredData: { type: Boolean, attribute: 'structured-data' },
    jsonLd: { type: Boolean, attribute: 'json-ld' },
    syncTitle: { type: Boolean, attribute: 'sync-title' },
    titleTemplate: { type: String, attribute: 'title-template' },
  };

  /** Width in pixels used instead of the measured one (demos and tests). */
  declare containerWidth: number;

  /** Called with the destination of a plain click instead of following the link. */
  declare router:
    ((href: string | undefined, item: WarBreadcrumbItem) => void) | undefined;

  declare interceptLinks: boolean;

  /** Default `target` of the links; items can override it. */
  declare target: string;

  declare openInNewTab: boolean;

  /** Marks the step that matches `address` as the current page. */
  declare autoCurrent: boolean;

  declare matchMode: 'exact' | 'prefix' | 'path';

  declare address: string;

  declare upShortcut: boolean;

  /** Runs before a navigation; return false (or reject) to stop it. */
  declare beforeNavigate:
    | ((detail: WarBreadcrumbNavigation) => boolean | Promise<boolean>)
    | undefined;

  declare guardPending: boolean;

  declare syncHistory: boolean;

  declare prefetch: boolean;

  declare prefetchDelay: number;

  declare externalIcon: boolean;

  declare sectionTrail: boolean;

  declare scrollOffset: number;

  declare scrollBehavior: 'auto' | 'smooth';

  declare scrollContainer: HTMLElement | null | undefined;

  declare siblingsMenu: boolean;

  declare childrenMenu: boolean;

  declare menuSearch: boolean;

  declare searchPlaceholder: string;

  /** Loads the entries of a menu on demand. */
  declare loadItems:
    | ((
        item: WarBreadcrumbItem,
        index: number,
        kind: 'siblings' | 'children',
      ) => Promise<WarBreadcrumbItem[]>)
    | undefined;

  declare editable: boolean;

  declare pathSeparator: string;

  /** Returns completions for the text being typed in path editing. */
  declare suggest: ((text: string) => string[] | Promise<string[]>) | undefined;

  declare suggestions: readonly string[];

  declare copyButton: boolean;

  declare copyFormat: 'text' | 'url' | 'markdown';

  declare dropTarget: boolean;

  declare acceptTypes: readonly string[];

  declare contextMenu: boolean;

  declare menuItems: readonly { id: string; label: string }[];

  declare favorites: readonly { label: string; href?: string }[];

  declare favoriteButton: boolean;

  declare splitItems: boolean;

  declare shortcuts: boolean;

  declare shortcutHelp: boolean;

  declare structuredData: boolean;

  /** Keeps a schema.org JSON-LD script in the element's light DOM. */
  declare jsonLd: boolean;

  declare syncTitle: boolean;

  /** `{current}` and `{trail}` are replaced; the trail is listed from the current step outward. */
  declare titleTemplate: string;

  constructor() {
    super();
    this.containerWidth = 0;
    this.interceptLinks = false;
    this.target = '';
    this.openInNewTab = false;
    this.autoCurrent = false;
    this.matchMode = 'exact';
    this.address = '';
    this.upShortcut = false;
    this.guardPending = false;
    this.syncHistory = false;
    this.prefetch = false;
    this.prefetchDelay = 150;
    this.externalIcon = false;
    this.sectionTrail = false;
    this.scrollOffset = 0;
    this.scrollBehavior = 'auto';
    this.siblingsMenu = false;
    this.childrenMenu = false;
    this.menuSearch = false;
    this.searchPlaceholder = '';
    this.editable = false;
    this.pathSeparator = '/';
    this.suggestions = [];
    this.copyButton = false;
    this.copyFormat = 'text';
    this.dropTarget = false;
    this.acceptTypes = [];
    this.contextMenu = false;
    this.menuItems = [];
    this.favorites = [];
    this.favoriteButton = false;
    this.splitItems = false;
    this.shortcuts = false;
    this.shortcutHelp = false;
    this.structuredData = false;
    this.jsonLd = false;
    this.syncTitle = false;
    this.titleTemplate = '{trail}';
  }
}
