/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment */
import { html, nothing } from 'lit';
import type { WarPopoverItem } from '../popover-types.js';

type Host = Record<string, any>;

function handleChoice(host: Host, item: WarPopoverItem): void {
  if (item.disabled) return;
  host.value = item.id;
  host.fire('select', { id: item.id });
  void host.hide('select');
}

function handleItemKey(host: Host, event: KeyboardEvent): void {
  const items = [
    ...(host.renderRoot as ShadowRoot).querySelectorAll<HTMLButtonElement>(
      '[part="item"]:not(:disabled)',
    ),
  ];
  const index = items.indexOf(event.target as HTMLButtonElement);
  let next = index;
  if (event.key === 'ArrowDown') next = (index + 1) % items.length;
  else if (event.key === 'ArrowUp')
    next = (index - 1 + items.length) % items.length;
  else if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = items.length - 1;
  else if (event.key.length === 1) {
    const found = items.findIndex((item) =>
      item.textContent.trim().toLowerCase().startsWith(event.key.toLowerCase()),
    );
    if (found >= 0) next = found;
    else return;
  } else return;
  event.preventDefault();
  items[next]?.focus();
}

/** Renders the item list. */
export function render(host: Host) {
  if (!host.items) return nothing;
  if (!host.items.length)
    return html`<div part="empty">
      <slot name="empty">${host.text('popoverEmpty')}</slot>
    </div>`;
  const listbox = host.pattern === 'listbox';
  const all = host.items;
  const shownItems = host.maxItems > 0 ? all.slice(0, host.maxItems) : all;
  const hidden = all.length - shownItems.length;
  return html`<ul
      role=${listbox ? 'listbox' : 'menu'}
      aria-label=${host.accessibleName()}
      @keydown=${(e: KeyboardEvent) => handleItemKey(host, e)}
    >
      ${shownItems.map(
        (item: WarPopoverItem, index: number) =>
          html`<li role="none">
            <button
              part="item"
              type="button"
              role=${listbox ? 'option' : 'menuitem'}
              aria-selected=${listbox ? String(host.value === item.id) : nothing}
              aria-posinset=${index + 1}
              aria-setsize=${all.length}
              ?disabled=${item.disabled}
              @click=${() => handleChoice(host, item)}
            >
              ${item.label}
            </button>
          </li>`,
      )}
    </ul>
    ${
      hidden > 0
        ? html`<p part="summary" role="status">
            ${host.text('popoverSummary', {
              shown: shownItems.length,
              total: all.length,
            })}
          </p>`
        : nothing
    }`;
}
