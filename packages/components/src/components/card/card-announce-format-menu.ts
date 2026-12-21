import type { CardHost } from './card-host.js';
import { groupOf } from './card-interaction.js';
import type { WarCard } from './war-card.js';
import { CARD_TEST_PARTS } from './card-reliability.js';
import {
  numberText,
  type DateOptions,
  dateText,
  toDate,
} from './card-format.js';
import { type TemplateResult, nothing, html } from 'lit';
import { isRtl } from './card-i18n.js';

/** Executes onMenuKey for WarCard. */
export function handleMenuKey(host: CardHost, event: KeyboardEvent): void {
  const items = getMenuItems(host);
  const index = items.indexOf(
    (event.composedPath().find((node) => items.includes(node as HTMLElement)) ??
      null) as HTMLElement,
  );
  let next: HTMLElement | undefined;
  switch (event.key) {
    case 'Escape':
      event.preventDefault();
      event.stopPropagation();
      closeMenu(host, true);
      return;
    case 'Tab':
      closeMenu(host, false);
      return;
    case 'ArrowDown':
      next = items[(index + 1) % items.length];
      break;
    case 'ArrowUp':
      next = items[(index - 1 + items.length) % items.length];
      break;
    case 'Home':
      next = items[0];
      break;
    case 'End':
      next = items[items.length - 1];
      break;
    default:
      return;
  }
  event.preventDefault();
  next?.focus(); // menu navigation is a direct user key press
}
/** Executes onMenuClick for WarCard. */
export function handleMenuClick(host: CardHost, event: MouseEvent): void {
  const menu = event.currentTarget as HTMLElement;
  const target = event
    .composedPath()
    .find(
      (node) =>
        node instanceof HTMLElement &&
        node !== menu &&
        (node.hasAttribute('data-action') || node.parentElement === host),
    ) as HTMLElement | undefined;
  if (!target) return;
  const id = target.getAttribute('data-action');
  if (id !== null && !(target as HTMLButtonElement).disabled)
    host.emit('context-action', { id });
  closeMenu(host, true);
}
/** Announces a selection or state change to assistive technology. */
export function emitChangeAnnouncement(
  host: CardHost,
  changed: Map<PropertyKey, unknown>,
): void {
  if (!host.announceChanges || !host.initialized) return;
  const title = renderName(host);
  if (
    changed.get('expanded') !== undefined &&
    changed.has('expanded') &&
    host.collapsible
  )
    host.announce(
      host.i18n.message(host.expanded ? 'cardExpanded' : 'cardCollapsed', {
        title,
      }),
    );
  if (changed.get('selected') !== undefined && changed.has('selected')) {
    const byUser = host.selectedByUser;
    host.selectedByUser = false;
    if (byUser) return;
    const group = groupOf(host).filter((peer) => peer.selectable);
    host.announce(
      host.name || !host.selectable
        ? host.i18n.message(
            host.selected ? 'cardSelectedState' : 'cardUnselectedState',
            { title },
          )
        : host.i18n.message('cardSelectedCount', {
            count: group.filter((peer) => peer.selected).length,
            total: group.length,
          }),
    );
  }
}
/** Tags the action elements for styling and keyboard use. */
export function applyActionTags(host: CardHost): void {
  const strip = (host.constructor as unknown as typeof WarCard).stripTestIds;
  const id = strip ? null : host.getAttribute('data-testid');
  for (const node of host.shadowRoot?.querySelectorAll<HTMLElement>(
    '[data-action]',
  ) ?? [])
    if (id) node.setAttribute('data-testid', `${id}-${node.dataset['action']}`);
    else node.removeAttribute('data-testid');
  for (const part of CARD_TEST_PARTS) {
    const node = host.testPart(part);
    if (!node) continue;
    const value = strip
      ? undefined
      : host.testIds?.[part] || (id ? `${id}-${part}` : undefined);
    if (value) node.setAttribute('data-testid', value);
    else node.removeAttribute('data-testid');
  }
}
/** Executes displayName for WarCard. */
export function renderName(host: CardHost): string {
  return host.label || host.heading || host.i18n.message('cardUntitled');
}
/** Executes edgeOf for WarCard. */
export function getEdgeOf(host: CardHost, event: DragEvent): 'before' | 'after' {
  const rect = host.getBoundingClientRect();
  const first =
    host.orientation === 'horizontal'
      ? host.rtl()
        ? event.clientX >= rect.left + rect.width / 2
        : event.clientX < rect.left + rect.width / 2
      : event.clientY < rect.top + rect.height / 2;
  return first ? 'before' : 'after';
}
/** Executes formatNumber for WarCard. */
export function formatNumber(
  host: CardHost,
  value: number,
  options?: Intl.NumberFormatOptions,
): string {
  return numberText(value, host.i18n.locale, options);
}
/** Executes formatDate for WarCard. */
export function formatDate(
  host: CardHost,
  value: Date | number | string,
  options?: DateOptions,
): string {
  return dateText(value, host.i18n.locale, {
    timeZone: host.timeZone,
    calendar: host.calendar,
    dateStyle: host.dateStyle,
    timeStyle: host.timeStyle,
    ...options,
  });
}
/** Executes renderFormatted for WarCard. */
export function renderFormatted(
  host: CardHost,
): TemplateResult | typeof nothing {
  const money = host.currency.trim().toUpperCase();
  const amount = numberText(
    host.amount,
    host.i18n.locale,
    money ? { style: 'currency', currency: money } : {},
  );
  const date = toDate(host.published);
  const published = date ? host.formatDate(date) : '';
  if (!amount && !published) return nothing;
  return html`<div part="formatted">
    ${
      amount
        ? html`<data part="amount" value=${String(Number(host.amount))}
            >${amount}</data
          >`
        : nothing
    }
    ${
      published && date
        ? html`<time part="date" datetime=${date.toISOString()}
            >${published}</time
          >`
        : nothing
    }
  </div>`;
}
/** Executes rtl for WarCard. */
export function getRtl(host: CardHost): boolean {
  return isRtl(host, host.i18n, host.direction);
}
/** Executes hasContext for WarCard. */
export function hasContext(host: CardHost): boolean {
  return host.contextActions.length > 0 || host.present.has('context-menu');
}
/** Executes openMenu for WarCard. */
export function openMenu(
  host: CardHost,
  x: number | undefined,
  y: number | undefined,
): void {
  const rect = host.getBoundingClientRect();
  host.menu = {
    left:
      x === undefined
        ? 16
        : Math.max(0, host.rtl() ? rect.right - x : x - rect.left),
    top: y === undefined ? 16 : Math.max(0, y - rect.top),
  };
  host.outside = (event: Event): void => {
    if (!event.composedPath().includes(host)) closeMenu(host, false);
  };
  host.ownerDocument.addEventListener('pointerdown', host.outside, true);
  host.emit('context-menu-change', { open: true });
  void host.updateComplete.then(() => getMenuItems(host)[0]?.focus());
}
/** Executes closeMenu for WarCard. */
export function closeMenu(host: CardHost, restoreFocus: boolean): void {
  if (!host.menu) return;
  host.menu = undefined;
  if (host.outside)
    host.ownerDocument.removeEventListener('pointerdown', host.outside, true);
  host.outside = undefined;
  host.emit('context-menu-change', { open: false });
  if (restoreFocus) host.focus();
}
/** Executes menuItems for WarCard. */
export function getMenuItems(host: CardHost): HTMLElement[] {
  const root = host.shadowRoot;
  const own = [
    ...(root?.querySelectorAll<HTMLElement>(
      '[part~="context-item"]:not(:disabled)',
    ) ?? []),
  ];
  const slot = root?.querySelector<HTMLSlotElement>(
    'slot[name="context-menu"]',
  );
  return [
    ...own,
    ...((slot?.assignedElements({ flatten: true }) ?? []) as HTMLElement[]),
  ];
}
