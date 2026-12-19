import { SidebarLayoutPropertiesBase } from './sidebar-base-layout-properties.js';
import { SidebarFeaturePropertiesBase } from './sidebar-base-feature-properties.js';
import { SidebarLocalePropertiesBase } from './sidebar-base-locale-properties.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { type WarSidebarItem } from './sidebar-model.js';
import { sidebarStyles } from './sidebar-styles.js';
import { en as sidebarEnglish } from '@warlockcode/warui-core/i18n/messages/sidebar';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import type { WarSidebarNavigateDetail, WarSidebarToggleDetail, WarSidebarChangeDetail, WarSidebarSnapshot } from './sidebar-types.js';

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
export class WarSidebar extends SidebarLocalePropertiesBase {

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
    ...SidebarLayoutPropertiesBase.properties,
    ...SidebarFeaturePropertiesBase.properties,
    ...SidebarLocalePropertiesBase.properties,
  };

  static override styles = [WarElement.styles, sidebarStyles];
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
}

defineWarElement('sidebar', WarSidebar);
