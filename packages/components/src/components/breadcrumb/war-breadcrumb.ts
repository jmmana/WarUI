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
      <ol part="list" role="list">
        ${items.map((item, index) => this.renderItem(item, index, index === currentIndex))}
      </ol>
    </nav>`;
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
    const label =
      item.id && this.labelResolver
        ? (this.labelCache.get(item.id) ?? this.placeholder)
        : item.label;
    const text = html`<span
      class=${item.icon && item.iconOnly ? 'visually-hidden' : nothing}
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
          href=${href}
          target=${item.target || nothing}
          rel=${[...rel].join(' ') || nothing}
          aria-current=${currentPage}
          >${content}</a
        >`
      : html`<span
          part="label"
          ?data-truncate=${item.truncate}
          aria-current=${currentPage}
          aria-disabled=${item.disabled ? 'true' : nothing}
          tabindex=${!item.disabled && (item.tooltip || item.title || item.truncate) ? 0 : nothing}
          >${content}</span
        >`;
    const tooltip = item.tooltip || item.title || (item.truncate ? label : '');
    return html`<li part="item">
      ${index > 0 ? html`<span part="separator" aria-hidden="true">/</span>` : nothing}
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
