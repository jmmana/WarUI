import { html, nothing } from 'lit';
import { transferFormat } from './transfer-messages.js';
import { type WarTransferListTemplateResult } from './transfer-types.js';
import { getCanonKey } from './transfer-value.js';
import { getSideView, getSideFilter, setSort, setChipFilter } from './transfer-view.js';
import { getSearchOptions, handleSearchInput, applyFlushSearch, applyClearSearch } from './transfer-filter.js';
import { getSideTitle, getTranslation } from './transfer-locale.js';
import { getTestId } from './transfer-api-object.js';
import { isSearchEnabled } from './transfer-render-status.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Renders the search box of one list. */
function renderSearchBox(host: WarTransferListHost, side: string): WarTransferListTemplateResult | typeof nothing {
    const opts = getSearchOptions(host, side);
    const raw = host.raw.get(side) ?? getSideFilter(host, side);
    const title = getSideTitle(host, side);
    return isSearchEnabled(host, side)
      ? html`<div class="search" part="search">
          <span class="search-icon" part="search-icon" aria-hidden="true"
            ><slot name="icon-search"
              >${host.icons?.['search'] ?? ''}</slot
            ></span
          >
          <input
            class="search-input"
            data-testid=${getTestId(host, side === 'source' ? 'search-source' : 'search-target')}
            type="search"
            part="search-input"
            .value=${raw}
            placeholder=${opts.placeholder ?? host.filterPlaceholder ?? getTranslation(host, 'search')}
            aria-label=${host.filterLabel ? transferFormat(host.filterLabel, { title }) : getTranslation(host, 'searchIn', { title })}
            aria-controls=${`${host.localName}-${side}-list`}
            @input=${(ev: Event) => handleSearchInput(host, side, (ev.target as HTMLInputElement).value)}
            @keydown=${(ev: KeyboardEvent) => {
              if (ev.key === 'Escape' && host.clearOnEscape && raw) {
                ev.stopPropagation();
                applyClearSearch(host, side);
              } else if (ev.key === 'Enter') applyFlushSearch(host, side);
            }}
          />
          ${
            opts.clearable && raw
              ? html`<button
                  class="clear"
                  part="clear"
                  type="button"
                  aria-label=${getTranslation(host, 'clearSearch')}
                  @click=${() => applyClearSearch(host, side)}
                >
                  ×
                </button>`
              : nothing
          }
        </div>`
      : nothing;
  }

/** Renders the filter chip groups of one list. */
function renderChipGroups(host: WarTransferListHost, side: string): WarTransferListTemplateResult[] {
    return (host.filterChips ?? []).map((chip) => {
      const chosen = getSideView(host, side).chips[chip.field] ?? [];
      return html`<div
        class="chips"
        part="chips"
        role="group"
        aria-label=${chip.label ?? chip.field}
      >
        ${chip.values.map((raw) => {
          const o =
            raw !== null && typeof raw === 'object' && 'value' in raw
              ? (raw as { value: unknown; label?: string })
              : { value: raw, label: undefined };
          const on = chosen.some((x) => getCanonKey(host, x) === getCanonKey(host, o.value));
          return html`<button
            class="chip"
            part="chip"
            type="button"
            data-field=${chip.field}
            aria-pressed=${on ? 'true' : 'false'}
            @click=${() => {
              const next = on
                ? chosen.filter((x) => getCanonKey(host, x) !== getCanonKey(host, o.value))
                : chip.multiple === false
                  ? [o.value]
                  : [...chosen, o.value];
              setChipFilter(host, side, chip.field, next);
            }}
          >
            ${o.label ?? String(o.value)}
          </button>`;
        })}
      </div>`;
    });
  }

/** Renders the sort field and direction of one list. */
function renderSortControls(host: WarTransferListHost, side: string): WarTransferListTemplateResult | typeof nothing {
    const sortView = getSideView(host, side).sort;
    return host.sortable && host.sortFields?.length
        ? html`<div class="sort" part="sort">
            <select
              class="sort-field"
              aria-label=${getTranslation(host, 'sortBy')}
              @change=${(ev: Event) => {
                const field = (ev.target as HTMLSelectElement).value;
                setSort(host, side,
                  field || undefined,
                  sortView?.direction ?? 'asc',
                );
              }}
            >
              <option value="" ?selected=${!sortView}>
                ${getTranslation(host, 'unsorted')}
              </option>
              ${host.sortFields.map(
                (f) =>
                  html`<option
                    value=${f.field}
                    ?selected=${sortView?.field === f.field}
                  >
                    ${f.label ?? f.field}
                  </option>`,
              )}
            </select>
            <button
              class="sort-dir"
              part="sort-direction"
              type="button"
              aria-label=${getTranslation(host, 'sortDirection')}
              ?disabled=${!sortView}
              @click=${() => sortView && setSort(host, side, sortView.field, sortView.direction === 'asc' ? 'desc' : 'asc')}
            >
              ${sortView?.direction === 'desc' ? '↓' : '↑'}
            </button>
          </div>`
        : nothing;
  }

/** Renders toolbar. */
export function renderToolbar(host: WarTransferListHost, side: string): WarTransferListTemplateResult | typeof nothing {
    const search = renderSearchBox(host, side);
    const chips = renderChipGroups(host, side);
    const sort = renderSortControls(host, side);
    return search === nothing && !chips.length && sort === nothing
      ? nothing
      : html`<div class="toolbar" part="toolbar">
          ${search}${chips}${sort}
        </div>`;
  }
