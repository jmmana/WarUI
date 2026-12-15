import {
  css,
  html,
  nothing,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import '../tooltip/war-tooltip.js';
import {
  hierarchyTrail,
  urlTrail,
  type WarBreadcrumbNode,
} from './breadcrumb-path.js';
import { collapseTrail, limitForWidth } from './breadcrumb-collapse.js';
import {
  filterEntries,
  formatPath,
  highlight,
  shortcutHelp,
} from './breadcrumb-menu.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { keyed } from 'lit/directives/keyed.js';
import {
  addVisit,
  applyPermissions,
  buildJsonLd,
  fileSeparator,
  filesystemTrail,
  formatTitle,
  loadTrail,
  pickPath,
  runAdapter,
  saveTrail,
  stepsTrail,
} from './breadcrumb-data.js';
import { safeHref } from '../icon-button/icon-sanitizer.js';
import {
  BREADCRUMB_TOKENS,
  DENSITY_TOKENS,
  THEME_VERSION,
  adoptTrail,
  cleanTokens,
  detectDir,
  formatMessage,
  formatNumber,
  generateTheme,
  lookupLocale,
  mirrorSeparator,
  parseTheme,
  readableSegment,
  routesTrail,
  sortEntries,
  staticTrailHtml,
} from './breadcrumb-extras.js';
import { en as breadcrumbEnglish } from '@warlockcode/warui-core/i18n/messages/breadcrumb';
import { registerMessages } from '../../base/messages.js';

registerMessages('breadcrumb', 'en', breadcrumbEnglish);

export type WarBreadcrumbTemplateResult = TemplateResult;

/** What a navigation is about to do. */
export interface WarBreadcrumbNavigation {
  item: WarBreadcrumbItem;
  index: number;
  href: string | undefined;
}

/** One step in a breadcrumb path, from its root to its current page. */
export interface WarBreadcrumbItem {
  label: string;
  href?: string;
  target?: string;
  rel?: string;
  current?: boolean;
  disabled?: boolean;
  disabledReason?: string;
  icon?: string | Node;
  iconPosition?: 'before' | 'after';
  iconOnly?: boolean;
  shortLabel?: string;
  priority?: number;
  permission?: string;
  siblings?: WarBreadcrumbItem[];
  children?: WarBreadcrumbItem[];
  pinned?: boolean;
  id?: string;
  title?: string;
  tooltip?: string;
  truncate?: boolean;
  badge?: string | number;
  badgeColor?: 'neutral' | 'info' | 'success' | 'warning' | 'danger';
  hideZeroBadge?: boolean;
}

/**
 * An ordered navigation trail.
 * @tag war-breadcrumb
 * @csspart navigation - The navigation landmark.
 * @csspart list - The ordered path.
 * @csspart item - An individual step.
 * @csspart link - A linked step.
 * @csspart label - A step without a link.
 */
export class WarBreadcrumb extends WarElement {
  static override properties = {
    items: { type: Array },
    fromUrl: { type: String, attribute: 'from-url' },
    segmentLabels: { type: Object, attribute: 'segment-labels' },
    labelFormatter: { attribute: false },
    tree: { type: Array },
    currentId: { type: String, attribute: 'current-id' },
    idField: { type: String, attribute: 'id-field' },
    parentField: { type: String, attribute: 'parent-field' },
    tooltipDelay: { type: Number, attribute: 'tooltip-delay' },
    itemTemplate: { attribute: false },
    labelResolver: { attribute: false },
    placeholder: { type: String },
    currentIndex: { type: Number, attribute: 'current-index' },
    linkCurrent: { type: Boolean, attribute: 'link-current' },
    root: { type: String },
    rootLabel: { type: String, attribute: 'root-label' },
    rootHref: { type: String, attribute: 'root-href' },
    hideRootAtFirstLevel: {
      type: Boolean,
      attribute: 'hide-root-at-first-level',
    },
    separator: { type: String },
    separatorTemplate: { attribute: false },
    trailingSeparator: { type: Boolean, attribute: 'trailing-separator' },
    size: { type: String, reflect: true },
    itemMaxWidth: { type: String, attribute: 'item-max-width' },
    currentMaxWidth: { type: String, attribute: 'current-max-width' },
    variant: { type: String, reflect: true },
    currentStyle: { type: String, attribute: 'current-style', reflect: true },
    gap: { type: String },
    density: { type: String, reflect: true },
    wrap: {
      reflect: true,
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: boolean) => (value ? 'true' : 'false'),
      },
    },
    lineGap: { type: String, attribute: 'line-gap' },
    surface: { type: String, reflect: true },
    bordered: { type: Boolean, reflect: true },
    sticky: { type: Boolean, reflect: true },
    stickyOffset: { type: String, attribute: 'sticky-offset' },
    labelMode: { type: String, attribute: 'label-mode', reflect: true },
    maxItems: { type: Number, attribute: 'max-items' },
    collapse: {
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: boolean) => (value ? 'true' : 'false'),
      },
    },
    itemsBeforeCollapse: { type: Number, attribute: 'items-before-collapse' },
    itemsAfterCollapse: { type: Number, attribute: 'items-after-collapse' },
    expanded: { type: Boolean, reflect: true },
    overflowMode: { type: String, attribute: 'overflow-mode', reflect: true },
    menuPlacement: { type: String, attribute: 'menu-placement' },
    responsive: { type: Boolean },
    characterBudget: { type: Number, attribute: 'character-budget' },
    mobileMode: { type: String, attribute: 'mobile-mode' },
    breakpoint: { type: Number },
    animated: { type: Boolean, attribute: 'animate', reflect: true },
    animationDuration: { type: Number, attribute: 'animation-duration' },
    previewHidden: { type: Boolean, attribute: 'preview-hidden' },
    previewDelay: { type: Number, attribute: 'preview-delay' },
    maxItemsByBreakpoint: {
      type: Object,
      attribute: 'max-items-by-breakpoint',
    },
    scrollToCurrent: { type: Boolean, attribute: 'scroll-to-current' },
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
    titleSeparator: { type: String, attribute: 'title-separator' },
    trailType: { type: String, attribute: 'trail-type', reflect: true },
    historyLimit: { type: Number, attribute: 'history-limit' },
    paths: { attribute: false },
    pathStrategy: { type: String, attribute: 'path-strategy' },
    canonical: { type: String },
    entryPath: { type: String, attribute: 'entry-path' },
    mode: { type: String, reflect: true },
    rootStyle: { type: String, attribute: 'root-style' },
    allowJump: { type: Boolean, attribute: 'allow-jump' },
    linkGroup: { type: String, attribute: 'link-group' },
    syncSelection: { type: Boolean, attribute: 'sync-selection' },
    hooks: { attribute: false },
    interaction: { type: Boolean },
    transition: { type: String, reflect: true },
    transitionDuration: { type: Number, attribute: 'transition-duration' },
    adapter: { attribute: 'adapter' },
    data: { attribute: false },
    canAccess: { attribute: false },
    deniedPolicy: { type: String, attribute: 'denied-policy' },
    persistKey: { type: String, attribute: 'persist-key' },
    storage: { type: String },
    label: { type: String },
    labelledBy: { type: String, attribute: 'labelled-by' },
    landmark: { type: String },
    listSemantics: { type: String, attribute: 'list-semantics' },
    reportSetSize: { type: Boolean, attribute: 'report-set-size' },
    currentValue: { type: String, attribute: 'current-value' },
    keyboard: { type: String },
    ellipsisLabel: { type: String, attribute: 'ellipsis-label' },
    focusOnExpand: { type: String, attribute: 'focus-on-expand' },
    focusOnCollapse: { type: String, attribute: 'focus-on-collapse' },
    announce: { type: Boolean },
    announceLevel: { type: String, attribute: 'announce-level' },
    decorative: {
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: boolean) => (value ? 'true' : 'false'),
      },
    },
    typeAhead: { type: Boolean, attribute: 'type-ahead' },
    focusRing: { type: String, attribute: 'focus-ring', reflect: true },
    contrastMode: { type: String, attribute: 'contrast-mode', reflect: true },
    forcedColors: { type: Boolean, attribute: 'forced-colors', reflect: true },
    motion: { type: String, reflect: true },
    respectReducedMotion: {
      reflect: true,
      attribute: 'respect-reduced-motion',
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: boolean) => (value ? 'true' : 'false'),
      },
    },
    tokens: { type: Object },
    theme: { type: String, reflect: true },
    themeTransition: { type: Boolean, attribute: 'theme-transition' },
    underline: { type: String, reflect: true },
    brandColor: { type: String, attribute: 'brand-color' },
    inheritFont: { type: Boolean, attribute: 'inherit-font', reflect: true },
    mirrorSeparators: {
      attribute: 'mirror-separators',
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: boolean) => (value ? 'true' : 'false'),
      },
    },
    keyDirection: { type: String, attribute: 'key-direction' },
    messages: { attribute: false },
    labels: { attribute: false },
    locale: { type: String },
    fallbackLocales: { type: Array, attribute: 'fallback-locales' },
    labelDir: { type: String, attribute: 'label-dir' },
    autoDetectDir: { type: Boolean, attribute: 'auto-detect-dir' },
    decodeSegments: { type: Boolean, attribute: 'decode-segments' },
    titleCase: { type: Boolean, attribute: 'title-case' },
    collation: { type: String },
    numericSort: { type: Boolean, attribute: 'numeric-sort' },
    numberingSystem: { type: String, attribute: 'numbering-system' },
    messageFormat: { type: String, attribute: 'message-format' },
    localeSeparators: { attribute: false },
    labelWrap: { type: String, attribute: 'label-wrap', reflect: true },
    localeRoutes: { attribute: false },
    routerAdapter: { attribute: false },
    routes: { attribute: false },
    eventMap: { attribute: false },
    ssr: { type: Boolean },
    staticFallback: { type: Boolean, attribute: 'static-fallback' },
    defaultExpanded: { type: Boolean, attribute: 'default-expanded' },
    controlled: { type: Boolean },
    onChange: { attribute: false },
    resizeDebounce: { type: Number, attribute: 'resize-debounce' },
    virtualizeMenu: { type: Boolean, attribute: 'virtualize-menu' },
    menuItemHeight: { type: Number, attribute: 'menu-item-height' },
    cacheTtl: { type: Number, attribute: 'cache-ttl' },
    prefetchLimit: { type: Number, attribute: 'prefetch-limit' },
    modules: { attribute: false },
    preload: { type: Array },
    reserveHeight: { type: String, attribute: 'reserve-height' },
    testMode: { type: Boolean, attribute: 'test-mode', reflect: true },
    seed: { type: Number },
    freezeTime: { type: Number, attribute: 'freeze-time' },
    fallbackItems: { type: Array },
    error: { attribute: false },
    emptyTemplate: { attribute: false },
    metrics: { type: Boolean },
    metricsMarks: { type: Boolean, attribute: 'metrics-marks' },
    menuScroll: { state: true },
    announcement: { state: true },
  };

  static override styles = css`
    :host {
      display: block;
    }

    ol {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 0.25em 0.5em;
      list-style: none;
      margin: 0;
      padding: 0;
    }

    li {
      min-inline-size: 0;
      overflow-wrap: anywhere;
    }

    a {
      color: var(--war-color-link, LinkText);
    }

    [aria-current='page'] {
      font-weight: 600;
    }

    :host([size='sm']) nav {
      font-size: 0.875em;
    }
    :host([size='lg']) nav {
      font-size: 1.25em;
    }
    :host([density='compact']) ol {
      gap: 0.1em 0.25em;
    }
    :host([density='spacious']) ol {
      gap: 0.5em 1em;
    }
    :host([wrap='false']) ol {
      flex-wrap: nowrap;
      overflow-x: auto;
    }
    :host([surface='bar']) nav,
    :host([surface='card']) nav {
      padding: 0.5em 0.75em;
      background: var(--war-color-surface-subtle, Canvas);
    }
    :host([surface='card']) nav {
      border-radius: 0.5em;
      box-shadow: 0 1px 3px color-mix(in srgb, currentColor 25%, transparent);
    }
    :host([bordered]) nav {
      border: 1px solid
        var(
          --war-color-border-subtle,
          color-mix(in srgb, currentColor 30%, transparent)
        );
    }
    :host([sticky]) {
      position: sticky;
      inset-block-start: var(--war-breadcrumb-sticky-offset, 0);
      z-index: 1;
    }
    :host([sticky]) nav {
      background: var(--war-color-surface-subtle, Canvas);
      box-shadow: 0 1px 3px color-mix(in srgb, currentColor 25%, transparent);
    }
    :host([variant='pill']) li > :not([part='separator']):not(war-tooltip),
    :host([variant='pill']) li war-tooltip > * {
      padding: 0.1em 0.7em;
      border-radius: 1em;
      background: color-mix(in srgb, currentColor 10%, transparent);
    }
    :host([variant='outline']) li > :not([part='separator']):not(war-tooltip),
    :host([variant='outline']) li war-tooltip > * {
      padding: 0.1em 0.6em;
      border: 1px solid color-mix(in srgb, currentColor 40%, transparent);
      border-radius: 0.3em;
    }
    :host([variant='arrow']) li > :not([part='separator']):not(war-tooltip),
    :host([variant='arrow']) li war-tooltip > * {
      padding: 0.1em 0.8em;
      background: color-mix(in srgb, currentColor 10%, transparent);
      clip-path: polygon(
        0 0,
        calc(100% - 0.5em) 0,
        100% 50%,
        calc(100% - 0.5em) 100%,
        0 100%
      );
    }
    :host([current-style='underline']) [aria-current='page'] {
      font-weight: inherit;
      text-decoration: underline;
    }
    :host([current-style='highlight']) [aria-current='page'] {
      background: color-mix(in srgb, currentColor 18%, transparent);
      padding-inline: 0.4em;
      border-radius: 0.25em;
    }
    :host([current-style='none']) [aria-current='page'] {
      font-weight: inherit;
    }
    :host([overflow-mode='scroll']) ol {
      flex-wrap: nowrap;
      overflow-x: auto;
    }
    :host([overflow-mode='scroll']) li {
      white-space: nowrap;
      flex: none;
    }
    li {
      position: relative;
    }
    [part='ellipsis'] {
      font: inherit;
      color: inherit;
      background: none;
      border: 1px solid transparent;
      border-radius: 0.25em;
      cursor: pointer;
      padding-inline: 0.4em;
    }
    [part='ellipsis']:focus-visible {
      outline: 2px solid currentColor;
    }
    [part='menu'] {
      position: absolute;
      inset-block-start: 100%;
      inset-inline-start: 0;
      z-index: 2;
      min-inline-size: 10em;
      margin: 0;
      padding: 0.25em;
      list-style: none;
      background: var(--war-color-surface-subtle, Canvas);
      border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
      border-radius: 0.4em;
    }
    [part='menu'][data-placement='bottom-end'] {
      inset-inline-start: auto;
      inset-inline-end: 0;
    }
    :host([transition='fade']) li {
      animation: war-breadcrumb-fade var(--war-breadcrumb-duration, 200ms)
        ease-out;
    }
    :host([transition='slide']) li {
      animation: war-breadcrumb-in var(--war-breadcrumb-duration, 200ms)
        ease-out;
    }
    :host([transition='scale']) li {
      animation: war-breadcrumb-scale var(--war-breadcrumb-duration, 200ms)
        ease-out;
    }
    @keyframes war-breadcrumb-fade {
      from {
        opacity: 0;
      }
    }
    @keyframes war-breadcrumb-scale {
      from {
        opacity: 0;
        transform: scale(0.7);
      }
    }
    :host([theme='light']) {
      color-scheme: light;
    }
    :host([theme='dark']) {
      color-scheme: dark;
    }
    :host([theme='high-contrast']) a[part='link'] {
      text-decoration: underline;
      text-decoration-thickness: 0.125em;
    }
    :host([theme='high-contrast']) a[part='link']:focus-visible {
      outline: 0.1875em solid currentColor;
      outline-offset: 0.125em;
    }
    :host([theme='high-contrast']) [aria-current] {
      font-weight: 700;
      text-decoration: underline double;
    }
    :host([underline='always']) a[part='link'] {
      text-decoration: underline;
    }
    :host([underline='none']) a[part='link'] {
      text-decoration: none;
    }
    :host([underline='hover']) a[part='link']:not(:hover) {
      text-decoration: none;
    }
    a[part='link'] {
      color: var(--war-breadcrumb-link-color, var(--war-color-link));
    }
    a[part='link']:hover {
      color: var(--war-breadcrumb-link-hover-color, var(--war-color-link));
    }
    a[part='link']:active {
      color: var(--war-breadcrumb-link-active-color, var(--war-color-link));
    }
    a[part='link']:visited {
      color: var(--war-breadcrumb-link-visited-color, var(--war-color-link));
    }
    [part='separator'] {
      color: var(--war-breadcrumb-separator-color, var(--war-color-text-muted));
      font-size: var(--war-breadcrumb-separator-size, 1em);
    }
    [part='navigation'] {
      font-family: var(--war-breadcrumb-font-family, inherit);
      font-size: var(--war-breadcrumb-font-size, inherit);
      font-weight: var(--war-breadcrumb-font-weight, inherit);
      line-height: var(--war-breadcrumb-line-height, inherit);
    }
    :host([inherit-font]) [part='navigation'] {
      font: inherit;
    }
    :host([label-wrap='wrap']) [part='label'],
    :host([label-wrap='wrap']) a[part='link'] {
      white-space: normal;
      overflow-wrap: anywhere;
    }
    [part='error'] {
      color: var(--war-color-danger);
    }
    @media (prefers-reduced-motion: reduce) {
      :host([transition]) li {
        animation: none;
      }
    }
    :host([animate]) li {
      animation: war-breadcrumb-in var(--war-breadcrumb-duration, 200ms)
        ease-out;
    }
    @keyframes war-breadcrumb-in {
      from {
        opacity: 0;
        transform: translateX(-0.5em);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      :host([animate]) li {
        animation: none;
      }
    }
    :host([focus-ring='strong']) a:focus-visible,
    :host([focus-ring='strong']) button:focus-visible {
      outline: 3px solid currentColor;
      outline-offset: 2px;
      box-shadow: 0 0 0 5px Canvas;
    }
    a:focus-visible,
    button:focus-visible {
      outline: 2px solid currentColor;
      outline-offset: 2px;
    }
    a[part='link'],
    [part='ellipsis'],
    [part='menu-button'] {
      min-block-size: var(--war-breadcrumb-target-size, 0);
      display: inline-flex;
      align-items: center;
    }
    :host([contrast-mode='more']) a[part='link'],
    :host([forced-colors]) a[part='link'] {
      text-decoration: underline;
      text-underline-offset: 0.2em;
    }
    :host([contrast-mode='more']) [aria-current],
    :host([forced-colors]) [aria-current] {
      font-weight: 700;
      text-decoration: none;
      border-block-end: 2px solid currentColor;
    }
    :host([forced-colors]) a[part='link'] {
      color: LinkText;
    }
    :host([forced-colors]) [aria-current] {
      color: CanvasText;
    }
    :host([forced-colors]) nav {
      background: Canvas;
      color: CanvasText;
      forced-color-adjust: none;
    }
    :host([motion='reduced']) li {
      animation: none;
    }
    @media (prefers-reduced-motion: reduce) {
      :host(:not([respect-reduced-motion='false'])) li {
        animation: none;
      }
    }
    @media (forced-colors: active) {
      a[part='link'] {
        color: LinkText;
        text-decoration: underline;
      }
      [aria-current] {
        color: CanvasText;
        border-block-end: 2px solid currentColor;
      }
    }
    [part='tools'] {
      display: inline-flex;
      gap: 0.4em;
      margin-inline-start: 0.5em;
      position: relative;
    }
    [part='tools'] button,
    [part='menu-button'] {
      font: inherit;
      color: inherit;
      background: none;
      border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
      border-radius: 0.25em;
      cursor: pointer;
    }
    [part='menu-button'] {
      padding-inline: 0.3em;
      margin-inline-start: 0.15em;
    }
    [part='menu-item'] {
      display: block;
      padding: 0.25em 0.5em;
      color: inherit;
      text-align: start;
      font: inherit;
      background: none;
      border: 0;
      cursor: pointer;
      text-decoration: none;
      inline-size: 100%;
    }
    [part='menu-item']:hover,
    [part='menu-item']:focus-visible {
      background: color-mix(in srgb, currentColor 12%, transparent);
    }
    [part='menu'] {
      position: absolute;
      inset-block-start: 100%;
      inset-inline-start: 0;
      z-index: 3;
      min-inline-size: 11em;
      background: var(--war-color-surface-subtle, Canvas);
      border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
      border-radius: 0.4em;
      padding: 0.25em;
    }
    [part='menu-status'],
    [part='menu-search'] {
      padding: 0.25em 0.5em;
      font: inherit;
    }
    [data-drop-over] {
      outline: 2px dashed currentColor;
      outline-offset: 2px;
      border-radius: 0.25em;
    }
    [part='editor'] {
      position: relative;
    }
    [part='path-input'] {
      font: inherit;
      inline-size: 100%;
      box-sizing: border-box;
    }
    [part='suggestions'] {
      position: absolute;
      z-index: 3;
      margin: 0;
      padding: 0.25em;
      list-style: none;
      inline-size: 100%;
      background: var(--war-color-surface-subtle, Canvas);
      border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
    }
    [part='shortcut-help'] {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: 0.2em 1em;
      margin: 0.5em 0 0;
    }
    [part='shortcut-help'] dd {
      margin: 0;
    }
    [data-limit] {
      display: inline-block;
      max-inline-size: var(--war-breadcrumb-limit);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      vertical-align: bottom;
    }

    [aria-disabled='true'] {
      color: var(--war-color-text-muted, GrayText);
    }

    .visually-hidden {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }

    [part='icon'] {
      display: inline-block;
      margin-inline: 0.2em;
    }

    [data-truncate] {
      display: inline-block;
      max-inline-size: var(--war-breadcrumb-item-max-inline-size, 16ch);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      vertical-align: bottom;
    }

    [part='badge'] {
      margin-inline-start: 0.4em;
      padding-inline: 0.4em;
      border: 1px solid currentColor;
      border-radius: 1em;
    }
    [data-color='info'] {
      color: var(--war-color-info, currentColor);
    }
    [data-color='success'] {
      color: var(--war-color-success, currentColor);
    }
    [data-color='warning'] {
      color: var(--war-color-warning, currentColor);
    }
    [data-color='danger'] {
      color: var(--war-color-danger, currentColor);
    }

    [part='separator'] {
      margin-inline-end: 0.5em;
    }
  `;

  /** Ordered path. Assign a new array to update the existing trail. */
  declare items: readonly WarBreadcrumbItem[];

  /** Zero-based index in the rendered trail. Set to -1 to omit the current marker. */
  declare currentIndex: number | undefined;
  declare linkCurrent: boolean;
  declare root: 'none' | 'text' | 'icon' | 'both';
  declare rootLabel: string;
  declare rootHref: string;
  declare hideRootAtFirstLevel: boolean;
  /** Separator text between steps (default `/`). */
  declare separator: string;
  /** Renders a custom separator; wins over `separator`. */
  declare separatorTemplate:
    (() => string | WarBreadcrumbTemplateResult | Node) | undefined;
  /** Also draws a separator after the last step. */
  declare trailingSeparator: boolean;
  declare size: 'sm' | 'md' | 'lg';
  declare itemMaxWidth: string;
  declare currentMaxWidth: string;
  declare variant: 'plain' | 'pill' | 'outline' | 'arrow';
  declare currentStyle: 'bold' | 'underline' | 'highlight' | 'none';
  declare gap: string;
  declare density: 'compact' | 'normal' | 'spacious';
  declare wrap: boolean;
  declare lineGap: string;
  declare surface: 'none' | 'bar' | 'card';
  declare bordered: boolean;
  declare sticky: boolean;
  declare stickyOffset: string;
  declare labelMode: 'full' | 'short' | 'icon';
  /** Longest trail before the middle steps collapse; 0 keeps every step. */
  declare maxItems: number;
  /** Turns collapsing off when false. */
  declare collapse: boolean;
  declare itemsBeforeCollapse: number;
  declare itemsAfterCollapse: number;
  /** Shows the full trail even when it would collapse. */
  declare expanded: boolean;
  declare overflowMode: 'ellipsis' | 'menu' | 'scroll';
  declare menuPlacement: 'bottom-start' | 'bottom-end';
  /** Collapses by the measured width of the trail. */
  declare responsive: boolean;
  declare characterBudget: number;
  declare mobileMode: 'none' | 'back';
  declare breakpoint: number;
  declare animated: boolean;
  declare animationDuration: number;
  declare previewHidden: boolean;
  declare previewDelay: number;
  declare maxItemsByBreakpoint: Readonly<Record<string, number>>;
  declare scrollToCurrent: boolean;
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
  declare titleSeparator: string;
  declare trailType: 'location' | 'history' | 'attribute';
  declare historyLimit: number;
  declare paths:
    Readonly<Record<string, readonly WarBreadcrumbItem[]>> | undefined;
  declare pathStrategy: 'arrival' | 'canonical';
  declare canonical: string;
  declare entryPath: string;
  declare mode: 'trail' | 'filesystem' | 'steps';
  declare rootStyle: 'posix' | 'windows' | 'url';
  declare allowJump: boolean;
  declare linkGroup: string;
  declare syncSelection: boolean;
  /** Callbacks by event name, such as `breadcrumb-navigate`. */
  declare hooks:
    Readonly<Record<string, (detail: unknown) => void>> | undefined;
  /** Also reports every event as `war-breadcrumb-interaction`. */
  declare interaction: boolean;
  declare transition: 'none' | 'fade' | 'slide' | 'scale';
  declare transitionDuration: number;
  declare adapter:
    string | ((data: unknown) => WarBreadcrumbItem[]) | undefined;
  declare data: unknown;
  declare canAccess:
    ((permission: string, item: WarBreadcrumbItem) => boolean) | undefined;
  declare deniedPolicy: 'hide' | 'dim' | 'text';
  declare persistKey: string;
  declare storage: 'local' | 'session' | 'memory';
  /** Accessible name of the landmark; the default is the translated "Breadcrumb". */
  declare label: string;
  /** Id of an element that names the landmark; wins over `label`. */
  declare labelledBy: string;
  declare landmark: 'navigation' | 'region';
  declare listSemantics: 'list' | 'none';
  /** Reports the full length to assistive technology even when steps collapse. */
  declare reportSetSize: boolean;
  /** Value of `aria-current` on the current step. */
  declare currentValue: 'page' | 'location' | 'step' | 'true';
  declare keyboard: 'tab' | 'roving';
  declare ellipsisLabel: string;
  declare focusOnExpand: 'first-hidden' | 'current' | 'none';
  declare focusOnCollapse: 'ellipsis' | 'none';
  declare announce: boolean;
  declare announceLevel: 'brief' | 'detailed';
  declare decorative: boolean;
  declare typeAhead: boolean;
  declare focusRing: 'default' | 'strong';
  declare contrastMode: 'auto' | 'more';
  declare forcedColors: boolean;
  declare motion: 'auto' | 'reduced';
  declare respectReducedMotion: boolean;
  declare private announcement: string;

  declare fromUrl: string | undefined;
  declare segmentLabels: Readonly<Record<string, string>>;
  declare labelFormatter:
    ((segment: string, index: number) => string) | undefined;
  declare tree: readonly WarBreadcrumbNode[];
  declare currentId: string | number | undefined;
  declare idField: string;
  declare parentField: string;
  declare tooltipDelay: number;
  declare itemTemplate:
    | ((
        item: WarBreadcrumbItem,
        index: number,
        state: { current: boolean; disabled: boolean },
      ) => string | WarBreadcrumbTemplateResult | Node)
    | undefined;
  declare labelResolver: ((id: string) => Promise<string>) | undefined;
  declare placeholder: string;

  private model: readonly WarBreadcrumbItem[] = [];
  private readonly labelCache = new Map<string, string>();
  private readonly pending = new Set<string>();
  private resolverVersion = 0;

  declare tokens: Readonly<Record<string, string>>;
  declare theme: 'auto' | 'light' | 'dark' | 'high-contrast';
  declare themeTransition: boolean;
  declare underline: 'auto' | 'always' | 'hover' | 'none';
  declare brandColor: string;
  declare inheritFont: boolean;
  declare mirrorSeparators: boolean;
  declare keyDirection: 'logical' | 'physical';
  declare messages: Readonly<Record<string, string>> | undefined;
  declare labels:
    Readonly<Record<string, Readonly<Record<string, string>>>> | undefined;
  declare locale: string;
  declare fallbackLocales: readonly string[];
  declare labelDir: 'auto' | 'ltr' | 'rtl';
  declare autoDetectDir: boolean;
  declare decodeSegments: boolean;
  declare titleCase: boolean;
  declare collation: string;
  declare numericSort: boolean;
  declare numberingSystem: string;
  declare messageFormat: 'simple' | 'icu';
  declare localeSeparators: Readonly<Record<string, string>> | undefined;
  declare labelWrap: 'truncate' | 'wrap';
  declare localeRoutes:
    Readonly<Record<string, readonly WarBreadcrumbItem[] | string>> | undefined;
  declare routerAdapter:
    | {
        currentPath: () => string;
        navigate?: (href: string) => void;
        routes?: readonly { path: string; label: string }[];
      }
    | undefined;
  declare routes: readonly { path: string; label: string }[] | undefined;
  declare eventMap: Readonly<Record<string, string>> | undefined;
  declare ssr: boolean;
  declare staticFallback: boolean;
  declare defaultExpanded: boolean;
  declare controlled: boolean;
  declare onChange: ((expanded: boolean) => void) | undefined;
  declare resizeDebounce: number;
  declare virtualizeMenu: boolean;
  declare menuItemHeight: number;
  declare cacheTtl: number;
  declare prefetchLimit: number;
  declare modules: Readonly<Record<string, () => Promise<unknown>>> | undefined;
  declare preload: readonly string[];
  declare reserveHeight: string;
  declare testMode: boolean;
  declare seed: number;
  declare freezeTime: number;
  declare fallbackItems: readonly WarBreadcrumbItem[];
  declare error: string | boolean | Error | undefined;
  declare emptyTemplate: (() => WarBreadcrumbTemplateResult) | undefined;
  declare metrics: boolean;
  declare metricsMarks: boolean;
  declare menuScroll: number;

  private readonly localize = new LocalizeController(this);

  constructor() {
    super();
    this.items = [];
    this.tree = [];
    this.segmentLabels = {};
    this.idField = 'id';
    this.parentField = 'parentId';
    this.tooltipDelay = 400;
    this.placeholder = '…';
    this.linkCurrent = false;
    this.root = 'none';
    this.rootLabel = '';
    this.rootHref = '/';
    this.hideRootAtFirstLevel = false;
    this.separator = '/';
    this.trailingSeparator = false;
    this.size = 'md';
    this.itemMaxWidth = '';
    this.currentMaxWidth = '';
    this.variant = 'plain';
    this.currentStyle = 'bold';
    this.gap = '';
    this.density = 'normal';
    this.wrap = true;
    this.lineGap = '';
    this.surface = 'none';
    this.bordered = false;
    this.sticky = false;
    this.stickyOffset = '0';
    this.labelMode = 'full';
    this.maxItems = 0;
    this.collapse = true;
    this.itemsBeforeCollapse = 1;
    this.itemsAfterCollapse = 1;
    this.expanded = false;
    this.overflowMode = 'ellipsis';
    this.menuPlacement = 'bottom-start';
    this.responsive = false;
    this.characterBudget = 0;
    this.mobileMode = 'none';
    this.breakpoint = 480;
    this.animated = false;
    this.animationDuration = 200;
    this.previewHidden = false;
    this.previewDelay = 300;
    this.maxItemsByBreakpoint = {};
    this.scrollToCurrent = false;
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
    this.titleSeparator = ' | ';
    this.trailType = 'location';
    this.historyLimit = 6;
    this.pathStrategy = 'arrival';
    this.canonical = '';
    this.entryPath = '';
    this.mode = 'trail';
    this.rootStyle = 'posix';
    this.allowJump = true;
    this.linkGroup = '';
    this.syncSelection = false;
    this.interaction = false;
    this.transition = 'none';
    this.transitionDuration = 200;
    this.deniedPolicy = 'hide';
    this.persistKey = '';
    this.storage = 'memory';
    this.label = '';
    this.labelledBy = '';
    this.landmark = 'navigation';
    this.listSemantics = 'list';
    this.reportSetSize = false;
    this.currentValue = 'page';
    this.keyboard = 'tab';
    this.ellipsisLabel = '';
    this.focusOnExpand = 'first-hidden';
    this.focusOnCollapse = 'ellipsis';
    this.announce = false;
    this.announceLevel = 'brief';
    this.decorative = true;
    this.typeAhead = false;
    this.focusRing = 'default';
    this.contrastMode = 'auto';
    this.forcedColors = false;
    this.motion = 'auto';
    this.respectReducedMotion = true;
    this.tokens = {};
    this.theme = 'auto';
    this.themeTransition = false;
    this.underline = 'auto';
    this.brandColor = '';
    this.inheritFont = false;
    this.mirrorSeparators = true;
    this.keyDirection = 'logical';
    this.locale = '';
    this.fallbackLocales = [];
    this.labelDir = 'auto';
    this.autoDetectDir = false;
    this.decodeSegments = false;
    this.titleCase = false;
    this.collation = '';
    this.numericSort = false;
    this.numberingSystem = '';
    this.messageFormat = 'simple';
    this.labelWrap = 'truncate';
    this.ssr = false;
    this.staticFallback = false;
    this.defaultExpanded = false;
    this.controlled = false;
    this.resizeDebounce = 0;
    this.virtualizeMenu = false;
    this.menuItemHeight = 32;
    this.cacheTtl = 0;
    this.prefetchLimit = 0;
    this.preload = [];
    this.reserveHeight = '';
    this.testMode = false;
    this.seed = 1;
    this.freezeTime = 0;
    this.fallbackItems = [];
    this.metrics = false;
    this.metricsMarks = false;
    this.menuScroll = 0;
    this.announcement = '';
    this.addEventListener('keydown', (event) => {
      if (this.shortcuts && !this.editing) this.onShortcut(event);
      if (this.upShortcut && event.altKey && event.key === 'ArrowUp') {
        event.preventDefault();
        void this.goUp();
      }
    });
  }

  private historyIndex: number | undefined;
  private visited: readonly WarBreadcrumbItem[] = [];
  private originalTitle: string | undefined;
  private static readonly groups = new Map<string, Set<WarBreadcrumb>>();
  private groupName = '';

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    const proceed = super.emit(name, detail, options);
    const alias = this.eventMap?.[name];
    if (alias)
      this.dispatchEvent(
        new CustomEvent(alias, { detail, bubbles: true, composed: true }),
      );
    if (name !== 'breadcrumb-interaction') {
      try {
        this.hooks?.[name]?.(detail);
      } catch {
        /* a hook must not break navigation */
      }
      if (this.interaction)
        super.emit('breadcrumb-interaction', { type: name, detail });
    }
    return proceed;
  }

  /** Schema.org BreadcrumbList that matches the visible steps. */
  getStructuredData(): Record<string, unknown> {
    return buildJsonLd(this.model);
  }

  /** The document title the trail produces with the template. */
  getTitle(): string {
    return formatTitle(this.model, this.titleTemplate, this.titleSeparator);
  }

  /** Adds a page to the history type of trail. */
  visit(item: WarBreadcrumbItem): void {
    this.visited = addVisit(this.visited, item, this.historyLimit);
    this.requestUpdate();
  }

  /** Loads the saved trail for `persist-key`; false when nothing is saved. */
  restore(): boolean {
    if (!this.persistKey) return false;
    const saved = loadTrail(this.storage, this.persistKey);
    if (!saved?.length) return false;
    this.items = saved;
    this.currentIndex = undefined;
    return true;
  }

  private finalize(
    base: readonly WarBreadcrumbItem[],
  ): readonly WarBreadcrumbItem[] {
    let items = [...base];
    if (this.paths && Object.keys(this.paths).length) {
      const picked = pickPath(
        this.paths,
        this.pathStrategy,
        this.entryPath,
        this.canonical,
      );
      if (picked) items = picked;
    }
    items = applyPermissions(items, this.canAccess, this.deniedPolicy);
    if (this.mode === 'steps') {
      const marked = items.findIndex((item) => item.current);
      const current = this.currentIndex ?? (marked >= 0 ? marked : 0);
      items = stepsTrail(
        items,
        current,
        this.allowJump,
        this.msg('breadcrumbStepLocked'),
      );
    } else if (this.mode === 'filesystem')
      items = filesystemTrail(items, this.rootLabel, this.rootStyle);
    if (this.trailType === 'history' && this.visited.length)
      items = [...this.visited];
    else if (this.trailType === 'attribute')
      items = items.map((item) => {
        const key = (item as { key?: string }).key;
        return key ? { ...item, label: `${key}: ${item.label}` } : item;
      });
    return items;
  }

  private syncDocument(): void {
    if (this.syncTitle) {
      this.originalTitle ??= document.title;
      document.title = this.getTitle();
    } else if (this.originalTitle !== undefined) {
      document.title = this.originalTitle;
      this.originalTitle = undefined;
    }
    const existing = this.querySelector(
      ':scope > script[data-war-breadcrumb-jsonld]',
    );
    if (this.jsonLd) {
      const script = existing ?? document.createElement('script');
      script.setAttribute('type', 'application/ld+json');
      script.setAttribute('data-war-breadcrumb-jsonld', '');
      script.textContent = JSON.stringify(this.getStructuredData());
      if (!existing) this.append(script);
    } else existing?.remove();
    if (this.linkGroup !== this.groupName) {
      WarBreadcrumb.groups.get(this.groupName)?.delete(this);
      this.groupName = this.linkGroup;
      if (this.linkGroup) {
        const set = WarBreadcrumb.groups.get(this.linkGroup) ?? new Set();
        set.add(this);
        WarBreadcrumb.groups.set(this.linkGroup, set);
      }
    }
    if (this.persistKey && this.model.length)
      saveTrail(this.storage, this.persistKey, this.model);
  }
  private menu:
    | {
        key: string;
        entries: WarBreadcrumbItem[];
        loading: boolean;
        error: boolean;
        query: string;
      }
    | undefined;
  private editing = false;
  private draft = '';
  private suggestionList: string[] = [];
  private copied = false;
  private helpOpen = false;
  private dropOver = -1;
  private contextFor = -1;

  private onShortcut(event: KeyboardEvent): void {
    const target = event.composedPath()[0];
    if (target instanceof HTMLInputElement) return;
    if (event.key === 'F2' && this.editable) {
      event.preventDefault();
      this.startEdit();
    } else if (event.altKey && event.key.toLowerCase() === 'c') {
      event.preventDefault();
      void this.copyPath();
    } else if (event.key === '?') {
      this.helpOpen = !this.helpOpen;
      this.requestUpdate();
    } else if (event.altKey && event.key === 'ArrowDown') {
      const items = this.trail;
      const index = Math.max(
        0,
        items.findIndex(
          (item) => item.siblings?.length || item.children?.length,
        ),
      );
      const item = items[index];
      if (item) {
        event.preventDefault();
        void this.openItemMenu(
          index,
          item.children?.length ? 'children' : 'siblings',
        );
      }
    }
  }

  /** The text shown while editing, and the one copied. */
  get pathText(): string {
    return this.trail.map((item) => item.label).join(this.pathSeparator);
  }

  /** Copies the path to the clipboard in the chosen format. */
  async copyPath(
    format: 'text' | 'url' | 'markdown' = this.copyFormat,
  ): Promise<boolean> {
    const text = formatPath(this.trail, format, this.pathSeparator);
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      return false;
    }
    this.copied = true;
    this.requestUpdate();
    this.emit('breadcrumb-copied', { text, format });
    globalThis.setTimeout(() => {
      this.copied = false;
      this.requestUpdate();
    }, 1500);
    return true;
  }

  /** Stars the current path. */
  addFavorite(): void {
    const items = this.trail;
    const label = this.pathText;
    if (this.favorites.some((favorite) => favorite.label === label)) return;
    const href = items.at(-1)?.href;
    this.favorites = [...this.favorites, { label, ...(href ? { href } : {}) }];
    this.emit('breadcrumb-favorite-change', { favorites: this.favorites });
  }

  /** Switches the trail to a text field with the path. */
  startEdit(): void {
    this.draft = this.pathText;
    this.editing = true;
    this.suggestionList = [];
    this.requestUpdate();
    void this.updateComplete.then(() =>
      this.renderRoot
        .querySelector<HTMLInputElement>('[part="path-input"]')
        ?.focus(),
    );
  }

  private async openItemMenu(
    index: number,
    kind: 'siblings' | 'children',
  ): Promise<void> {
    const item = this.trail[index];
    if (!item) return;
    const key = `${kind}-${index}`;
    if (this.menu?.key === key) {
      this.menu = undefined;
      this.requestUpdate();
      return;
    }
    this.menu = {
      key,
      entries: item[kind] ?? [],
      loading: !!this.loadItems,
      error: false,
      query: '',
    };
    this.requestUpdate();
    if (!this.loadItems) return;
    try {
      const entries = await this.loadItems(item, index, kind);
      if (this.menu?.key === key)
        this.menu = { ...this.menu, entries, loading: false };
    } catch {
      this.emit('breadcrumb-load-error', { item, index, kind });
      if (this.menu?.key === key)
        this.menu = { ...this.menu, loading: false, error: true };
    }
    this.requestUpdate();
  }

  private chooseEntry(
    event: MouseEvent,
    entry: WarBreadcrumbItem,
    index: number,
  ): void {
    const proceed = this.emit(
      'breadcrumb-menu-select',
      { item: entry, index, href: safeHref(entry.href) },
      { cancelable: true },
    );
    this.menu = undefined;
    this.requestUpdate();
    if (!proceed) {
      event.preventDefault();
      return;
    }
    if (this.router || this.interceptLinks) {
      event.preventDefault();
      this.router?.(safeHref(entry.href), entry);
    }
  }

  private renderMenu(entries: readonly WarBreadcrumbItem[], index: number) {
    const state = this.menu;
    if (!state) return nothing;
    const sorted = sortEntries(
      filterEntries(entries, state.query),
      this.effectiveLocale,
      this.numericSort,
      this.collation,
    );
    const windowed = this.virtualizeMenu
      ? this.menuWindow(sorted.length)
      : { start: 0, end: sorted.length };
    const shown = sorted.slice(windowed.start, windowed.end);
    const rowHeight = Math.max(1, this.menuItemHeight);
    return html`<div
      part="menu"
      role="menu"
      data-virtual=${this.virtualizeMenu ? 'true' : nothing}
      data-total=${this.virtualizeMenu ? String(sorted.length) : nothing}
      style=${
        this.virtualizeMenu
          ? `max-block-size:${rowHeight * 8}px;overflow:auto;padding-block-start:${windowed.start * rowHeight}px;padding-block-end:${(sorted.length - windowed.end) * rowHeight}px`
          : nothing
      }
      @scroll=${
        this.virtualizeMenu
          ? (event: Event) => {
              this.menuScroll = (event.target as HTMLElement).scrollTop;
            }
          : nothing
      }
      @keydown=${(event: KeyboardEvent) => this.onMenuKey(event)}
    >
      ${
        this.menuSearch
          ? html`<input
              part="menu-search"
              type="search"
              aria-label=${this.msg('breadcrumbSearch')}
              placeholder=${this.searchPlaceholder || this.msg('breadcrumbSearch')}
              .value=${state.query}
              @input=${(event: Event) => {
                this.menu = {
                  ...state,
                  query: (event.target as HTMLInputElement).value,
                };
                this.requestUpdate();
              }}
            />`
          : nothing
      }
      ${
        state.loading
          ? html`<div part="menu-status" role="status">
              ${this.msg('breadcrumbLoading')}
            </div>`
          : state.error
            ? html`<div part="menu-status" role="alert">
                ${this.msg('breadcrumbLoadError')}
              </div>`
            : shown.length
              ? shown.map(
                  (entry) =>
                    html`<a
                      part="menu-item"
                      role="menuitem"
                      href=${safeHref(entry.href) ?? '#'}
                      @click=${(event: MouseEvent) => this.chooseEntry(event, entry, index)}
                      >${highlight(entry.label, state.query)}</a
                    >`,
                )
              : html`<div part="menu-status">
                  ${this.msg('breadcrumbNoResults')}
                </div>`
      }
    </div>`;
  }

  private onMenuKey(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.renderRoot
        .querySelector<HTMLElement>(
          '[part="menu-button"][aria-expanded="true"], [part="favorites-button"][aria-expanded="true"]',
        )
        ?.focus();
      this.menu = undefined;
      this.contextFor = -1;
      this.requestUpdate();
      return;
    }
    if (
      this.typeAhead &&
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      !(event.target instanceof HTMLInputElement)
    ) {
      const items = Array.from(
        this.renderRoot.querySelectorAll<HTMLElement>(
          '[part="menu"] [role="menuitem"]',
        ),
      );
      const at = items.indexOf(event.target as HTMLElement);
      const order = [...items.slice(at + 1), ...items.slice(0, at + 1)];
      order
        .find((entry) =>
          entry.textContent
            .trim()
            .toLowerCase()
            .startsWith(event.key.toLowerCase()),
        )
        ?.focus();
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const entries = Array.from(
      this.renderRoot.querySelectorAll<HTMLElement>(
        '[part="menu"] [role="menuitem"]',
      ),
    );
    const at = entries.indexOf(event.target as HTMLElement);
    const next = event.key === 'ArrowDown' ? at + 1 : at - 1;
    entries[(next + entries.length) % entries.length]?.focus();
    event.preventDefault();
  }

  private renderTools() {
    const favorites = this.favorites;
    return html`<span part="tools">
      ${
        this.editable
          ? html`<button
              type="button"
              part="edit"
              @click=${() => this.startEdit()}
            >
              ${this.msg('breadcrumbEdit')}
            </button>`
          : nothing
      }
      ${
        this.copyButton
          ? html`<button
              type="button"
              part="copy"
              @click=${() => void this.copyPath()}
            >
              ${this.msg('breadcrumbCopy')}
            </button>`
          : nothing
      }
      ${
        this.favoriteButton
          ? html`<button
                type="button"
                part="favorite"
                aria-pressed=${String(favorites.some((f) => f.label === this.pathText))}
                aria-label=${this.msg('breadcrumbFavorite')}
                @click=${() => this.addFavorite()}
              >
                ☆
              </button>
              ${
                favorites.length
                  ? html`<span class="favorites-wrap"
                      ><button
                        type="button"
                        part="favorites-button"
                        aria-haspopup="menu"
                        aria-expanded=${String(this.menu?.key === 'favorites')}
                        @click=${() => {
                          this.menu =
                            this.menu?.key === 'favorites'
                              ? undefined
                              : {
                                  key: 'favorites',
                                  entries: favorites.map((f) => ({
                                    label: f.label,
                                    ...(f.href ? { href: f.href } : {}),
                                  })),
                                  loading: false,
                                  error: false,
                                  query: '',
                                };
                          this.requestUpdate();
                        }}
                      >
                        ${this.msg('breadcrumbFavorites')}
                      </button>
                      ${
                        this.menu?.key === 'favorites'
                          ? this.renderMenu(this.menu.entries, -1)
                          : nothing
                      }</span
                    >`
                  : nothing
              }`
          : nothing
      }
      <span class="visually-hidden" role="status"
        >${this.copied ? this.msg('breadcrumbCopied') : ''}</span
      >
    </span>`;
  }

  private renderEditor() {
    const list = this.suggestionList;
    return html`<div part="editor">
      <input
        part="path-input"
        type="text"
        .value=${this.draft}
        aria-label=${this.msg('breadcrumbEdit')}
        @input=${(event: Event) => {
          this.draft = (event.target as HTMLInputElement).value;
          void this.refreshSuggestions();
        }}
        @keydown=${(event: KeyboardEvent) => this.onEditKey(event)}
      />
      ${
        list.length
          ? html`<ul part="suggestions" role="listbox">
              ${list.map(
                (entry) =>
                  html`<li
                    role="option"
                    @click=${() => {
                      this.draft = entry;
                      this.suggestionList = [];
                      this.requestUpdate();
                    }}
                  >
                    ${entry}
                  </li>`,
              )}
            </ul>`
          : nothing
      }
    </div>`;
  }

  private async refreshSuggestions(): Promise<void> {
    const text = this.draft;
    const base = this.suggest
      ? await this.suggest(text)
      : [...this.suggestions];
    this.suggestionList = text
      ? base.filter(
          (entry) =>
            entry.toLowerCase().startsWith(text.toLowerCase()) &&
            entry !== text,
        )
      : [];
    this.requestUpdate();
  }

  private onEditKey(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      const path = this.draft;
      const segments = path.split(this.pathSeparator).filter(Boolean);
      this.editing = false;
      this.requestUpdate();
      this.emit('breadcrumb-path-change', { path, segments });
    } else if (event.key === 'Escape') {
      this.editing = false;
      this.requestUpdate();
    } else if (event.key === 'Tab' && this.suggestionList[0]) {
      event.preventDefault();
      this.draft = this.suggestionList[0];
      this.suggestionList = [];
      this.requestUpdate();
    }
  }

  private onDrop(
    event: DragEvent,
    item: WarBreadcrumbItem,
    index: number,
  ): void {
    this.dropOver = -1;
    const types = Array.from(event.dataTransfer?.types ?? []);
    if (!this.acceptsDrop(types)) return;
    event.preventDefault();
    this.emit('breadcrumb-drop', {
      item,
      index,
      types,
      data: event.dataTransfer?.getData(types[0] ?? 'text/plain') ?? '',
    });
    this.requestUpdate();
  }

  private acceptsDrop(types: readonly string[]): boolean {
    return (
      !this.acceptTypes.length ||
      types.some((type) => this.acceptTypes.includes(type))
    );
  }
  private readonly prefetched = new Set<string>();
  private sectionCleanup: (() => void) | undefined;
  private sectionKey = '';

  /** State stored by the last history entry the trail pushed or received. */
  get historyState(): { breadcrumbIndex: number } | undefined {
    return this.historyIndex === undefined
      ? undefined
      : { breadcrumbIndex: this.historyIndex };
  }

  /** True when the current step has a parent to go up to. */
  get canGoUp(): boolean {
    return this.activeIndex(this.trail) > 0;
  }

  private activeIndex(items: readonly WarBreadcrumbItem[]): number {
    if (this.autoCurrent && this.address) {
      const found = this.matchAddress(items);
      if (found >= 0) return found;
    }
    const marked = items.findIndex((item) => item.current);
    return this.currentIndex ?? (marked >= 0 ? marked : items.length - 1);
  }

  private matchAddress(items: readonly WarBreadcrumbItem[]): number {
    const target = this.address.split(/[?#]/)[0] ?? '';
    let best = -1;
    let bestLength = -1;
    items.forEach((item, index) => {
      const href = item.href?.split(/[?#]/)[0];
      if (!href) return;
      const hit =
        this.matchMode === 'exact'
          ? item.href === this.address
          : this.matchMode === 'path'
            ? href === target
            : target === href ||
              target.startsWith(href.endsWith('/') ? href : `${href}/`);
      if (hit && href.length > bestLength) {
        best = index;
        bestLength = href.length;
      }
    });
    return best;
  }

  private linkTarget(item: WarBreadcrumbItem): string {
    return item.target || this.target || (this.openInNewTab ? '_blank' : '');
  }

  /** True when the step points to another origin. */
  isExternal(item: WarBreadcrumbItem): boolean {
    const href = safeHref(item.href);
    if (!href || !/^[a-z][a-z0-9+.-]*:/i.test(href)) return false;
    try {
      return new URL(href).origin !== globalThis.location?.origin;
    } catch {
      return false;
    }
  }

  private async go(item: WarBreadcrumbItem, index: number): Promise<boolean> {
    const href = safeHref(item.href);
    const detail = { item, index, href };
    if (this.beforeNavigate) {
      this.guardPending = true;
      let allowed = false;
      try {
        allowed = (await this.beforeNavigate(detail)) !== false;
      } catch {
        allowed = false;
      }
      this.guardPending = false;
      if (!allowed) {
        this.emit('breadcrumb-navigate-blocked', detail);
        return false;
      }
    }
    this.currentIndex = index;
    if (this.trailType === 'history') this.visit(item);
    if (this.syncSelection && item.id !== undefined) {
      this.currentId = item.id;
      for (const peer of WarBreadcrumb.groups.get(this.linkGroup) ?? [])
        if (peer !== this) peer.currentId = item.id;
    }
    if (this.syncHistory) {
      try {
        history.pushState({ breadcrumbIndex: index }, '');
        this.historyIndex = index;
      } catch {
        /* history can be unavailable */
      }
    }
    if (this.sectionTrail) this.scrollToSection(item);
    this.router?.(href, item);
    this.emit('breadcrumb-navigate', detail);
    return true;
  }

  private onLinkClick(
    event: MouseEvent,
    item: WarBreadcrumbItem,
    index: number,
  ): void {
    const modified =
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0;
    const proceed = this.emit(
      'breadcrumb-item-click',
      { item, index, href: safeHref(item.href), modified },
      { cancelable: true },
    );
    if (!proceed) {
      event.preventDefault();
      return;
    }
    const handled =
      this.interceptLinks ||
      this.sectionTrail ||
      !!this.beforeNavigate ||
      !!this.router;
    if (modified || !handled || this.linkTarget(item) === '_blank') return;
    event.preventDefault();
    void this.go(item, index);
  }

  /** Moves to the step with this index or id, firing the same events as a click. */
  async navigateTo(target: number | string): Promise<boolean> {
    const items = this.trail;
    const index =
      typeof target === 'number'
        ? target
        : items.findIndex((item) => item.id === target);
    const item = items[index];
    if (!item) return false;
    const proceed = this.emit(
      'breadcrumb-item-click',
      { item, index, href: safeHref(item.href), modified: false },
      { cancelable: true },
    );
    return proceed ? this.go(item, index) : false;
  }

  /** Goes to the parent of the current step; false at the root. */
  goUp(): Promise<boolean> {
    const index = this.activeIndex(this.trail) - 1;
    return index >= 0 ? this.navigateTo(index) : Promise.resolve(false);
  }

  /** Adds a step at the end and makes it current. */
  push(item: WarBreadcrumbItem): void {
    this.items = [...this.items, item];
    this.currentIndex = undefined;
    this.emit('breadcrumb-trail-change', {
      action: 'push',
      length: this.items.length,
    });
  }

  /** Replaces the last step. */
  replaceLast(item: WarBreadcrumbItem): void {
    this.items = [...this.items.slice(0, -1), item];
    this.currentIndex = undefined;
    this.emit('breadcrumb-trail-change', {
      action: 'replaceLast',
      length: this.items.length,
    });
  }

  /** A copy of the steps now shown. */
  getTrail(): WarBreadcrumbItem[] {
    return this.trail.map((item) => ({ ...item }));
  }

  private remeasures = 0;
  private resizeTimer: ReturnType<typeof globalThis.setTimeout> | undefined;
  private renderStarted = 0;
  private readonly samples: number[] = [];
  private renderCount = 0;
  private itemsUpdated = 0;
  private lastSignature: string[] = [];
  private shift = 0;
  private lastHeight = -1;
  private idCounter = 0;
  private cacheStamps = new Map<string, number>();
  private readonly loaded = new Map<string, Promise<unknown>>();
  private readonly seen = new Set<string>();
  private themeSwitchTimer:
    ReturnType<typeof globalThis.setTimeout> | undefined;
  /** Cached label widths in characters. */
  readonly measureCache = new Map<string, number>();

  private get effectiveLocale(): string {
    return this.locale || this.localize.locale;
  }

  private get effectiveSeparator(): string {
    const local = lookupLocale(
      this.localeSeparators,
      this.effectiveLocale,
      this.fallbackLocales,
    );
    const base = local ?? this.separator;
    return this.mirrorSeparators
      ? mirrorSeparator(base, this.direction === 'rtl')
      : base;
  }

  private get errorText(): string {
    if (this.error instanceof Error) return this.error.message;
    return typeof this.error === 'string'
      ? this.error
      : this.msg('breadcrumbLoadError');
  }

  private empty(): readonly WarBreadcrumbItem[] {
    return this.error || !this.items.length ? this.fallbackItems : [];
  }

  private msg(key: string, values?: Record<string, string | number>): string {
    const own = this.messages?.[key];
    if (own !== undefined)
      return this.messageFormat === 'icu'
        ? formatMessage(own, values ?? {}, this.effectiveLocale)
        : own.replace(/\{(\w+)\}/g, (all, name: string) =>
            values && name in values ? String(values[name]) : all,
          );
    const text = this.localize.message(key, values);
    return this.messageFormat === 'icu'
      ? formatMessage(text, values ?? {}, this.effectiveLocale)
      : text;
  }

  /** Replaces built-in strings. Unknown keys fall back to the built-in text. */
  setMessages(messages: Readonly<Record<string, string>>): void {
    this.messages = { ...this.messages, ...messages };
  }

  /** Formats a message with plural rules for the current locale. */
  plural(template: string, n: number): string {
    return formatMessage(template, { n }, this.effectiveLocale);
  }

  private localized(
    items: readonly WarBreadcrumbItem[],
  ): readonly WarBreadcrumbItem[] {
    if (!this.labels) return items;
    const table = this.labels;
    return items.map((item) => {
      const entry = item.id ? table[item.id] : undefined;
      const text = entry
        ? lookupLocale(entry, this.effectiveLocale, this.fallbackLocales)
        : undefined;
      return text ? { ...item, label: text } : item;
    });
  }

  private menuWindow(total: number): { start: number; end: number } {
    const height = Math.max(1, this.menuItemHeight);
    const start = Math.max(0, Math.floor(this.menuScroll / height) - 4);
    return { start, end: Math.min(total, start + 8 + 8) };
  }

  /** Token names and their defaults. */
  static readonly tokenNames: readonly string[] =
    Object.keys(BREADCRUMB_TOKENS);

  /** Current value of a token, set on this trail or the default. */
  getToken(name: string): string | undefined {
    const key = name.replace(/^--war-breadcrumb-/, '');
    if (!(key in BREADCRUMB_TOKENS)) return undefined;
    return (
      this.style.getPropertyValue(`--war-breadcrumb-${key}`) ||
      BREADCRUMB_TOKENS[key]
    );
  }

  /** Version of the exported theme format. */
  get themeVersion(): number {
    return THEME_VERSION;
  }

  private applyTokens(): void {
    const wanted = {
      ...(DENSITY_TOKENS[this.density] ?? {}),
      ...(this.brandColor ? generateTheme(this.brandColor) : {}),
      ...cleanTokens(this.tokens),
    };
    for (const name of this.appliedTokens)
      if (!(name in wanted))
        this.style.removeProperty(`--war-breadcrumb-${name}`);
    for (const [name, value] of Object.entries(wanted))
      this.style.setProperty(`--war-breadcrumb-${name}`, value);
    this.appliedTokens = new Set(Object.keys(wanted));
  }

  private appliedTokens = new Set<string>();

  /** Changes the theme of this trail only, optionally with a short fade. */
  setTheme(theme: 'auto' | 'light' | 'dark' | 'high-contrast'): void {
    const previous = this.theme;
    if (previous === theme) return;
    if (this.themeTransition) {
      this.style.setProperty('transition', 'color 0.2s, background-color 0.2s');
      globalThis.clearTimeout(this.themeSwitchTimer);
      this.themeSwitchTimer = globalThis.setTimeout(
        () => this.style.removeProperty('transition'),
        250,
      );
    }
    this.theme = theme;
    this.emit('breadcrumb-theme-change', { theme, previous });
    this.dispatchEvent(
      new CustomEvent('themechange', {
        detail: { theme, previous },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /** Serialises the theme and tokens. */
  exportTheme(): string {
    return JSON.stringify({
      themeVersion: THEME_VERSION,
      theme: this.theme,
      tokens: cleanTokens(this.tokens),
    });
  }

  /** Applies a theme file; invalid or newer files are rejected. */
  importTheme(json: string): boolean {
    const file = parseTheme(json);
    if (!file) return false;
    this.tokens = file.tokens;
    this.theme = file.theme as 'auto';
    return true;
  }

  /** Switches the language and rewrites linked paths. */
  switchLocale(locale: string): void {
    const previous = this.effectiveLocale;
    const route = lookupLocale(this.localeRoutes, locale, this.fallbackLocales);
    if (Array.isArray(route)) this.items = route as WarBreadcrumbItem[];
    else if (typeof route === 'string') {
      const old = lookupLocale(this.localeRoutes, previous, []);
      const from = typeof old === 'string' ? old : '';
      this.items = this.items.map((item) =>
        item.href && from && item.href.startsWith(from)
          ? { ...item, href: route + item.href.slice(from.length) }
          : item.href && !from
            ? { ...item, href: route + item.href }
            : item,
      );
    }
    this.locale = locale;
    this.emit('breadcrumb-locale-change', { locale, previous });
    this.dispatchEvent(
      new CustomEvent('localechange', {
        detail: { locale, previous },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /** Reads server-rendered children into items. */
  hydrate(): void {
    if (this.items.length) return;
    const found = adoptTrail(this);
    if (found.length) this.items = found;
  }

  /** Markup for server rendering. */
  static renderStatic(
    items: readonly WarBreadcrumbItem[],
    label?: string,
  ): string {
    return staticTrailHtml(items, label);
  }

  /** Test hook: copies of the rendered items. */
  getItems(): WarBreadcrumbItem[] {
    return this.trail.map((item) => ({ ...item }));
  }

  /** Resolves when rendering, label loading and menus are done. */
  async whenIdle(): Promise<void> {
    do await this.updateComplete;
    while (this.pending.size || this.isUpdatePending);
  }

  /** Time source that tests can freeze. */
  now(): number {
    return this.freezeTime > 0 ? this.freezeTime : Date.now();
  }

  /** Deterministic ids in test mode. */
  nextId(): string {
    this.idCounter++;
    return this.testMode
      ? `war-breadcrumb-${this.seed}-${this.idCounter}`
      : `war-breadcrumb-${Math.random().toString(36).slice(2, 8)}-${this.idCounter}`;
  }

  /** Work done by the last renders. */
  get renderStats(): {
    renders: number;
    itemsUpdated: number;
    remeasures: number;
  } {
    return {
      renders: this.renderCount,
      itemsUpdated: this.itemsUpdated,
      remeasures: this.remeasures,
    };
  }

  /** Runs several changes and resolves after the single resulting render. */
  async batch(
    change: () => void,
  ): Promise<{ renders: number; itemsUpdated: number }> {
    const before = this.renderCount;
    const updated = this.itemsUpdated;
    change();
    await this.updateComplete;
    return {
      renders: this.renderCount - before,
      itemsUpdated: this.itemsUpdated - updated,
    };
  }

  /** Width of a label in characters, cached. */
  measure(label: string): number {
    let width = this.measureCache.get(label);
    if (width === undefined) {
      width = [...label].length;
      this.measureCache.set(label, width);
    }
    return width;
  }

  /** Layout movement in pixels between the last two renders. */
  get layoutShift(): number {
    return this.shift;
  }

  /** Forgets cached labels older than the ttl. */
  private expireLabels(): void {
    if (this.cacheTtl <= 0) return;
    const limit = Date.now() - this.cacheTtl;
    for (const [id, stamp] of this.cacheStamps)
      if (stamp < limit) {
        this.labelCache.delete(id);
        this.cacheStamps.delete(id);
      }
  }

  /** Drops label requests that are still waiting. */
  cancelPending(): void {
    this.resolverVersion++;
    this.pending.clear();
  }

  /** Releases listeners, timers and caches. */
  dispose(): void {
    globalThis.clearTimeout(this.resizeTimer);
    globalThis.clearTimeout(this.themeSwitchTimer);
    this.cancelPending();
    this.labelCache.clear();
    this.cacheStamps.clear();
    this.measureCache.clear();
    this.prefetched.clear();
    this.loaded.clear();
    const cleanups = [...this.disposables];
    this.disposables.clear();
    for (const cleanup of cleanups) cleanup();
    this.observer = undefined;
    this.disposed = true;
  }

  private disposed = false;

  /** What is held in memory right now. */
  get memoryStats(): {
    listeners: number;
    cacheEntries: number;
    pending: number;
    disposed: boolean;
  } {
    return {
      listeners: this.disposables.size,
      cacheEntries: this.labelCache.size + this.measureCache.size,
      pending: this.pending.size,
      disposed: this.disposed,
    };
  }

  /** Loads an optional module once. */
  loadModule(name: string): Promise<unknown> {
    const known = this.loaded.get(name);
    if (known) return known;
    const loader = this.modules?.[name];
    const promise = (loader ? loader() : Promise.reject(new Error(name))).then(
      (module) => {
        this.emit('breadcrumb-module-loaded', { name });
        this.dispatchEvent(
          new CustomEvent('moduleloaded', {
            detail: { name },
            bubbles: true,
            composed: true,
          }),
        );
        return module;
      },
      (reason: unknown) => {
        this.loaded.delete(name);
        throw reason;
      },
    );
    void promise.catch(() => undefined);
    this.loaded.set(name, promise);
    return promise;
  }

  /** Timings of the renders so far. */
  getMetrics(): {
    renders: number;
    lastRender: number;
    averageRender: number;
    maxRender: number;
  } {
    const count = this.samples.length;
    const total = this.samples.reduce((sum, value) => sum + value, 0);
    return {
      renders: this.renderCount,
      lastRender: this.samples.at(-1) ?? 0,
      averageRender: count ? total / count : 0,
      maxRender: count ? Math.max(...this.samples) : 0,
    };
  }

  private afterRender(): void {
    this.renderCount++;
    const signature = this.trail.map(
      (item) => `${item.id ?? ''}|${item.label}|${item.href ?? ''}`,
    );
    this.itemsUpdated += signature.filter(
      (entry, index) => entry !== this.lastSignature[index],
    ).length;
    this.lastSignature = signature;
    this.applyTokens();
    if (this.reserveHeight)
      this.style.setProperty('min-block-size', this.reserveHeight);
    else this.style.removeProperty('min-block-size');
    if (this.themeTransition) this.setAttribute('data-theme-transition', '');
    else this.removeAttribute('data-theme-transition');
    const height = this.getBoundingClientRect?.().height ?? 0;
    this.shift = this.lastHeight < 0 ? 0 : Math.abs(height - this.lastHeight);
    this.lastHeight = height;
    this.expireLabels();
    const root = this.renderRoot;
    const rows = Array.from(root.querySelectorAll<HTMLElement>('ol > li'));
    const current = this.activeIndexForDom();
    rows.forEach((row, index) => {
      row.setAttribute('data-testid', `breadcrumb-item-${index}`);
      row.toggleAttribute('data-current', index === current);
    });
    root.querySelector('nav')?.setAttribute('data-testid', 'breadcrumb');
    for (const element of root.querySelectorAll<HTMLElement>(
      'ol [part="label"], ol a[part="link"]',
    )) {
      if (this.labelDir !== 'auto') element.setAttribute('dir', this.labelDir);
      else if (this.autoDetectDir) {
        const found = detectDir(element.textContent ?? '');
        if (found) element.setAttribute('dir', found);
      } else element.removeAttribute('dir');
    }
    for (const row of this.renderRoot.querySelectorAll('[part="error"]'))
      void row;
    if (this.metrics) {
      const took = globalThis.performance.now() - this.renderStarted;
      this.samples.push(took);
      if (this.samples.length > 100) this.samples.shift();
      if (this.metricsMarks) {
        globalThis.performance.mark?.('war-breadcrumb-render-end');
        try {
          globalThis.performance.measure?.(
            'war-breadcrumb-render',
            'war-breadcrumb-render-start',
            'war-breadcrumb-render-end',
          );
        } catch {
          /* marks may be missing */
        }
      }
      this.emit('breadcrumb-metrics', this.getMetrics());
    }
  }

  private activeIndexForDom(): number {
    const items = this.trail;
    return items.length ? this.activeIndex(items) : -1;
  }

  private onPrefetch(item: WarBreadcrumbItem, index: number): void {
    const href = safeHref(item.href);
    if (!this.prefetch || !href || this.prefetched.has(href)) return;
    if (this.prefetchLimit > 0 && this.prefetched.size >= this.prefetchLimit)
      return;
    this.prefetched.add(href);
    globalThis.setTimeout(
      () => this.emit('breadcrumb-prefetch', { item, index, href }),
      this.prefetchDelay,
    );
  }

  private sectionElement(item: WarBreadcrumbItem): HTMLElement | null {
    const id = item.href?.startsWith('#') ? item.href.slice(1) : '';
    if (!id) return null;
    const root = this.getRootNode() as Document | ShadowRoot;
    return root.getElementById?.(id) ?? document.getElementById(id);
  }

  private scrollToSection(item: WarBreadcrumbItem): void {
    const element = this.sectionElement(item);
    if (!element) return;
    const container = this.scrollContainer;
    if (container) {
      const top =
        element.getBoundingClientRect().top -
        container.getBoundingClientRect().top +
        container.scrollTop -
        this.scrollOffset;
      container.scrollTo?.({ top, behavior: this.scrollBehavior });
    } else {
      const top =
        element.getBoundingClientRect().top +
        window.scrollY -
        this.scrollOffset;
      window.scrollTo?.({ top, behavior: this.scrollBehavior });
    }
  }

  private bindSections(): void {
    const key = `${this.sectionTrail}|${this.scrollContainer ? 'c' : 'w'}`;
    if (key === this.sectionKey) return;
    this.sectionKey = key;
    this.sectionCleanup?.();
    this.sectionCleanup = undefined;
    if (!this.sectionTrail) return;
    const source: HTMLElement | Window = this.scrollContainer ?? window;
    const update = () => {
      let active = -1;
      const base = this.scrollContainer?.getBoundingClientRect().top ?? 0;
      this.trail.forEach((item, index) => {
        const element = this.sectionElement(item);
        if (
          element &&
          element.getBoundingClientRect().top - base <= this.scrollOffset + 1
        )
          active = index;
      });
      if (active >= 0 && active !== this.currentIndex) {
        this.currentIndex = active;
        this.emit('breadcrumb-section-change', { index: active });
      }
    };
    source.addEventListener('scroll', update, { passive: true });
    this.sectionCleanup = () => source.removeEventListener('scroll', update);
    this.disposables.add(() => this.sectionCleanup?.());
  }

  private measured = 0;
  private menuOpen = false;
  private lastHidden = -1;
  private observer: ResizeObserver | undefined;

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.persistKey && !this.items.length) this.restore();
    if (this.ssr || this.staticFallback) this.hydrate();
    if (this.defaultExpanded && !this.hasUpdated) this.expanded = true;
    for (const name of this.preload) void this.loadModule(name);
    void this.ownerDocument.fonts?.ready?.then(() => {
      this.measureCache.clear();
      this.remeasures++;
    });
    window.addEventListener('popstate', this.onPopState);
    this.disposables.add(() => {
      window.removeEventListener('popstate', this.onPopState);
      WarBreadcrumb.groups.get(this.groupName)?.delete(this);
      this.groupName = '';
      if (this.originalTitle !== undefined) document.title = this.originalTitle;
      this.originalTitle = undefined;
    });
    if (typeof ResizeObserver === 'undefined') return;
    this.observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width ?? 0;
      if (Math.abs(width - this.measured) < 1) return;
      this.measured = width;
      if (this.resizeDebounce > 0) {
        globalThis.clearTimeout(this.resizeTimer);
        this.resizeTimer = globalThis.setTimeout(() => {
          this.remeasures++;
          this.requestUpdate();
        }, this.resizeDebounce);
        return;
      }
      this.remeasures++;
      this.requestUpdate();
    });
    this.observer.observe(this);
    this.disposables.add(() => this.observer?.disconnect());
  }

  private readonly onPopState = (event: PopStateEvent): void => {
    if (!this.syncHistory) return;
    const state = event.state as { breadcrumbIndex?: number } | null;
    if (typeof state?.breadcrumbIndex === 'number') {
      this.currentIndex = state.breadcrumbIndex;
      this.historyIndex = state.breadcrumbIndex;
    }
  };

  private get width(): number {
    return this.containerWidth > 0 ? this.containerWidth : this.measured;
  }

  private setExpanded(expanded: boolean): void {
    if (!this.controlled) this.expanded = expanded;
    this.menuOpen = false;
    this.emit('breadcrumb-expand-change', { expanded });
    this.onChange?.(expanded);
    void this.updateComplete.then(() => {
      const root = this.renderRoot;
      if (expanded && this.focusOnExpand !== 'none') {
        const links = Array.from(
          root.querySelectorAll<HTMLElement>('a[part="link"]'),
        );
        const target =
          this.focusOnExpand === 'current'
            ? root.querySelector<HTMLElement>('[aria-current]')
            : links[this.itemsBeforeCollapse];
        (target ?? links[0])?.focus();
      } else if (!expanded && this.focusOnCollapse === 'ellipsis')
        root.querySelector<HTMLElement>('[part="ellipsis"]')?.focus();
    });
  }

  /** Collapses the trail again after an expand. */
  collapseTrail(): void {
    this.setExpanded(false);
  }

  private announceChange(text: string): void {
    this.announcement = text;
  }

  private readonly onListKey = (event: KeyboardEvent): void => {
    if (this.keyboard !== 'roving') return;
    const links = Array.from(
      this.renderRoot.querySelectorAll<HTMLElement>(
        'ol a[part="link"], ol [part="ellipsis"]',
      ),
    );
    const at = links.indexOf(event.target as HTMLElement);
    if (at < 0) return;
    const rtl = this.keyDirection === 'logical' && this.direction === 'rtl';
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    const next =
      event.key === forward
        ? at + 1
        : event.key === back
          ? at - 1
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? links.length - 1
              : -1;
    if (next < 0) return;
    event.preventDefault();
    links[(next + links.length) % links.length]?.focus();
  };

  protected override willUpdate(changes: PropertyValues<this>): void {
    if (changes.has('labelResolver')) {
      this.resolverVersion++;
      this.labelCache.clear();
      this.pending.clear();
    }
    if (this.routerAdapter || this.routes) {
      const table = this.routes ?? this.routerAdapter?.routes ?? [];
      const path =
        this.routerAdapter?.currentPath() ??
        globalThis.location?.pathname ??
        '/';
      if (!this.items.length || changes.has('routerAdapter'))
        this.items = routesTrail(table, path);
    }
    {
      if (this.adapter && this.data !== undefined) {
        this.model = runAdapter(this.adapter, this.data);
      } else if (this.currentId !== undefined && Array.isArray(this.tree)) {
        const result = hierarchyTrail(
          this.tree,
          this.currentId,
          this.idField,
          this.parentField,
        );
        this.model = result.items;
        if (result.cycle)
          queueMicrotask(() =>
            this.emit('breadcrumb-path-error', { reason: 'cycle' }),
          );
      } else {
        this.model = this.fromUrl
          ? urlTrail(
              this.fromUrl,
              this.segmentLabels ?? {},
              this.labelFormatter ??
                (this.decodeSegments || this.titleCase
                  ? (segment: string) =>
                      readableSegment(
                        segment,
                        this.decodeSegments,
                        this.titleCase,
                      )
                  : undefined),
            )
          : Array.isArray(this.items)
            ? this.items
            : [];
      }
      this.model = this.finalize(this.model);
    }
  }

  private lastAnnounced = '';

  protected override updated(): void {
    this.afterRender();
    if (this.announce) {
      const items = this.trail;
      const index = this.activeIndex(items);
      const label = items[index]?.label ?? '';
      if (this.lastAnnounced && label && label !== this.lastAnnounced)
        this.announceChange(
          this.announceLevel === 'detailed'
            ? this.msg('breadcrumbNavigatedDetail', {
                label,
                n: index + 1,
                total: items.length,
              })
            : this.msg('breadcrumbNavigated', { label }),
        );
      this.lastAnnounced = label;
    }
    this.bindSections();
    this.syncDocument();
    if (this.overflowMode === 'scroll' && this.scrollToCurrent) {
      const current = this.renderRoot.querySelector('[aria-current]');
      (current as HTMLElement | null)?.scrollIntoView?.({
        inline: 'end',
        block: 'nearest',
      });
    }
    const hidden = this.hiddenCount;
    if (hidden !== this.lastHidden) {
      const first = this.lastHidden === -1;
      this.lastHidden = hidden;
      if (!first) this.emit('breadcrumb-collapse-change', { hidden });
    }
    if (this.sticky && this.stickyOffset)
      this.style.setProperty(
        '--war-breadcrumb-sticky-offset',
        this.stickyOffset,
      );
    else this.style.removeProperty('--war-breadcrumb-sticky-offset');
    const resolver = this.labelResolver;
    if (!resolver) return;
    const version = this.resolverVersion;
    for (const { id } of this.model) {
      if (!id || this.labelCache.has(id) || this.pending.has(id)) continue;
      this.pending.add(id);
      void Promise.resolve()
        .then(() => resolver(id))
        .then(
          (label) => this.saveLabel(id, label || id, version),
          () => this.saveLabel(id, id, version),
        );
    }
  }

  private saveLabel(id: string, label: string, version: number): void {
    if (version !== this.resolverVersion) return;
    this.pending.delete(id);
    this.labelCache.set(id, label);
    this.cacheStamps.set(id, Date.now());
    this.requestUpdate();
  }

  private get trail(): readonly WarBreadcrumbItem[] {
    const items = this.localized(this.model.length ? this.model : this.empty());
    if (
      this.root === 'none' ||
      (this.hideRootAtFirstLevel && items.length <= 1)
    )
      return items;
    const label = this.rootLabel || this.msg('breadcrumbHome');
    const href = safeHref(this.rootHref);
    if (
      items[0] &&
      (href ? safeHref(items[0].href) === href : items[0].label === label)
    )
      return items;
    return [
      {
        label,
        ...(href ? { href } : {}),
        ...(this.root !== 'text'
          ? { icon: '⌂', iconOnly: this.root === 'icon' }
          : {}),
      },
      ...items,
    ];
  }

  protected override render() {
    const started = this.metrics ? globalThis.performance.now() : 0;
    if (this.metrics && this.metricsMarks)
      globalThis.performance.mark?.('war-breadcrumb-render-start');
    this.renderStarted = started;
    const items = this.trail;
    const currentIndex = this.activeIndex(items);
    if (!items.length && this.emptyTemplate && !this.error)
      return html`<div part="empty">${this.emptyTemplate()}</div>`;
    const named = this.labelledBy
      ? undefined
      : this.label || this.msg('breadcrumbNavigation');
    return html`<nav
      part="navigation"
      role=${this.landmark === 'region' ? 'region' : nothing}
      aria-label=${ifDefined(named)}
      aria-labelledby=${ifDefined(this.labelledBy || undefined)}
    >
      ${
        this.error
          ? html`<span part="error" role="alert">${this.errorText}</span>`
          : nothing
      }
      ${
        this.editing
          ? this.renderEditor()
          : html`<ol
              part="list"
              role=${this.listSemantics === 'list' ? 'list' : nothing}
              style=${this.listStyle()}
              @keydown=${this.onListKey}
            >
              ${this.renderEntries(items, currentIndex)}
            </ol>`
      }
      ${this.renderTools()} ${shortcutHelp(this.shortcuts && this.helpOpen)}
      <span
        class="visually-hidden"
        part="announcer"
        role="status"
        aria-live=${this.announceLevel === 'detailed' ? 'assertive' : 'polite'}
        >${this.announce ? this.announcement : ''}</span
      >
    </nav>`;
  }

  private get hiddenCount(): number {
    const items = this.trail;
    const index = this.activeIndex(items);
    return this.entries(items, index).reduce(
      (sum, entry) => sum + (entry.kind === 'gap' ? entry.hidden.length : 0),
      0,
    );
  }

  private entries(items: readonly WarBreadcrumbItem[], currentIndex: number) {
    const width = this.width;
    const byWidth =
      width > 0
        ? limitForWidth(this.maxItemsByBreakpoint ?? {}, width)
        : undefined;
    const budget =
      this.responsive && width > 0
        ? Math.max(8, Math.floor(width / 8))
        : this.characterBudget;
    if (!this.collapse || this.expanded || this.overflowMode === 'scroll')
      return collapseTrail(items, currentIndex, {
        maxItems: 0,
        before: 0,
        after: 0,
        characterBudget: 0,
      });
    return collapseTrail(items, currentIndex, {
      maxItems: byWidth ?? this.maxItems,
      before: this.itemsBeforeCollapse,
      after: this.itemsAfterCollapse,
      characterBudget: budget,
    });
  }

  private renderEntries(
    items: readonly WarBreadcrumbItem[],
    currentIndex: number,
  ) {
    const width = this.width;
    if (
      this.mobileMode === 'back' &&
      width > 0 &&
      width < this.breakpoint &&
      items.length > 1
    ) {
      const parentIndex = Math.max(0, currentIndex - 1);
      const parent = items[parentIndex] as WarBreadcrumbItem;
      const href = safeHref(parent.href);
      return html`<li part="item" data-back>
        ${
          href
            ? html`<a part="link" href=${href}
                ><span aria-hidden="true">‹ </span>${parent.label}</a
              >`
            : html`<span part="label"
                ><span aria-hidden="true">‹ </span>${parent.label}</span
              >`
        }
      </li>`;
    }
    return this.entries(items, currentIndex).map((entry, position) =>
      entry.kind === 'item'
        ? keyed(
            `${entry.index}:${entry.item.label}`,
            this.renderItem(
              entry.item,
              entry.index,
              entry.index === currentIndex,
            ),
          )
        : this.renderGap(entry.hidden, position),
    );
  }

  private renderGap(
    hidden: readonly { item: WarBreadcrumbItem; index: number }[],
    position: number,
  ) {
    const label =
      this.ellipsisLabel ||
      this.msg('breadcrumbMoreCount', { n: hidden.length });
    const menu = this.overflowMode === 'menu';
    const button = html`<button
      type="button"
      part="ellipsis"
      aria-label=${label}
      aria-expanded=${menu ? String(this.menuOpen) : 'false'}
      aria-haspopup=${menu ? 'true' : nothing}
      @click=${() => {
        if (menu) {
          this.menuOpen = !this.menuOpen;
          this.requestUpdate();
        } else this.setExpanded(true);
      }}
    >
      …
    </button>`;
    const preview = hidden.map(({ item }) => item.label).join(' / ');
    return html`<li part="item" data-gap>
      ${position > 0 ? this.renderSeparator() : nothing}
      ${
        this.previewHidden && !menu
          ? html`<war-tooltip
              .content=${preview}
              .openDelay=${this.previewDelay}
              >${button}</war-tooltip
            >`
          : button
      }
      ${
        menu && this.menuOpen
          ? html`<ul
              part="menu"
              role="list"
              data-placement=${this.menuPlacement}
            >
              ${hidden.map(
                ({ item }) =>
                  html`<li>
                    ${
                      safeHref(item.href)
                        ? html`<a
                            part="link"
                            href=${safeHref(item.href) as string}
                            >${item.label}</a
                          >`
                        : html`<span part="label">${item.label}</span>`
                    }
                  </li>`,
              )}
            </ul>`
          : nothing
      }
    </li>`;
  }

  private listStyle(): string {
    const gap = this.gap || undefined;
    const row = this.lineGap || undefined;
    const value = [
      row || gap ? `row-gap:${row ?? gap}` : '',
      gap ? `column-gap:${gap}` : '',
    ]
      .filter(Boolean)
      .join(';');
    return this.animated || this.transition !== 'none'
      ? `${value};--war-breadcrumb-duration:${this.animationDuration}ms`
      : value;
  }

  private renderSeparator() {
    const custom = this.separatorTemplate?.();
    const slotted = this.querySelector(':scope > [slot="separator"]');
    return html`<span
      part="separator"
      aria-hidden=${this.decorative ? 'true' : nothing}
      >${
        custom ??
        (slotted
          ? (slotted.textContent ?? '')
          : this.mode === 'filesystem'
            ? fileSeparator(this.rootStyle, this.effectiveSeparator)
            : this.effectiveSeparator)
      }</span
    >`;
  }

  private renderItem(item: WarBreadcrumbItem, index: number, current: boolean) {
    const href =
      item.disabled || (current && !this.linkCurrent)
        ? undefined
        : safeHref(item.href);
    const rel = new Set(item.rel?.split(/\s+/).filter(Boolean));
    const target = this.linkTarget(item);
    const external = this.isExternal(item);
    if (target.toLowerCase() === '_blank') {
      rel.delete('opener');
      rel.add('noopener');
    }
    if (external) {
      rel.delete('opener');
      rel.add('noopener');
      rel.add('noreferrer');
    }
    const currentPage = current ? this.currentValue : nothing;
    const icon = item.icon
      ? html`<span part="icon" inert aria-hidden="true"
          >${typeof item.icon === 'string' ? item.icon : item.icon.cloneNode(true)}</span
        >`
      : nothing;
    const resolved =
      item.id && this.labelResolver
        ? (this.labelCache.get(item.id) ?? this.placeholder)
        : item.label;
    const label =
      this.labelMode === 'short' && item.shortLabel
        ? item.shortLabel
        : resolved;
    const iconMode = this.labelMode === 'icon' && !!item.icon;
    const limit = current ? this.currentMaxWidth : this.itemMaxWidth;
    const text = html`<span
      class=${(item.icon && item.iconOnly) || iconMode ? 'visually-hidden' : nothing}
      >${label}</span
    >`;
    const defaultContent =
      item.iconPosition === 'after'
        ? html`${text}${icon}`
        : html`${icon}${text}`;
    const content = this.itemTemplate
      ? this.itemTemplate({ ...item, label }, index, {
          current,
          disabled: !!item.disabled,
        })
      : html`<slot name=${`item-${index}`}>${defaultContent}</slot>`;
    const step = href
      ? html`<a
          part="link"
          ?data-truncate=${item.truncate}
          ?data-limit=${!!limit}
          style=${limit ? `--war-breadcrumb-limit:${limit}` : nothing}
          title=${limit && !item.title ? label : nothing}
          href=${href}
          target=${target || nothing}
          rel=${[...rel].join(' ') || nothing}
          aria-current=${currentPage}
          @click=${(event: MouseEvent) => this.onLinkClick(event, item, index)}
          @pointerenter=${() => this.onPrefetch(item, index)}
          @focus=${() => this.onPrefetch(item, index)}
          >${content}${
            this.externalIcon && external
              ? html`<span part="external" aria-hidden="true"> ↗</span
                  ><span class="visually-hidden"> (external)</span>`
              : nothing
          }</a
        >`
      : html`<span
          part="label"
          ?data-truncate=${item.truncate}
          ?data-limit=${!!limit}
          style=${limit ? `--war-breadcrumb-limit:${limit}` : nothing}
          title=${limit && !item.title ? label : nothing}
          aria-current=${currentPage}
          aria-disabled=${item.disabled ? 'true' : nothing}
          tabindex=${!item.disabled && (item.tooltip || item.title || item.truncate) ? 0 : nothing}
          >${content}</span
        >`;
    const tooltip = item.tooltip || item.title || (item.truncate ? label : '');
    const kind = current && this.childrenMenu ? 'children' : 'siblings';
    const hasMenu =
      (kind === 'siblings' ? this.siblingsMenu : this.childrenMenu) &&
      (!!this.loadItems || (item[kind]?.length ?? 0) > 0);
    const menuKey = `${kind}-${index}`;
    const split = hasMenu && (this.splitItems || current);
    const trigger = hasMenu
      ? html`<button
          type="button"
          part="menu-button"
          aria-haspopup="menu"
          aria-expanded=${String(this.menu?.key === menuKey)}
          aria-label=${this.msg(
            kind === 'siblings' ? 'breadcrumbSiblings' : 'breadcrumbChildren',
          )}
          @click=${() => void this.openItemMenu(index, kind)}
        >
          ▾
        </button>`
      : nothing;
    const total = this.trail.length;
    return html`<li
      part="item"
      aria-setsize=${this.reportSetSize ? total : nothing}
      aria-posinset=${this.reportSetSize ? index + 1 : nothing}
      ?data-drop-over=${this.dropOver === index}
      @dragover=${
        this.dropTarget
          ? (event: DragEvent) => {
              if (
                !this.acceptsDrop(Array.from(event.dataTransfer?.types ?? []))
              )
                return;
              event.preventDefault();
              this.dropOver = index;
              this.requestUpdate();
            }
          : nothing
      }
      @dragleave=${
        this.dropTarget
          ? () => {
              this.dropOver = -1;
              this.requestUpdate();
            }
          : nothing
      }
      @drop=${
        this.dropTarget
          ? (event: DragEvent) => this.onDrop(event, item, index)
          : nothing
      }
      @contextmenu=${
        this.contextMenu && this.menuItems.length
          ? (event: MouseEvent) => {
              event.preventDefault();
              this.contextFor = index;
              this.requestUpdate();
            }
          : nothing
      }
    >
      ${index > 0 ? this.renderSeparator() : nothing}
      ${
        tooltip && !item.disabled
          ? html`<war-tooltip
              .content=${tooltip}
              .openDelay=${this.tooltipDelay}
              .onlyWhenTruncated=${!!item.truncate && !item.tooltip && !item.title}
              >${step}</war-tooltip
            >`
          : step
      }
      ${
        this.trailingSeparator && index === this.trail.length - 1
          ? this.renderSeparator()
          : nothing
      }
      ${split || !hasMenu ? trigger : nothing}
      ${
        hasMenu && this.menu?.key === menuKey
          ? this.renderMenu(this.menu.entries, index)
          : nothing
      }
      ${
        this.contextFor === index
          ? html`<div
              part="menu"
              role="menu"
              @keydown=${(event: KeyboardEvent) => this.onMenuKey(event)}
            >
              ${this.menuItems.map(
                (action) =>
                  html`<button
                    type="button"
                    part="menu-item"
                    role="menuitem"
                    @click=${() => {
                      this.contextFor = -1;
                      this.requestUpdate();
                      this.emit('breadcrumb-menu-action', {
                        action: action.id,
                        item,
                        index,
                      });
                    }}
                  >
                    ${action.label}
                  </button>`,
              )}
            </div>`
          : nothing
      }
      ${
        item.badge !== undefined && !(item.badge === 0 && item.hideZeroBadge)
          ? html`<span part="badge" data-color=${item.badgeColor ?? 'neutral'}
              >${formatNumber(item.badge, this.effectiveLocale, this.numberingSystem)}</span
            >`
          : nothing
      }
      ${
        item.disabled && item.disabledReason
          ? html`<span part="disabled-reason"> (${item.disabledReason})</span>`
          : nothing
      }
    </li>`;
  }
}

defineWarElement('breadcrumb', WarBreadcrumb);

declare global {
  interface HTMLElementTagNameMap {
    'war-breadcrumb': WarBreadcrumb;
  }
}
