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
import { safeHref } from '../icon-button/icon-sanitizer.js';

export type WarBreadcrumbTemplateResult = TemplateResult;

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
  }

  private measured = 0;
  private menuOpen = false;
  private lastHidden = -1;
  private observer: ResizeObserver | undefined;

  override connectedCallback(): void {
    super.connectedCallback();
    if (typeof ResizeObserver === 'undefined') return;
    this.observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width ?? 0;
      if (Math.abs(width - this.measured) < 1) return;
      this.measured = width;
      this.requestUpdate();
    });
    this.observer.observe(this);
    this.disposables.add(() => this.observer?.disconnect());
  }

  private get width(): number {
    return this.containerWidth > 0 ? this.containerWidth : this.measured;
  }

  private setExpanded(expanded: boolean): void {
    this.expanded = expanded;
    this.menuOpen = false;
    this.emit('breadcrumb-expand-change', { expanded });
  }

  protected override willUpdate(changes: PropertyValues<this>): void {
    if (changes.has('labelResolver')) {
      this.resolverVersion++;
      this.labelCache.clear();
      this.pending.clear();
    }
    if (
      changes.has('currentId') ||
      changes.has('tree') ||
      changes.has('idField') ||
      changes.has('parentField') ||
      changes.has('fromUrl') ||
      changes.has('items') ||
      changes.has('segmentLabels') ||
      changes.has('labelFormatter')
    ) {
      if (this.currentId !== undefined && Array.isArray(this.tree)) {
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
              this.labelFormatter,
            )
          : Array.isArray(this.items)
            ? this.items
            : [];
      }
    }
  }

  protected override updated(): void {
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
    this.requestUpdate();
  }

  private get trail(): readonly WarBreadcrumbItem[] {
    const items = this.model;
    if (
      this.root === 'none' ||
      (this.hideRootAtFirstLevel && items.length <= 1)
    )
      return items;
    const label = this.rootLabel || this.localize.message('breadcrumbHome');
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
    const items = this.trail;
    const marked = items.findIndex((item) => item.current);
    const currentIndex =
      this.currentIndex ?? (marked >= 0 ? marked : items.length - 1);
    return html`<nav
      part="navigation"
      aria-label=${this.localize.message('breadcrumbNavigation')}
    >
      <ol part="list" role="list" style=${this.listStyle()}>
        ${this.renderEntries(items, currentIndex)}
      </ol>
    </nav>`;
  }

  private get hiddenCount(): number {
    const items = this.trail;
    const marked = items.findIndex((item) => item.current);
    const index =
      this.currentIndex ?? (marked >= 0 ? marked : items.length - 1);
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
        ? this.renderItem(entry.item, entry.index, entry.index === currentIndex)
        : this.renderGap(entry.hidden, position),
    );
  }

  private renderGap(
    hidden: readonly { item: WarBreadcrumbItem; index: number }[],
    position: number,
  ) {
    const label = this.localize.message('breadcrumbMore');
    const menu = this.overflowMode === 'menu';
    const button = html`<button
      type="button"
      part="ellipsis"
      aria-label=${label}
      aria-expanded=${menu ? String(this.menuOpen) : nothing}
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
    return this.animated
      ? `${value};--war-breadcrumb-duration:${this.animationDuration}ms`
      : value;
  }

  private renderSeparator() {
    const custom = this.separatorTemplate?.();
    return html`<span part="separator" aria-hidden="true"
      >${custom ?? this.separator}</span
    >`;
  }

  private renderItem(item: WarBreadcrumbItem, index: number, current: boolean) {
    const href =
      item.disabled || (current && !this.linkCurrent)
        ? undefined
        : safeHref(item.href);
    const rel = new Set(item.rel?.split(/\s+/).filter(Boolean));
    if (item.target?.toLowerCase() === '_blank') {
      rel.delete('opener');
      rel.add('noopener');
    }
    const currentPage = current ? 'page' : nothing;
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
          target=${item.target || nothing}
          rel=${[...rel].join(' ') || nothing}
          aria-current=${currentPage}
          >${content}</a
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
    return html`<li part="item">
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
      ${
        item.badge !== undefined && !(item.badge === 0 && item.hideZeroBadge)
          ? html`<span part="badge" data-color=${item.badgeColor ?? 'neutral'}
              >${item.badge}</span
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
