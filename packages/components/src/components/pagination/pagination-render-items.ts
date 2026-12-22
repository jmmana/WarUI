import { html, nothing } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import type { WarPaginationItem } from './pagination-items.js';
import type { ControlType } from './pagination-types.js';
import { GLYPHS, SHORT, NAMES } from './pagination-constants.js';
import type { PaginationHost } from './pagination-host.js';

/** Executes name for WarPagination. @exception default-path */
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

/** Executes isOff for WarPagination. @exception default-path */
export function isOff(host: PaginationHost, item: WarPaginationItem): boolean {
  if (host.disabled || host.loading) return true;
  if (item.type === 'page') return false;
  const page = host.clampPage(host.page);
  const count = host.pageCount;
  const back = item.type === 'first' || item.type === 'previous';
  return count < 2 || (back ? page <= 1 : page >= count);
}

/** Executes renderEllipsis for WarPagination. */
export function renderEllipsis(host: PaginationHost, item: WarPaginationItem) {
  const from = item.fromPage ?? 1;
  const to = item.toPage ?? from;
  const label = host.text('paginationOmitted', { from, to });
  if (host.ellipsisAction !== 'none')
    return host.renderFeature('ellipsis', item, from, to, label);
  return html`<li>
    <span part="ellipsis" aria-hidden="true"><slot name=${item.type}>…</slot></span
    ><span class="sr">${label}</span>
  </li>`;
}

/** Executes slots for WarPagination. @exception default-path */
export function slots(host: PaginationHost, item: WarPaginationItem, current: boolean): string[] {
  return ['item', item.type, ...(current ? ['current'] : [])];
}

/** Executes slotClass for WarPagination. @exception default-path */
export function slotClass(host: PaginationHost, item: WarPaginationItem, current: boolean) {
  const names = host.slots(item, current)
    .map((slot) => host.classNames?.[slot])
    .filter(Boolean)
    .join(' ');
  return names || nothing;
}

/** Executes slotStyle for WarPagination. @exception default-path */
export function slotStyle(host: PaginationHost, item: WarPaginationItem, current: boolean) {
  const style = host.slots(item, current)
    .map((slot) => host.partStyles?.[slot])
    .filter(Boolean)
    .join(';');
  return style || nothing;
}

/** Executes renderContent for WarPagination. @exception default-path */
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

/** Computes the accessible label of a page or control item. @exception default-path */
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

/** Executes renderItem for WarPagination. @exception default-path */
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
