import { autoCompleteFeature, hasAutoCompleteFeature } from './autocomplete-features.js';
import { emitVirtualRange } from '../../functions/events/emit-virtual-range.js';
import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import type { PropertyValues } from 'lit';
import type { AutoCompleteResultsMiddleware } from './autocomplete-extend.js';
import { autoCompleteRunResults } from './autocomplete-extend.js';
import type { AutocompleteHost } from './autocomplete-host.js';
import { AutoCompleteMetrics } from './autocomplete-perf.js';
import type { WarAutocomplete } from './war-autocomplete.js';
import {
  syncCssVariables,
  syncHostAttributes,
  syncNonceAndLocale,
  syncPlacement,
  syncStateAttributes,
  syncTopLayerAndHydration,
  syncViewportAndPending,
} from './autocomplete-updated-host.js';
import {
  applyInlineCompletion,
  emitHighlightChange,
} from './autocomplete-updated-observe.js';
import { getEffectiveAutofill } from './autocomplete-multi-overflow.js';
import { computeResultsCore } from './autocomplete-values-validation.js';

/** Executes updated for WarAutocomplete. */
export function updated(host: AutocompleteHost, changed: PropertyValues<WarAutocomplete>): void {
  syncNonceAndLocale(host, changed);
  syncTopLayerAndHydration(host, changed);
  syncHostAttributes(host);
  syncViewportAndPending(host);
  if (host.multiple && host.tagOverflow === 'auto' && hasAutoCompleteFeature('tags'))
    autoCompleteFeature('tags').applyObserveTagOverflow(host);
  applyInlineCompletion(host);
  emitHighlightChange(host);
  syncStateAttributes(host);
  syncPlacement(host, changed);
  syncCssVariables(host, changed);
  emitVirtualRange(host, () => host.getAxis());
  if (
    changed.has('name') ||
    changed.has('required') ||
    changed.has('disabled')
  )
    host.syncForm();
}

/** Executes computeResults for WarAutocomplete. */
export function computeResults(host: AutocompleteHost): readonly OptionItem<unknown>[] {
  const started =
    host.enableMetrics || host.debugOverlay ? performance.now() : 0;
  const out = computeResultsCore(host);
  if (host.debugOverlay) host.lastFilterMs = performance.now() - started;
  if (host.enableMetrics) {
    host.metrics.enabled = true;
    host.metrics.sampleRate = host.metricsSampleRate;
    const ms = performance.now() - started;
    if (host.metrics.record({ phase: 'filter', ms, count: out.length }))
      host.emit('metrics', { phase: 'filter', ms, count: out.length });
  }
  const chain = [
    ...(host.resultsMiddleware ?? []),
    ...host.installedPlugins.flatMap((p) =>
      p.resultsMiddleware
        ? [
            p.resultsMiddleware as AutoCompleteResultsMiddleware<
              OptionItem<unknown>
            >,
          ]
        : [],
    ),
  ];
  if (chain.length > 0)
    return autoCompleteRunResults(
      chain,
      out,
      host.typed ? host.model.inputValue : '',
    );
  if (host.maxRendered && out.length > host.maxRendered) {
    host.emit('budget', { rendered: host.maxRendered, total: out.length });
    return out.slice(0, host.maxRendered);
  }
  return out;
}

/** Executes getMetricsSnapshot for WarAutocomplete. */
export function getMetricsSnapshot(host: AutocompleteHost): ReturnType<AutoCompleteMetrics['snapshot']> {
  return host.metrics.snapshot();
}

/** Computes getAriaAutocomplete for WarAutocomplete. */
export function getAriaAutocomplete(host: AutocompleteHost): string {
  return getEffectiveAutofill(host) === 'inline'
    ? 'both'
    : getEffectiveAutofill(host) === 'ghost'
      ? 'list'
      : 'list';
}
