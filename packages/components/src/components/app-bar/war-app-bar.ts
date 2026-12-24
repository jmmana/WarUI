import type { CSSResultGroup } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import '../dropdown/war-dropdown.js';
import '../menu-bar/war-menu-bar.js';
import '../popover/war-popover.js';
import { appBarStyles } from './app-bar-styles.js';
import { en as appBarEnglish } from '@warlockcode/warui-core/i18n/messages/app-bar';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import { getAppBarHost } from './app-bar-host.js';
import './app-bar-state.js';
import type { PropertyDeclarations } from 'lit';
import { AppBarBaseLayoutProperties } from './app-bar-base-layout-properties.js';
import { AppBarBaseNavigationProperties } from './app-bar-base-navigation-properties.js';
import { AppBarBaseActionsProperties } from './app-bar-base-actions-properties.js';

export type { WarAppBarEntry, WarAppBarAction, WarAppBarCrumb, WarAppBarUser, WarAppBarState } from './app-bar-types.js';

registerMessages('app-bar', 'en', appBarEnglish);

const APP_BAR_DEFAULTS = {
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
      isScrolled: false,
      isAway: false,
      progress: 0,
      isNarrow: false,
      isDrawer: false,
      isSearching: false,
      cursor: -1,
      isDismissed: false,
      active: '',
    } satisfies Partial<Record<string, unknown>>;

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
export class WarAppBar extends AppBarBaseActionsProperties {
  static override properties: PropertyDeclarations = {
    ...AppBarBaseLayoutProperties.properties,
    ...AppBarBaseNavigationProperties.properties,
    ...AppBarBaseActionsProperties.properties,
  };

  /** Loaded when its properties are set; `full` loads all. */
  static override features = defineFeatures({
    crumbs: {
      props: { breadcrumbs: undefined },
      load: () => import('./features/crumbs.js'),
    },
    aids: {
      props: {
        scrollSpy: false,
        syncScrollPadding: false,
        toolbarNavigation: false,
      },
      load: () => import('./features/aids.js'),
    },
    // Loaded on connect by a bar inside `<war-ui-config>` (app-bar-config).
    provider: { props: [], load: () => import('./features/provider.js') },
  });

  static override styles: CSSResultGroup = [WarElement.styles, appBarStyles];

  constructor() {
    super();
    Object.assign(this, APP_BAR_DEFAULTS);
    getAppBarHost(this).isConstructed = true;
  }
}

defineWarElement('app-bar', WarAppBar);
