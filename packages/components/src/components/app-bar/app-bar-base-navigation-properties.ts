import { AppBarBaseLayoutProperties } from './app-bar-base-layout-properties.js';
import type { WarMenuBarItem } from '../menu-bar/war-menu-bar.js';
import type { WarAppBarEntry, WarAppBarAction, WarAppBarCrumb, WarAppBarUser } from './app-bar-types.js';
import type { PropertyDeclarations } from 'lit';

/** Propiedades reactivas de marca, navegación, migas de pan, títulos y búsqueda de `WarAppBar`. */
export class AppBarBaseNavigationProperties extends AppBarBaseLayoutProperties {
  static override properties: PropertyDeclarations = {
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
  };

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
}
