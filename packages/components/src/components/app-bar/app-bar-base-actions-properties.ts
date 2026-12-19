import { AppBarBaseNavigationProperties } from './app-bar-base-navigation-properties.js';
import type { WarAppBarEntry } from './app-bar-types.js';
import { asBoolean } from './app-bar-constants.js';
import './app-bar-lifecycle.js';
import './app-bar-state.js';
import type { PropertyDeclarations } from 'lit';

/** Propiedades reactivas de acciones, notificaciones, aplicaciones, cuenta, tema y selección de `WarAppBar`. */
export class AppBarBaseActionsProperties extends AppBarBaseNavigationProperties {
  static override properties: PropertyDeclarations = {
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

  declare private constructed: boolean;
}
