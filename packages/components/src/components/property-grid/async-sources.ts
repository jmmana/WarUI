/**
 * Descriptors that arrive later, from `descriptorProviders`: asked for at once,
 * joined when all have answered, or one by one with `progressiveDescriptors`.
 */
import { html, nothing, type TemplateResult } from 'lit';
import { createSignal } from './abort-signals.js';
import { getDescriptorSet } from './descriptor-map.js';
import { getState } from './grid-state.js';
import { getMerged } from './merge-descriptors.js';
import type {
  WarPropertyDescriptorEntry,
  WarPropertyDescriptors,
} from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';
import type { GridContext } from './features/grid.js';

type Answer = WarPropertyDescriptors | readonly WarPropertyDescriptorEntry[];
type Fields = Parameters<typeof getMerged>[0];

interface Request {
  readonly providers: NonNullable<WarPropertyGrid['descriptorProviders']>;
  readonly object: object | undefined;
  readonly controller: AbortController;
  readonly answers: (Answer | undefined)[];
  readonly failed: Set<number>;
  left: number;
  /** What has arrived and may be read; a new object each time it changes. */
  map: WarPropertyDescriptors | undefined;
}

const requests = new WeakMap<WarPropertyGrid, Request>();

/** Descriptors joined by key; a later one wins over an earlier one. */
export function getJoined(
  answers: readonly (Answer | undefined)[],
): WarPropertyDescriptors {
  const map: Record<string, WarPropertyDescriptors[string]> = {};
  for (const answer of answers) {
    if (!answer) continue;
    const entries = Object.entries(getDescriptorSet(answer).map ?? {});
    for (const [key, one] of entries)
      map[key] = Object.hasOwn(map, key)
        ? getMerged(map[key] as Fields, one as Fields, 'override')
        : one;
  }
  return map;
}

/** Tells the host that a provider did not answer. */
function emitLoadError(
  host: WarPropertyGrid,
  error: unknown,
  index: number,
): void {
  host.dispatchEvent(
    new CustomEvent('war-descriptor-load-error', {
      detail: { error, index },
      bubbles: true,
      composed: true,
    }),
  );
}

/** Asks one provider; an answer for an older request is dropped. */
async function loadProvider(
  host: WarPropertyGrid,
  request: Request,
  index: number,
): Promise<void> {
  const { signal } = request.controller;
  let failure: unknown;
  let answer: Answer | undefined;
  try {
    answer = await request.providers[index]!(signal, request.object);
  } catch (error) {
    failure = error;
  }
  if (signal.aborted || requests.get(host) !== request) return;
  request.left -= 1;
  if (answer) request.answers[index] = answer;
  else {
    request.failed.add(index);
    emitLoadError(host, failure, index);
  }
  if (!request.left || host.progressiveDescriptors)
    request.map = getJoined(request.answers);
  host.requestUpdate();
}

/** What the providers said so far; asks them when the object is new. */
export function getProvided(
  host: WarPropertyGrid,
): WarPropertyDescriptors | undefined {
  const providers = host.descriptorProviders;
  const object = getState(host).targets[0];
  let request = requests.get(host);
  const stale =
    request &&
    (request.providers !== providers ||
      request.object !== object ||
      request.controller.signal.aborted);
  if (!stale && request) return request.map;
  request?.controller.abort();
  requests.delete(host);
  if (!providers?.length) return undefined;
  request = {
    providers,
    object,
    controller: createSignal(host),
    answers: [],
    failed: new Set(),
    left: providers.length,
    map: undefined,
  };
  requests.set(host, request);
  for (const index of providers.keys()) void loadProvider(host, request, index);
  return undefined;
}

/** Asks again the providers that failed. */
export function loadFailedProviders(host: WarPropertyGrid): void {
  const request = requests.get(host);
  if (!request) return;
  for (const index of request.failed) {
    request.left += 1;
    void loadProvider(host, request, index);
  }
  request.failed.clear();
  host.requestUpdate();
}

/** The loading and failure lines above the rows. */
export function renderProviderState(
  context: GridContext,
): TemplateResult | typeof nothing {
  const { host, text } = context;
  const request = requests.get(host);
  if (!request) return nothing;
  const loading = request.left
    ? html`<div part="status" role="status" aria-busy="true">
        ${host.loadingTemplate?.() ?? text('propertyGridDescriptorsLoading')}
      </div>`
    : nothing;
  const failed = request.failed.size
    ? html`<p part="error" role="status">
        ${text('propertyGridDescriptorsError')}
        <button
          part="retry"
          type="button"
          @click=${() => loadFailedProviders(host)}
        >
          ${text('propertyGridRetry')}
        </button>
      </p>`
    : nothing;
  return html`${loading}${failed}`;
}
