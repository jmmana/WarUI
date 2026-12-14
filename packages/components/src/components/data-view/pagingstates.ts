import { html, nothing, type TemplateResult } from 'lit';
import { registerDataViewFeatures } from './features.js';
import type { PagingHost, WarDataViewStateContext } from './paging.js';
import { cursorStateOf } from './pagingcursor.js';
import { moreStateOf } from './pagingmore.js';

interface StatesState {
  attempt: number;
  error?: unknown;
  retry?: () => void;
  timer?: ReturnType<typeof setTimeout>;
}

const states = new WeakMap<object, StatesState>();
const stateOf = (host: object): StatesState => {
  let state = states.get(host);
  if (!state) states.set(host, (state = { attempt: 0 }));
  return state;
};

/** Delay in ms before the retry number `attempt` (1-based). */
export function backoffDelay(
  backoff: number[] | { base: number; factor?: number } | undefined,
  attempt: number,
): number {
  if (!backoff) return 1000;
  if (Array.isArray(backoff))
    return backoff[Math.min(attempt, backoff.length) - 1] ?? 1000;
  return backoff.base * (backoff.factor ?? 2) ** (attempt - 1);
}

/** Called by the loaders when a batch fails; schedules automatic retries. */
export function onBatchFailure(
  host: PagingHost,
  error: unknown,
  retry: () => void,
): void {
  const state = stateOf(host);
  state.error = error;
  state.retry = retry;
  state.attempt++;
  host.paging?.onLoadError?.({ error, attempt: state.attempt });
  const auto = host.paging?.autoRetry;
  if (auto && state.attempt <= auto.attempts) {
    clearTimeout(state.timer);
    state.timer = setTimeout(
      () => runRetry(host),
      backoffDelay(auto.backoff, state.attempt),
    );
  }
  host.requestUpdate();
}

/** Manual retry; keeps items that were already loaded. */
export function runRetry(host: PagingHost): void {
  const state = stateOf(host);
  clearTimeout(state.timer);
  const retry = state.retry;
  state.error = undefined;
  state.retry = undefined;
  host.requestUpdate();
  retry?.();
}

export function stateContext(host: PagingHost): WarDataViewStateContext {
  const own = stateOf(host);
  const more = moreStateOf(host);
  const cursor = cursorStateOf(host);
  const mode = host.paging?.mode;
  const count = mode === 'infinite' ? cursor.items.length : more.items.length;
  const loading = mode === 'infinite' ? cursor.loading : more.loading;
  const done = mode === 'infinite' ? cursor.done : more.done;
  const state = own.error
    ? 'error'
    : loading
      ? 'loading'
      : done && count === 0
        ? 'empty'
        : done
          ? 'end'
          : 'idle';
  return { state, error: own.error, retry: () => runRetry(host), count };
}

/** Renders the template of the current state, with sensible defaults. */
export function renderStates(
  host: PagingHost,
): TemplateResult | typeof nothing {
  const options = host.paging;
  if (!options?.templates && !options?.autoRetry) return nothing;
  const context = stateContext(host);
  const templates = options.templates ?? {};
  const pick =
    context.state === 'loading'
      ? templates.placeholder
      : context.state === 'idle'
        ? undefined
        : templates[context.state];
  if (context.state === 'idle') return nothing;
  if (pick)
    return html`<div part=${`state-${context.state}`}>${pick(context)}</div>`;
  if (context.state === 'loading')
    return html`<div part="state-loading" aria-hidden="true"></div>`;
  if (context.state === 'error')
    return html`<div part="state-error" role="alert">
      Could not load items.
      <button type="button" @click=${context.retry}>Retry</button>
    </div>`;
  return html`<p part=${`state-${context.state}`} role="status">
    ${context.state === 'end' ? 'No more items' : 'Nothing to show'}
  </p>`;
}

registerDataViewFeatures({
  onBatchFailure,
  renderStates,
  runRetry,
  stateContext,
});
