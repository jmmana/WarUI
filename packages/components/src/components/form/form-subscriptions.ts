/** `subscribe()`: tells listeners about each committed change of the state. */
import { devWarn } from '../../base/dev-warn.js';
import type { FormController } from './form-controller.js';
import { createFormState } from './form-state.js';
import type {
  WarFormListener,
  WarFormModelState,
  WarFormSubscribeOptions,
  WarFormTopic,
} from './form-types.js';

type Selector = (state: WarFormModelState) => unknown;
type Equality = (first: unknown, second: unknown) => boolean;
type Notify = (next: WarFormModelState, previous: WarFormModelState) => void;

const TOPICS: Readonly<
  Record<WarFormTopic, readonly (keyof WarFormModelState)[]>
> = {
  values: ['values', 'initialValues'],
  dirty: ['isDirty', 'dirtyFields'],
  touched: ['isTouched', 'touchedFields'],
  status: [
    'errors',
    'isValid',
    'isValidating',
    'isSubmitting',
    'submitCount',
    'submitStatus',
    'submitSucceeded',
    'acceptedSubmitCount',
  ],
};

/** Runs code of the page: what it throws is reported and stops nothing else. */
export function handleIsolated(run: () => void): void {
  try {
    run();
  } catch (error) {
    console.error(error);
  }
}

function createTopicNotify(
  listener: WarFormListener,
  topics: readonly WarFormTopic[] | undefined,
): Notify {
  for (const topic of topics ?? [])
    if (!Object.hasOwn(TOPICS, topic))
      devWarn('war-form', `unknown topic "${topic}".`);
  const keys = topics?.flatMap((topic) => TOPICS[topic] ?? []);
  return (next, previous) => {
    if (!keys || keys.some((key) => next[key] !== previous[key]))
      listener(next, previous);
  };
}

function createSelectorNotify(
  select: Selector,
  listener: (slice: unknown, previous: unknown) => void,
  isSame: Equality,
  state: WarFormModelState,
): Notify {
  let slice: unknown;
  handleIsolated(() => (slice = select(state)));
  return (next) => {
    const found = select(next);
    if (isSame(slice, found)) return;
    const previous = slice;
    slice = found;
    listener(found, previous);
  };
}

export class FormSubscriptions {
  readonly #listeners = new Set<Notify>();
  #state: WarFormModelState | undefined;
  /** While above zero a batch is open and nothing is told. */
  depth = 0;

  constructor(readonly form: FormController) {}

  /** The state now; the same object until something changes. */
  get state(): WarFormModelState {
    const next = createFormState(this.form, this.#state);
    if (!this.#listeners.size) this.#state = next;
    return next;
  }

  subscribe(...args: unknown[]): () => void {
    const [first, second, third] = args;
    this.#state ??= createFormState(this.form, undefined);
    const notify =
      typeof second === 'function'
        ? createSelectorNotify(
            first as Selector,
            second as (slice: unknown, previous: unknown) => void,
            (third as Equality | undefined) ?? Object.is,
            this.#state,
          )
        : createTopicNotify(
            first as WarFormListener,
            (second as WarFormSubscribeOptions | undefined)?.topics,
          );
    this.#listeners.add(notify);
    return () => void this.#listeners.delete(notify);
  }

  /** Tells the listeners, if the state changed since the last time. */
  commit(): void {
    if (this.depth || !this.#listeners.size) return;
    const previous = this.#state!;
    const next = createFormState(this.form, previous);
    if (next === previous) return;
    this.#state = next;
    // A copy: a listener added now starts with the next change.
    for (const notify of [...this.#listeners])
      handleIsolated(() => notify(next, previous));
  }

  clear(): void {
    this.#listeners.clear();
  }

  /** Takes the state as told, after a silent write. */
  skip(): void {
    if (this.#listeners.size)
      this.#state = createFormState(this.form, this.#state);
  }
}
