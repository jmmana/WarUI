/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return */
import { html, nothing } from 'lit';

type Host = Record<string, any>;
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
      @keydown=${host.onItemKey}
    >
      ${shownItems.map(
        (item: any, index: number) =>
          html`<li role="none">
            <button
              part="item"
              type="button"
              role=${listbox ? 'option' : 'menuitem'}
              aria-selected=${listbox ? String(host.value === item.id) : nothing}
              aria-posinset=${index + 1}
              aria-setsize=${all.length}
              ?disabled=${item.disabled}
              @click=${() => host.choose(item)}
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
