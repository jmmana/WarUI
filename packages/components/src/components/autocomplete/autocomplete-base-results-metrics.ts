import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { type PropertyValues } from 'lit';
import { AutocompleteBaseRender } from './autocomplete-base-render.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import { AutoCompleteMetrics } from './autocomplete-perf.js';
import { getAriaAutocomplete,computeResults,getMetricsSnapshot,updated } from './autocomplete-results-metrics.js';
import type { WarAutocomplete } from './war-autocomplete.js';

export class AutocompleteBaseResultsMetrics extends AutocompleteBaseRender {
  protected get ariaAutocomplete(): string { return getAriaAutocomplete(getAutocompleteHost(this)); }

  protected override updated(changed: PropertyValues<WarAutocomplete>): void { updated(getAutocompleteHost(this), changed); }

  protected computeResults(): readonly OptionItem<unknown>[] { return computeResults(getAutocompleteHost(this)); }

  /** Aggregated timings (`filter`, `open`, `render`, `scroll`) when `enable-metrics` is on. */
  getMetricsSnapshot(): ReturnType<AutoCompleteMetrics['snapshot']> { return getMetricsSnapshot(getAutocompleteHost(this)); }
}
