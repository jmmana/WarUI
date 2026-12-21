import { html, nothing } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import type { WarPaginationItem } from './pagination-items.js';
import type { ControlType } from './pagination-types.js';
import { GLYPHS, SHORT, NAMES } from './pagination-constants.js';
import type { PaginationHost } from './pagination-host.js';

/** Executes name for WarPagination. */
export function name(host: PaginationHost): string {
  if (host.labelledby) {
    const root = host.getRootNode() as Document | ShadowRoot;
    const text = root.getElementById?.(host.labelledby)?.textContent?.trim();
    if (text) return text;
    devWarn('war-pagination', `No element with id "${host.labelledby}".`);
  }
  return host.label || host.text('paginationLabel');
}

/** Executes pageText for WarPagination. */
export function pageText(host: PaginationHost, page: number): string {
  if (host.formatPage) return host.formatPage(page);
  if (!host.numberingSystem) return String(page);
  return new Intl.NumberFormat(host.localize.locale, {
    numberingSystem: host.numberingSystem,
    useGrouping: false,
  }).format(page);
}

/** Executes isOff for WarPagination. */
export function isOff(host: PaginationHost, item: WarPaginationItem): boolean {
  if (host.disabled || host.loading) return true;
  if (item.type === 'page') return false;
  const page = host.clampPage(host.page);
  const count = host.pageCount;
  const back = item.type === 'first' || item.type === 'previous';
  return count < 2 || (back ? page <= 1 : page >= count);
}

/** Renders the ellipsis as a select of the omitted pages. */
function renderEllipsisMenu(host: PaginationHost, from: number, to: number, label: string) {
  const pages = Array.from(
    { length: Math.min(to - from + 1, 200) },
    (_, index) => from + index,
  );
  return html`<li>
    <span part="ellipsis"
      ><select
        aria-label=${label}
        ?disabled=${host.disabled || host.loading}
        @change=${(event: Event) => {
          const select = event.target as HTMLSelectElement;
          host.navigate(Number(select.value), 'click');
          select.value = '';
        }}
      >
        <option value="" selected>…</option>
        ${pages.map(
          (page) =>
            html`<option value=${page}>${host.pageText(page)}</option>`,
        )}
      </select></span
    >
  </li>`;
}

/** Renders the ellipsis as a button that jumps towards the omitted range. */
function renderEllipsisJump(
  host: PaginationHost,
  item: WarPaginationItem,
  from: number,
  to: number,
  label: string,
) {
  const page = host.clampPage(host.page);
  const target = host.jumpStep
    ? page + (to < page ? -host.jumpStep : host.jumpStep)
    : Math.floor((from + to) / 2);
  return html`<li>
    <button
      type="button"
      part="ellipsis"
      data-type=${item.type}
      aria-label=${label}
      title=${label}
      ?disabled=${host.disabled || host.loading}
      @click=${() => host.navigate(target, 'click')}
    >
      <span aria-hidden="true"><slot name=${item.type}>…</slot></span>
    </button>
  </li>`;
}

/** Executes renderEllipsis for WarPagination. */
export function renderEllipsis(host: PaginationHost, item: WarPaginationItem) {
  const from = item.fromPage ?? 1;
  const to = item.toPage ?? from;
  const label = host.text('paginationOmitted', { from, to });
  if (host.ellipsisAction === 'menu') return renderEllipsisMenu(host, from, to, label);
  if (host.ellipsisAction === 'jump') return renderEllipsisJump(host, item, from, to, label);
  return html`<li>
    <span part="ellipsis" aria-hidden="true"><slot name=${item.type}>…</slot></span
    ><span class="sr">${label}</span>
  </li>`;
}

/** Executes slots for WarPagination. */
export function slots(host: PaginationHost, item: WarPaginationItem, current: boolean): string[] {
  return ['item', item.type, ...(current ? ['current'] : [])];
}

/** Executes slotClass for WarPagination. */
export function slotClass(host: PaginationHost, item: WarPaginationItem, current: boolean) {
  const names = host.slots(item, current)
    .map((slot) => host.classNames?.[slot])
    .filter(Boolean)
    .join(' ');
  return names || nothing;
}

/** Executes slotStyle for WarPagination. */
export function slotStyle(host: PaginationHost, item: WarPaginationItem, current: boolean) {
  const style = host.slots(item, current)
    .map((slot) => host.partStyles?.[slot])
    .filter(Boolean)
    .join(';');
  return style || nothing;
}

/** Executes renderContent for WarPagination. */
export function renderContent(host: PaginationHost, item: WarPaginationItem, current: boolean) {
  if (host.renderItemContent) return host.renderItemContent(item, current);
  if (item.type === 'page')
    return host.variant === 'dots'
      ? html`<span class="dot" aria-hidden="true"></span>`
      : host.pageText(item.page ?? 1);
  const type = item.type as ControlType;
  const icon = html`<span class="glyph" aria-hidden="true"
    ><slot name="${type}-icon">${GLYPHS[type]}</slot></span
  >`;
  const text = host.text(SHORT[type]);
  if (host.edgeContent === 'text') return text;
  if (host.edgeContent === 'both')
    return type === 'next' || type === 'last'
      ? html`${text} ${icon}`
      : html`${icon} ${text}`;
  return icon;
}

/** Computes the accessible label of a page or control item. */
function computeItemLabel(
  host: PaginationHost,
  item: WarPaginationItem,
  target: number,
  current: boolean,
): string {
  if (item.type !== 'page') return host.text(NAMES[item.type as ControlType]);
  const count = host.pageCount;
  return (
    host.getItemLabel?.(target, current) ??
    host.text(
      host.variant === 'dots'
        ? 'paginationDot'
        : target === count && !host.unknownTotal
          ? 'paginationLastPage'
          : 'paginationPage',
      { page: target, count },
    )
  );
}

/** The values both the link and the button form of an item need. */
interface ItemParts {
  target: number;
  current: boolean;
  off: boolean;
  label: string;
  tab: unknown;
  name: string;
  content: unknown;
}

/** Renders an item as a link (used when getPageHref is set). */
function renderItemLink(host: PaginationHost, item: WarPaginationItem, p: ItemParts) {
  const { target, current, off, label, tab, name, content } = p;
  return html`<li>
    <a
      part="item"
      data-part=${`item-${item.type}`}
      data-testid=${host.testId ? `${host.testId}-${name}` : nothing}
      data-type=${item.type}
      data-key=${name}
      class=${host.slotClass(item, current)}
      style=${host.slotStyle(item, current)}
      href=${off ? nothing : host.getPageHref!(target)}
      role=${off ? 'link' : nothing}
      aria-disabled=${off ? 'true' : nothing}
      aria-label=${label}
      aria-current=${current ? host.currentValue : nothing}
      tabindex=${tab}
      @click=${(event: MouseEvent) => {
        // Modified clicks keep their browser meaning (new tab).
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        if (!off) host.navigate(target, 'click');
      }}
      >${content}</a
    >
  </li>`;
}

/** Executes renderItem for WarPagination. */
export function renderItem(host: PaginationHost, item: WarPaginationItem) {
  if (item.type === 'start-ellipsis' || item.type === 'end-ellipsis')
    return host.renderEllipsis(item);
  const target = item.page ?? 1;
  const current = item.type === 'page' && target === host.clampPage(host.page);
  const off = host.isOff(item);
  const aria = host.disabledStrategy === 'aria';
  const name = item.type === 'page' ? `page-${target}` : item.type;
  const label = computeItemLabel(host, item, target, current);
  const tab = host.focusStrategy === 'roving' ? (current ? '0' : '-1') : nothing;
  const content = host.renderContent(item, current);
  if (host.getPageHref)
    return renderItemLink(host, item, { target, current, off, label, tab, name, content });
  return html`<li>
    <button
      type="button"
      part="item"
      data-part=${`item-${item.type}`}
      data-testid=${host.testId ? `${host.testId}-${name}` : nothing}
      data-type=${item.type}
      data-key=${name}
      class=${host.slotClass(item, current)}
      style=${host.slotStyle(item, current)}
      aria-label=${label}
      aria-current=${current ? host.currentValue : nothing}
      tabindex=${tab}
      ?disabled=${off && !aria}
      aria-disabled=${off && aria ? 'true' : nothing}
      @click=${() => {
        if (!off) host.navigate(target, 'click');
      }}
    >
      ${content}
    </button>
  </li>`;
}
