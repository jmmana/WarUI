import { AppBarBaseApi } from './app-bar-base-api.js';
import { count, spy } from './app-bar-lifecycle.js';
import { heading } from './app-bar-render-start.js';
import type { PropertyDeclarations } from 'lit';

/** Propiedades reactivas de superficie, posición, comportamiento de scroll y diseño de `WarAppBar`. */
export class AppBarBaseLayoutProperties extends AppBarBaseApi {
  static override properties: PropertyDeclarations = {
    position: { reflect: true },
    variant: {},
    surface: {},
    density: {},
    navVariant: { attribute: 'nav-variant' },
    divider: {},
    elevation: {},
    elevateOnScroll: { type: Boolean, attribute: 'elevate-on-scroll' },
    glassOnScroll: { type: Boolean, attribute: 'glass-on-scroll' },
    scrollThreshold: { type: Number, attribute: 'scroll-threshold' },
    hideOnScroll: { type: Boolean, attribute: 'hide-on-scroll' },
    hideThreshold: { type: Number, attribute: 'hide-threshold' },
    scrollTarget: { attribute: 'scroll-target' },
    showScrollProgress: { type: Boolean, attribute: 'show-scroll-progress' },
    scrollSpy: { type: Boolean, attribute: 'scroll-spy' },
    scrollSpyOffset: { type: Number, attribute: 'scroll-spy-offset' },
    syncScrollPadding: { type: Boolean, attribute: 'sync-scroll-padding' },
    selectionMode: { type: Boolean, attribute: 'selection-mode' },
    selectedCount: { type: Number, attribute: 'selected-count' },
    bottomLayout: { attribute: 'bottom-layout' },
    hideOnKeyboard: { type: Boolean, attribute: 'hide-on-keyboard' },
    stackOrder: { type: Number, attribute: 'stack-order' },
    brandTitle: { attribute: 'brand-title' },
    brandHref: { attribute: 'brand-href' },
    brandLogoSrc: { attribute: 'brand-logo-src' },
    brandBadge: { attribute: 'brand-badge' },
    showBackButton: { type: Boolean, attribute: 'show-back-button' },
    backHref: { attribute: 'back-href' },
    backLabel: { attribute: 'back-label' },
    pageTitle: { attribute: 'page-title' },
    pageSubtitle: { attribute: 'page-subtitle' },
    headingLevel: { type: Number, attribute: 'heading-level' },
  };

  declare position: 'static' | 'sticky' | 'fixed' | 'floating' | 'bottom';

  declare variant: 'standard' | 'compact' | 'prominent';

  declare surface:
    'solid' | 'bordered' | 'elevated' | 'glass' | 'transparent' | 'brand';

  declare density: 'compact' | 'comfortable' | 'spacious';

  declare navVariant: 'underline' | 'pill' | 'segment' | 'subtle';

  declare divider: 'none' | 'hairline' | 'strong';

  declare elevation: 'none' | 'raised';

  declare elevateOnScroll: boolean;

  declare glassOnScroll: boolean;

  declare scrollThreshold: number;

  declare hideOnScroll: boolean;

  declare hideThreshold: number;

  /** Selector of the scrolling element; the window when empty. */
  declare scrollTarget: string;

  declare showScrollProgress: boolean;

  declare scrollSpy: boolean;

  declare scrollSpyOffset: number;

  declare syncScrollPadding: boolean;

  declare selectionMode: boolean;

  declare selectedCount: number;

  declare bottomLayout: 'zones' | 'even';

  declare hideOnKeyboard: boolean;

  /** Fixed and sticky bars with a higher order sit below lower ones. */
  declare stackOrder: number;

  declare brandTitle: string;

  declare brandHref: string;

  declare brandLogoSrc: string;

  declare brandBadge: string;

  declare showBackButton: boolean;

  declare backHref: string;

  declare backLabel: string;

  declare pageTitle: string;

  declare pageSubtitle: string;

  declare headingLevel: number;
}
