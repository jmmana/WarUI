/** The clickable ellipsis. Loaded once `ellipsis-action` is set. */
import { html } from 'lit';
import type { WarPaginationItem } from '../pagination-items.js';
import type { PaginationHost } from '../pagination-host.js';

/** Renders the ellipsis as a select of the omitted pages. */
function renderEllipsisMenu(
  host: PaginationHost,
  from: number,
  to: number,
  label: string,
) {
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
          (page) => html`<option value=${page}>${host.pageText(page)}</option>`,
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

/** Renders the clickable ellipsis. */
export function render(
  host: PaginationHost,
  item: WarPaginationItem,
  from: number,
  to: number,
  label: string,
): unknown {
  return host.ellipsisAction === 'menu'
    ? renderEllipsisMenu(host, from, to, label)
    : renderEllipsisJump(host, item, from, to, label);
}
