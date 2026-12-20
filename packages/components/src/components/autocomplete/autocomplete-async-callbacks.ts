import type { AsyncSourceOptions } from '@warlockcode/warui-core';
import type { AutocompleteHost } from './autocomplete-host.js';

/** Builds the lifecycle callbacks that forward source activity as events. */
export function getAsyncSourceCallbacks(
  host: AutocompleteHost,
): Partial<AsyncSourceOptions<unknown>> {
  return {
    onBatchReceived: ({ count }) => {
      host.emit('batch', { count });
    },
    onSourceComplete: () => {
      host.emit('source-complete', {});
    },
    onLoadingChange: (loading) => {
      host.emit('loading-change', { loading });
    },
    onRequestStart: ({ query }) => {
      host.emit('request', { phase: 'start', query });
    },
    onRequestEnd: ({ query, ok }) => {
      host.emit('request', { phase: 'end', query, ok });
    },
    onRequestError: ({ query }) => {
      host.emit('request', { phase: 'error', query, ok: false });
    },
  };
}
