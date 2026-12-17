import { type WarSidebarAction, type WarSidebarItem } from './sidebar-model.js';
import { type PropertyDeclarations } from 'lit';
import { SidebarLayoutPropertiesBase } from './sidebar-base-layout-properties.js';

/** Declares the appearance, search, workspace and action properties of the sidebar. */
export class SidebarFeaturePropertiesBase extends SidebarLayoutPropertiesBase {
  static override properties: PropertyDeclarations = {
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
  };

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

  constructor() {
    super();

  }
}
