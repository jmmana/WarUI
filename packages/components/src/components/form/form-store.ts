/** `createFormStore()`: the state model of war-form without any element. */
import { FormController } from './form-controller.js';
import { isSameFormData } from './form-data.js';
import { WarFormApi } from './war-form-api.js';
import { WarFormOptions } from './war-form-options.js';
import type { WarForm } from './war-form.js';
import type { WarFormStore, WarFormStoreOptions } from './form-store-types.js';

export type * from './form-store-types.js';

const DEFAULTS = {
  initialValues: undefined,
  validators: {},
  validate: null,
  schema: undefined,
  messages: {},
  validateOn: 'submit',
  touchOn: 'blur',
  missingPaths: 'create',
  submitHandler: null,
  keepValuesOnUnmount: true,
  arrayDirtyMode: 'identity',
};

/** What the form code asks of an element, answered without one. */
class HeadlessForm extends EventTarget {
  readonly localName = 'war-form';
  readonly isConnected = true;
  readonly formElement = null;
  readonly shadowRoot = null;
  readonly updateComplete = Promise.resolve(true);
  readonly bindings = new Set<() => void>();
  #engine: FormController | undefined;

  constructor(options: WarFormStoreOptions) {
    super();
    Object.assign(this, DEFAULTS, options);
    const engine = new FormController(this as unknown as WarForm);
    engine.loadErrorView = () => Promise.resolve(undefined);
    this.#engine = engine;
    engine.rebase();
  }

  get loadedEngine(): FormController {
    if (!this.#engine) throw new Error('this form store was destroyed');
    return this.#engine;
  }

  handleCall<T>(use: (engine: FormController) => T): Promise<T> {
    return new Promise((resolve) => resolve(use(this.loadedEngine)));
  }

  addController(): void {}
  toggleAttribute(): void {}
  setAttribute(): void {}
  removeAttribute(): void {}
  getAttribute(): null {
    return null;
  }
  closest(): null {
    return null;
  }
  getRootNode(): this {
    return this;
  }
  querySelector(): null {
    return null;
  }
  querySelectorAll(): [] {
    return [];
  }

  /** Keeps a war-form and this store showing the same values. */
  bind(form: WarForm): () => void {
    const store = this as unknown as WarFormStore;
    const show = () => {
      const { initialValues, values } = store.formState;
      if (!isSameFormData(form.getInitialValues(), initialValues))
        void form.setInitialValues(structuredClone(initialValues));
      void form.setValues(structuredClone(values));
    };
    const take = (event: Event) => {
      const { values } = (event as CustomEvent<{ values: object }>).detail;
      void store.setValues(values as never);
    };
    form.initialValues = store.getInitialValues();
    show();
    const stop = store.subscribe(show, { topics: ['values'] });
    form.addEventListener('war-form-change', take);
    const unbind = () => {
      stop();
      form.removeEventListener('war-form-change', take);
      this.bindings.delete(unbind);
    };
    this.bindings.add(unbind);
    return unbind;
  }

  /** Removes every binding and subscription; the store cannot be used after. */
  destroy(): void {
    for (const unbind of [...this.bindings]) unbind();
    this.#engine?.subscriptions.clear();
    this.#engine?.hostDisconnected();
    this.#engine = undefined;
  }
}

// The methods of war-form work on anything that has an engine.
for (const source of [WarFormApi.prototype, WarFormOptions.prototype])
  for (const [name, descriptor] of Object.entries(
    Object.getOwnPropertyDescriptors(source),
  ))
    // Setters are the reactive properties of the element: plain values here.
    if (
      !descriptor.set &&
      !['constructor', 'loadedEngine', 'handleCall'].includes(name)
    )
      Object.defineProperty(HeadlessForm.prototype, name, descriptor);

/** The values, flags, lists, snapshots and subscriptions of a form, with no UI. */
export function createFormStore(
  options: WarFormStoreOptions = {},
): WarFormStore {
  return new HeadlessForm(options) as unknown as WarFormStore;
}
