/**
 * The options of `optionsProvider`: asked for when the editor gets the focus,
 * and again, after a pause, for what is typed in a combo.
 */
import { html, nothing, type TemplateResult } from 'lit';
import { ref } from 'lit/directives/ref.js';
import { createSignal } from './abort-signals.js';
import { renderSelect } from './choice-editors.js';
import { renderCombo } from './choice-inputs.js';
import { getState } from './grid-state.js';
import { formatScalar } from './property-infer.js';
import type { EditorProps } from './editor-render.js';
import type { WarPropertyOption } from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

type Options = readonly WarPropertyOption[];
type Provider = (search: string, signal: AbortSignal) => PromiseLike<Options>;

/** The pause after typing before the provider is asked, in milliseconds. */
const PAUSE = 250;

interface Request {
  readonly provider: Provider;
  readonly object: object | undefined;
  readonly search: string;
  readonly controller: AbortController;
  status: 'loading' | 'done' | 'error';
}

interface Field {
  request?: Request;
  /** The last answer, kept on screen while the next one loads. */
  options?: Options;
  timer?: ReturnType<typeof setTimeout>;
}

const fields = new WeakMap<WarPropertyGrid, Map<string, Field>>();
/** By provider, so that rows of one descriptor share the answers. */
let caches = new WeakMap<Provider, Map<string, Options>>();

/** Forgets the cached options of one provider, or of all of them. */
function applyInvalidation(provider?: Provider): void {
  if (provider) caches.delete(provider);
  else caches = new WeakMap();
}

function getField(host: WarPropertyGrid, id: string): Field {
  let map = fields.get(host);
  if (!map) fields.set(host, (map = new Map<string, Field>()));
  let field = map.get(id);
  if (!field) map.set(id, (field = {}));
  return field;
}

/** Keeps an answer for the next time, unless the descriptor says not to. */
function setCached(
  { row }: EditorProps,
  { provider, search }: Request,
  options: Options,
): void {
  if (row.descriptor.cacheOptions === false) return;
  let cache = caches.get(provider);
  if (!cache) caches.set(provider, (cache = new Map<string, Options>()));
  cache.set(search, options);
}

/** True when what was asked before still answers for this. */
function isAnswered(
  { row }: EditorProps,
  last: Request | undefined,
  next: Pick<Request, 'provider' | 'object' | 'search'>,
): boolean {
  if (!last || last.controller.signal.aborted || last.status === 'error')
    return false;
  const { provider, object, search } = next;
  if (last.provider !== provider || last.object !== object) return false;
  if (last.search !== search) return false;
  return (
    last.status === 'loading' ||
    (row.descriptor.cacheOptions !== false && caches.has(provider))
  );
}

/** Tells the host that the options did not arrive. */
function emitFailure({ context, row }: EditorProps, error: unknown): void {
  context.host.dispatchEvent(
    new CustomEvent('war-descriptor-load-error', {
      detail: { error, path: row.path },
      bubbles: true,
      composed: true,
    }),
  );
}

/** Waits for the answer; one for other data is dropped. */
async function loadAnswer(
  props: EditorProps,
  field: Field,
  request: Request,
): Promise<void> {
  const { host } = props.context;
  const { signal } = request.controller;
  let failure: unknown;
  let options: Options | undefined;
  try {
    options = await request.provider(request.search, signal);
  } catch (error) {
    failure = error;
  }
  const stale =
    signal.aborted ||
    field.request !== request ||
    getState(host).targets[0] !== request.object;
  if (stale) return;
  request.status = options ? 'done' : 'error';
  if (options) {
    field.options = options;
    setCached(props, request, options);
  } else emitFailure(props, failure);
  host.requestUpdate();
}

/** Asks the provider, unless the answer is already there or on its way. */
function loadOptions(props: EditorProps, search: string): void {
  const { host } = props.context;
  const provider = props.row.descriptor.optionsProvider!;
  const field = getField(host, props.row.id);
  const object = getState(host).targets[0];
  const last = field.request;
  if (isAnswered(props, last, { provider, object, search })) return;
  last?.controller.abort();
  const kept = caches.get(provider)?.get(search);
  const controller = createSignal(host);
  const status = kept ? 'done' : 'loading';
  const request: Request = { provider, object, search, controller, status };
  field.request = request;
  if (kept) field.options = kept;
  else void loadAnswer(props, field, request);
  host.requestUpdate();
}

/** What is offered now: the answer, and always the stored value. */
function getOffered({ row }: EditorProps, { options }: Field): Options {
  if (row.mixed || row.value === undefined || row.value === null)
    return options ?? [];
  const has = options?.some((one) =>
    Object.is(typeof one === 'object' ? one.value : one, row.value),
  );
  if (has) return options!;
  const own = { value: row.value, label: formatScalar(row.value) };
  return [own, ...(options ?? [])];
}

/** The spinner, or the failure with its button. */
function renderState(
  props: EditorProps,
  request: Request | undefined,
): TemplateResult | typeof nothing {
  const { text } = props.context;
  if (request?.status === 'loading')
    return html`<span class="summary loading" role="status"
      >${text('propertyGridOptionsLoading')}</span
    >`;
  if (request?.status !== 'error') return nothing;
  return html`<span part="error" role="status"
      >${text('propertyGridOptionsError')}</span
    ><button
      part="retry"
      type="button"
      tabindex=${props.tab}
      @click=${() => loadOptions(props, request.search)}
    >
      ${text('propertyGridRetry')}
    </button>`;
}

export { applyInvalidation as invalidateOptions };

/** A list, or a box to search in, whose options come from the provider. */
export function renderProvided(
  props: EditorProps,
  name: string,
): TemplateResult {
  const { row, context } = props;
  const field = getField(context.host, row.id);
  const { request } = field;
  const descriptor = {
    ...row.descriptor,
    options: getOffered(props, field),
  };
  const inner = { ...props, row: { ...row, descriptor } };
  const typed = (event: Event) => {
    if (name !== 'combo') return;
    const { value } = event.target as HTMLInputElement;
    clearTimeout(field.timer);
    field.timer = setTimeout(() => loadOptions(props, value), PAUSE);
  };
  const busy = request?.status === 'loading';
  return html`<span
    class="provided"
    aria-busy=${busy ? 'true' : 'false'}
    ${ref((element) => {
      const line = element?.closest('[role="row"]');
      if (busy) line?.setAttribute('aria-busy', 'true');
      else line?.removeAttribute('aria-busy');
    })}
    @focusin=${(e: Event) => {
      // The Retry button asks by itself.
      if ((e.target as Element).matches('[part="editor"]'))
        loadOptions(props, request?.search ?? '');
    }}
    @input=${typed}
    >${name === 'combo' ? renderCombo(inner) : renderSelect(inner)}${renderState(
      props,
      request,
    )}</span
  >`;
}
