import {
  css,
  html,
  nothing,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { devWarn } from '../../base/dev-warn.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { paginationRange, type WarPaginationItem } from './pagination-items.js';

export type WarPaginationClampPolicy = 'clamp' | 'clamp-and-emit';
export type WarPaginationDisabledStrategy = 'native' | 'aria';

/** Boolean that defaults to true and is turned off with `="false"`. */
const onByDefault = {
  fromAttribute: (value: string | null) => value !== 'false',
};

const GLYPHS = { first: '«', previous: '‹', next: '›', last: '»' } as const;
const NAMES = {
  first: 'paginationFirst',
  previous: 'paginationPrevious',
  next: 'paginationNext',
  last: 'paginationLast',
} as const;

/**
 * Numbered page navigation.
 *
 * @tag war-pagination
 *
 * @fires {CustomEvent<{ page: number; previousPage: number }>} war-page-change - The user or a method changed the page.
 * @fires {CustomEvent<{ requested: number; applied: number }>} war-page-corrected - An out-of-range page was clamped (`clamp-and-emit` only).
 * @fires {CustomEvent<{ message: string }>} war-config-warning - The totals are contradictory or invalid.
 * @csspart nav - The navigation landmark.
 * @csspart item - A page number or step control.
 * @csspart ellipsis - A truncation mark.
 */
export class WarPagination extends WarElement {
  static override properties = {
    page: { type: Number, reflect: true },
    pageSize: { type: Number, attribute: 'page-size' },
    totalItems: { type: Number, attribute: 'total-items' },
    totalPages: { type: Number, attribute: 'total-pages' },
    siblingCount: { type: Number, attribute: 'sibling-count' },
    boundaryCount: { type: Number, attribute: 'boundary-count' },
    ellipsisMinGap: { type: Number, attribute: 'ellipsis-min-gap' },
    showPrevButton: { attribute: 'show-prev-button', converter: onByDefault },
    showNextButton: { attribute: 'show-next-button', converter: onByDefault },
    showFirstButton: { type: Boolean, attribute: 'show-first-button' },
    showLastButton: { type: Boolean, attribute: 'show-last-button' },
    clampPolicy: { attribute: 'clamp-policy' },
    emptyPageCount: { type: Number, attribute: 'empty-page-count' },
    hideWhenEmpty: { type: Boolean, attribute: 'hide-when-empty' },
    label: {},
    labelledby: {},
    landmark: { converter: onByDefault },
    currentValue: { attribute: 'current-value' },
    disabled: { type: Boolean, reflect: true },
    disabledStrategy: { attribute: 'disabled-strategy' },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        display: block;
      }
      ul {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-xs);
        margin: 0;
        padding: 0;
        list-style: none;
      }
      button,
      [part='ellipsis'] {
        display: inline-block;
        min-inline-size: var(--war-control-block-size);
        min-block-size: var(--war-control-block-size);
        text-align: center;
      }
      button {
        font: inherit;
        color: inherit;
        background: var(--war-color-surface);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        cursor: pointer;
      }
      button[aria-current] {
        background: var(--war-color-primary);
        border-color: var(--war-color-primary);
        color: var(--war-color-on-primary);
        font-weight: var(--war-font-weight-semibold);
      }
      button:disabled,
      button[aria-disabled='true'] {
        border-style: dashed;
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      :host(:dir(rtl)) .glyph {
        display: inline-block;
        transform: scaleX(-1);
      }
    `,
  ];

  /** Current page, starting at 1. */
  declare page: number;
  declare pageSize: number;
  /** Takes precedence over `totalPages`. */
  declare totalItems: number | undefined;
  declare totalPages: number | undefined;
  declare siblingCount: number;
  declare boundaryCount: number;
  declare ellipsisMinGap: number;
  declare showPrevButton: boolean;
  declare showNextButton: boolean;
  declare showFirstButton: boolean;
  declare showLastButton: boolean;
  declare clampPolicy: WarPaginationClampPolicy;
  /** Page count reported for an empty dataset: 0 or 1. */
  declare emptyPageCount: number;
  declare hideWhenEmpty: boolean;
  /** Accessible name of the landmark; localized "Pagination" by default. */
  declare label: string | undefined;
  /** Id of an element, in the same tree, whose text names the landmark. */
  declare labelledby: string | undefined;
  declare landmark: boolean;
  /** Value of `aria-current` on the current page. */
  declare currentValue: string;
  declare disabled: boolean;
  declare disabledStrategy: WarPaginationDisabledStrategy;

  private readonly localize = new LocalizeController(this);
  private warned = '';

  constructor() {
    super();
    this.page = 1;
    this.pageSize = 10;
    this.siblingCount = 1;
    this.boundaryCount = 1;
    this.ellipsisMinGap = 2;
    this.showPrevButton = true;
    this.showNextButton = true;
    this.showFirstButton = false;
    this.showLastButton = false;
    this.clampPolicy = 'clamp';
    this.emptyPageCount = 0;
    this.hideWhenEmpty = false;
    this.landmark = true;
    this.currentValue = 'page';
    this.disabled = false;
    this.disabledStrategy = 'native';
  }

  get isEmpty(): boolean {
    return this.totalItems !== undefined && !(this.totalItems > 0);
  }

  get pageCount(): number {
    if (this.isEmpty) return this.emptyPageCount === 1 ? 1 : 0;
    const size = this.pageSize >= 1 ? Math.floor(this.pageSize) : 10;
    const count =
      this.totalItems !== undefined
        ? Math.ceil(this.totalItems / size)
        : Math.floor(this.totalPages ?? 0);
    return count > 0 ? count : 0;
  }

  /** The page controls and page numbers, in display order. */
  get items(): WarPaginationItem[] {
    const count = this.pageCount;
    const page = this.clampPage(this.page);
    const items: WarPaginationItem[] = [];
    if (this.showFirstButton) items.push({ type: 'first', page: 1 });
    if (this.showPrevButton)
      items.push({ type: 'previous', page: Math.max(1, page - 1) });
    items.push(
      ...paginationRange(
        page,
        count,
        this.siblingCount,
        this.boundaryCount,
        this.ellipsisMinGap,
      ),
    );
    if (this.showNextButton)
      items.push({ type: 'next', page: Math.min(count, page + 1) });
    if (this.showLastButton) items.push({ type: 'last', page: count });
    return items;
  }

  /** Moves to a page, clamped to the valid range. Returns whether it moved. */
  goTo(page: number): boolean {
    if (this.disabled || this.isEmpty || this.pageCount === 0) return false;
    const next = this.clampPage(page);
    const previousPage = this.clampPage(this.page);
    if (next === previousPage) return false;
    this.page = next;
    this.emit('page-change', { page: next, previousPage });
    return true;
  }

  first(): boolean {
    return this.goTo(1);
  }

  previous(): boolean {
    return this.goTo(this.page - 1);
  }

  next(): boolean {
    return this.goTo(this.page + 1);
  }

  last(): boolean {
    return this.goTo(this.pageCount);
  }

  private clampPage(page: number): number {
    if (Number.isNaN(page)) return 1;
    const count = this.pageCount || (this.isEmpty ? 1 : Infinity);
    const applied = Math.max(1, Math.min(count, Math.floor(page)));
    return Number.isFinite(applied) ? applied : 1;
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    const { totalItems, totalPages } = this;
    let message = '';
    if (totalItems !== undefined && totalPages !== undefined)
      message = 'totalItems and totalPages are both set; totalItems is used.';
    else if (totalItems !== undefined && totalItems < 0)
      message = 'totalItems is negative; it is treated as 0.';
    else if (totalPages !== undefined && !Number.isInteger(totalPages))
      message = 'totalPages is fractional; it is rounded down.';
    if (message && message !== this.warned) {
      devWarn('war-pagination', message);
      this.emit('config-warning', { message });
    }
    this.warned = message;

    // Without a total the requested page cannot be judged yet.
    if (totalItems === undefined && totalPages === undefined) return;
    const requested = this.page;
    const applied = this.clampPage(requested);
    if (Object.is(applied, requested)) return;
    this.page = applied;
    if (this.clampPolicy === 'clamp-and-emit')
      this.emit('page-corrected', { requested, applied });
  }

  private name(): string {
    if (this.labelledby) {
      const root = this.getRootNode() as Document | ShadowRoot;
      const text = root.getElementById?.(this.labelledby)?.textContent?.trim();
      if (text) return text;
      devWarn('war-pagination', `No element with id "${this.labelledby}".`);
    }
    return this.label || this.localize.message('paginationLabel');
  }

  private renderItem(item: WarPaginationItem) {
    if (item.type === 'start-ellipsis' || item.type === 'end-ellipsis')
      return html`<li aria-hidden="true">
        <span part="ellipsis">…</span>
      </li>`;
    const target = item.page ?? 1;
    const page = this.clampPage(this.page);
    const count = this.pageCount;
    const current = item.type === 'page' && target === page;
    const edge =
      item.type === 'first' || item.type === 'previous'
        ? page <= 1
        : item.type !== 'page' && page >= count;
    const off = this.disabled || (item.type !== 'page' && (edge || count < 2));
    const aria = this.disabledStrategy === 'aria';
    const label =
      item.type === 'page'
        ? this.localize.message(
            target === count ? 'paginationLastPage' : 'paginationPage',
            { page: target },
          )
        : this.localize.message(NAMES[item.type]);
    return html`<li>
      <button
        type="button"
        part="item"
        data-type=${item.type}
        aria-label=${label}
        aria-current=${current ? this.currentValue : nothing}
        ?disabled=${off && !aria}
        aria-disabled=${off && aria ? 'true' : nothing}
        @click=${() => {
          if (!off) this.goTo(target);
        }}
      >
        ${
          item.type === 'page'
            ? target
            : html`<span class="glyph" aria-hidden="true"
                >${GLYPHS[item.type]}</span
              >`
        }
      </button>
    </li>`;
  }

  override render() {
    if (this.isEmpty && this.hideWhenEmpty) return nothing;
    const list = html`<ul>
      ${this.items.map((item) => this.renderItem(item))}
    </ul>`;
    return this.landmark
      ? html`<nav part="nav" aria-label=${this.name()}>${list}</nav>`
      : html`<div part="nav">${list}</div>`;
  }
}

defineWarElement('pagination', WarPagination);
