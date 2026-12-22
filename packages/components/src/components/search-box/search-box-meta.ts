import { msg } from './search-box-api.js';
import { html, nothing } from 'lit';
import { live } from 'lit/directives/live.js';
import { parseList } from './query.js';
import { formatSuggestionAmount, formatSuggestionDate, type MetaFormat } from './extras.js';
import { didYouMean, type Suggestion } from './suggest.js';
import type { SearchBoxHost } from './search-box-host.js';

/** Executes renderMetaValues for WarSearchBox. */
export function renderMetaValues(host: SearchBoxHost, suggestion: Suggestion) {
  const options: MetaFormat = {
    locale: host.localize.locale,
    dateFormat: host.dateFormat,
    calendar: host.calendar,
    timeZone: host.timeZone,
    currency: host.currency,
    unit: host.unit,
    unitSystem: host.unitSystem,
    now: host.clock.now(),
  };
  const values = [
    suggestion.date === undefined
      ? ''
      : formatSuggestionDate(suggestion.date, options),
    suggestion.amount === undefined
      ? ''
      : formatSuggestionAmount(suggestion.amount, options),
  ].filter(Boolean);
  return values.length
    ? html`<span class="detail value">${values.join(' · ')}</span>`
    : nothing;
}

/** Computes stateName for WarSearchBox. */
export function stateName(host: SearchBoxHost): string {
  if (host.error || host.fetchError) return 'error';
  if (host.loading || host.fetching) return 'loading';
  if (host.menuOpen && host.entries.length) return 'open';
  if (host.menuOpen && host.value) return 'empty';
  return 'idle';
}

/** Renders active filter chips and the sort selector inside the meta strip. */
function renderFilterChipsAndSort(host: SearchBoxHost) {
  const parts = [];
  const filters = parseList(host.filters);
  if (filters.length)
    parts.push(
      html`<div class="chips">
        ${filters.map(
          (filter) =>
            html`<span class="chip" part="chip"
              >${filter}<button
                type="button"
                aria-label=${msg(host, 'searchBoxRemoveFilter', { filter })}
                @click=${() => removeFilter(host, filter)}
              >
                ×
              </button></span
            >`,
        )}
      </div>`,
    );
  const sorts = parseList(host.sorts);
  if (sorts.length)
    parts.push(
      html`<div class="meta">
        <label class="sr" for="sort">${msg(host, 'searchBoxSort')}</label>
        <select
          id="sort"
          part="sort"
          .value=${live(host.sort || (sorts[0] ?? ''))}
          @change=${(event: Event) => {
            host.sort = (event.currentTarget as HTMLSelectElement).value;
            host.emit('sort', { sort: host.sort });
          }}
        >
          ${sorts.map((item) => html`<option value=${item}>${item}</option>`)}
        </select>
      </div>`,
    );
  return parts;
}

/** Executes renderMeta for WarSearchBox. */
export function renderMeta(host: SearchBoxHost) {
  const query = host.normalizedValue;
  const count = host.resultCount ?? host.filterCount;
  const parts = [];
  if (host.minLength > 0 && host.value && query.length < host.minLength)
    parts.push(
      html`<div class="hint" part="hint">
        ${msg(host, 'searchBoxMinHint', { min: host.minLength })}
      </div>`,
    );
  if (count !== undefined && query) {
    const formatted = msg(host, 'searchBoxResults', { count });
    parts.push(
      count > 0
        ? html`<div class="summary" part="summary">
            ${msg(host, 'searchBoxSummary', { results: formatted, query })}
          </div>`
        : html`<div class="summary" part="summary" role="status">
            ${msg(host, 'searchBoxNoResults', { query })}
            ${renderRecovery(host)}
          </div>`,
    );
  }
  return [...parts, ...renderFilterChipsAndSort(host)];
}

/** Executes renderRecovery for WarSearchBox. */
export function renderRecovery(host: SearchBoxHost) {
  const suggestion = didYouMean(host.items, host.normalizedValue);
  if (!suggestion) return nothing;
  return html` <button
    type="button"
    class="did-you-mean"
    @click=${() => host.setValue(suggestion, true)}
  >
    ${msg(host, 'searchBoxDidYouMean', { suggestion })}
  </button>`;
}

/** Executes removeFilter for WarSearchBox. */
export function removeFilter(host: SearchBoxHost, filter: string): void {
  host.filters = parseList(host.filters)
    .filter((item) => item !== filter)
    .join(', ');
  host.emit('filter-remove', { filter });
}
