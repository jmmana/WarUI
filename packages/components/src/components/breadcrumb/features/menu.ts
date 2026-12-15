import { html, nothing } from 'lit';
import { safeHref } from '../../icon-button/icon-sanitizer.js';
import { filterEntries, highlight } from '../breadcrumb-menu.js';
import { sortEntries } from '../breadcrumb-extras.js';
import type { WarBreadcrumb, WarBreadcrumbItem } from '../war-breadcrumb.js';

interface Menu {
  key: string;
  entries: WarBreadcrumbItem[];
  loading: boolean;
  error: boolean;
  query: string;
}

interface Internals {
  menu: Menu | undefined;
  menuScroll: number;
  effectiveLocale: string;
  requestUpdate(): void;
  msg(key: string): string;
  menuWindow(total: number): { start: number; end: number };
  chooseEntry(event: MouseEvent, entry: WarBreadcrumbItem, index: number): void;
  onMenuKey(event: KeyboardEvent): void;
}

export function render(
  host: WarBreadcrumb,
  entries: readonly WarBreadcrumbItem[],
  index: number,
) {
  const h = host as unknown as Internals;
  const state = h.menu;
  if (!state) return nothing;
  const sorted = sortEntries(
    filterEntries(entries, state.query),
    h.effectiveLocale,
    host.numericSort,
    host.collation,
  );
  const windowed = host.virtualizeMenu
    ? h.menuWindow(sorted.length)
    : { start: 0, end: sorted.length };
  const shown = sorted.slice(windowed.start, windowed.end);
  const rowHeight = Math.max(1, host.menuItemHeight);
  return html`<div
    part="menu"
    role="menu"
    data-virtual=${host.virtualizeMenu ? 'true' : nothing}
    data-total=${host.virtualizeMenu ? String(sorted.length) : nothing}
    style=${
      host.virtualizeMenu
        ? `max-block-size:${rowHeight * 8}px;overflow:auto;padding-block-start:${windowed.start * rowHeight}px;padding-block-end:${(sorted.length - windowed.end) * rowHeight}px`
        : nothing
    }
    @scroll=${
      host.virtualizeMenu
        ? (event: Event) => {
            h.menuScroll = (event.target as HTMLElement).scrollTop;
          }
        : nothing
    }
    @keydown=${(event: KeyboardEvent) => h.onMenuKey(event)}
  >
    ${
      host.menuSearch
        ? html`<input
            part="menu-search"
            type="search"
            aria-label=${h.msg('breadcrumbSearch')}
            placeholder=${host.searchPlaceholder || h.msg('breadcrumbSearch')}
            .value=${state.query}
            @input=${(event: Event) => {
              h.menu = {
                ...state,
                query: (event.target as HTMLInputElement).value,
              };
              h.requestUpdate();
            }}
          />`
        : nothing
    }
    ${
      state.loading
        ? html`<div part="menu-status" role="status">
            ${h.msg('breadcrumbLoading')}
          </div>`
        : state.error
          ? html`<div part="menu-status" role="alert">
              ${h.msg('breadcrumbLoadError')}
            </div>`
          : shown.length
            ? shown.map(
                (entry) =>
                  html`<a
                    part="menu-item"
                    role="menuitem"
                    href=${safeHref(entry.href) ?? '#'}
                    @click=${(event: MouseEvent) => h.chooseEntry(event, entry, index)}
                    >${highlight(entry.label, state.query)}</a
                  >`,
              )
            : html`<div part="menu-status">
                ${h.msg('breadcrumbNoResults')}
              </div>`
    }
  </div>`;
}
