/** Loads the options asynchronously with `loadItems`, with an optional cache. */
import type { WarRadioGroup } from '../war-radio-group.js';
import type { WarRadioGroupOption } from '../types.js';
import type { RadioGroupInternals } from './internals.js';

const cached = new Map<string, readonly WarRadioGroupOption[]>();

/** Loads options with `loadItems`, cancelling any older request. */
export async function retry(host: WarRadioGroup): Promise<void> {
  const h = host as unknown as RadioGroupInternals;
  const { loadItems } = h;
  if (!loadItems) {
    h.errorState = '';
    return;
  }
  h.request?.abort();
  const request = new AbortController();
  h.request = request;
  const hit = h.cacheKey ? cached.get(h.cacheKey) : undefined;
  if (hit) {
    h.options = hit;
    return;
  }
  h.loading = true;
  h.errorState = '';
  try {
    const options = await loadItems(request.signal);
    if (request.signal.aborted) return;
    if (h.cacheKey) cached.set(h.cacheKey, options);
    h.options = options;
    h.loading = false;
  } catch (error) {
    if (request.signal.aborted) return;
    h.loading = false;
    h.errorState = h.text('failed');
    h.emit('error', { source: 'load', error });
  }
}
