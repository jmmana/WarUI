import { html, nothing } from 'lit';
import type { MetaFormat } from './extras.js';
import { formatSuggestionAmount, formatSuggestionDate } from './suggestion-format.js';
import type { Suggestion } from './suggest.js';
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
