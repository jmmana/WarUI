import type { PropertyDeclarations } from 'lit';
import { type WarBreadcrumbItem, type WarBreadcrumbTemplateResult } from './breadcrumb-types.js';
import { BreadcrumbNavigationPropertiesBase } from './breadcrumb-base-navigation-properties.js';

/** Declares the items, root, gap, sticky, collapse, responsive and breakpoint properties of the breadcrumb. */
export class BreadcrumbContentPropertiesBase extends BreadcrumbNavigationPropertiesBase {
  static override properties: PropertyDeclarations = {
    items: { type: Array },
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
  };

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

  constructor() {
    super();
    this.items = [];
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
  }
}
