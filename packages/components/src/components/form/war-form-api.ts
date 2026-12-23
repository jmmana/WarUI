/** The methods of war-form. Reads answer at once; writes wait for the form code. */
import { getFeatureController, loadFeature } from '../../base/features.js';
import { WarElement } from '../../base/war-element.js';
import type { FormController } from './form-controller.js';
import type {
  WarFormArray,
  WarFormDirtyOptions,
  WarFormErrorInput,
  WarFormErrors,
  WarFormListener,
  WarFormModelState,
  WarFormResetFieldOptions,
  WarFormResetOptions,
  WarFormSetOptions,
  WarFormSnapshot,
  WarFormState,
  WarFormSubscribeOptions,
  WarFormValues,
} from './form-types.js';

const EMPTY_STATE = {
  errors: {},
  dirtyFields: {},
  touchedFields: {},
  isDirty: false,
  isPristine: true,
  isTouched: false,
  isUntouched: true,
  isValid: true,
  isValidating: false,
  isSubmitting: false,
  isLoadingInitial: false,
  hasInitialError: false,
  submitCount: 0,
};

export abstract class WarFormApi extends WarElement {
  /**
   * Starting values; dirty state and `reset()` compare with them. A field with
   * none keeps its own empty default: `''` for text, `false` for a checkbox,
   * `null` for a number or radios and `[]` for a list.
   */
  declare initialValues:
    WarFormValues | (() => Promise<WarFormValues>) | undefined;

  /** The controller, when its code has arrived. */
  protected get loadedEngine(): FormController | undefined {
    return getFeatureController<FormController>(this, 'engine');
  }

  async #loadEngine(): Promise<FormController> {
    await loadFeature(this, 'engine');
    if (this.isConnected) await this.updateComplete;
    const engine = this.loadedEngine;
    if (!engine) throw new Error('war-form is not connected or did not load');
    engine.scan();
    return engine;
  }

  /** Runs `use` at once when the code is here, else when it arrives. */
  protected handleCall<T>(
    use: (engine: FormController) => T | Promise<T>,
  ): Promise<T> {
    const engine = this.loadedEngine;
    if (!engine || !this.isConnected) return this.#loadEngine().then(use);
    return new Promise((resolve) => {
      engine.scan();
      resolve(use(engine));
    });
  }

  /** The values, errors and flags now; read-only, and shared while unchanged. */
  get formState(): WarFormModelState {
    const state = this.loadedEngine?.subscriptions.state;
    if (state) return state;
    const values = this.getInitialValues();
    return Object.freeze({ ...EMPTY_STATE, values, initialValues: values });
  }

  get isDirty(): boolean {
    return this.formState.isDirty;
  }

  get isPristine(): boolean {
    return this.formState.isPristine;
  }

  get isTouched(): boolean {
    return this.formState.isTouched;
  }

  get isUntouched(): boolean {
    return this.formState.isUntouched;
  }

  get dirtyFields(): Readonly<Record<string, unknown>> {
    return this.formState.dirtyFields;
  }

  get touchedFields(): Readonly<Record<string, unknown>> {
    return this.formState.touchedFields;
  }

  /** A copy of the starting values. */
  getInitialValues(): WarFormValues {
    const declared =
      typeof this.initialValues === 'function' ? {} : this.initialValues;
    return structuredClone(this.loadedEngine?.values.initial ?? declared ?? {});
  }

  /** The value at a path; undefined when there is none. */
  getValue(path: string): unknown {
    let value: unknown = this.formState.values;
    for (const part of path.replace(/\[(\d+)\]/g, '.$1').split(/(?<!\\)\./)) {
      const key = part.replaceAll('\\.', '.');
      value =
        typeof value === 'object' && value !== null && Object.hasOwn(value, key)
          ? (value as WarFormValues)[key]
          : undefined;
    }
    return value === undefined ? undefined : structuredClone(value);
  }

  /** True when the field differs from its starting value. */
  isFieldDirty(path: string): boolean {
    return this.loadedEngine?.values.isFieldDirty(path) ?? false;
  }

  /** True when the field, or one below it, has been touched. */
  isFieldTouched(path: string): boolean {
    const touched = [...(this.loadedEngine?.values.touched ?? [])];
    return touched.some(
      (other) =>
        other === path ||
        other.startsWith(`${path}.`) ||
        other.startsWith(`${path}[`),
    );
  }

  setTouched(path: string, isTouched = true): Promise<void> {
    return this.handleCall((engine) => engine.setTouched(path, isTouched));
  }

  /** A copy of the values now; the starting ones until the form code is here. */
  getValues(): WarFormValues {
    const engine = this.loadedEngine;
    if (!engine) return this.getInitialValues();
    if (this.isConnected) engine.readAll();
    return engine.getValues();
  }

  /** Writes one value by path; `true` or `markTouched` also marks the field touched. */
  setValue(
    path: string,
    value: unknown,
    options?: boolean | WarFormSetOptions,
  ): Promise<void> {
    return this.handleCall((engine) =>
      engine.writes.setValue(path, value, options),
    );
  }

  /** Writes many values at once; objects merge key by key, lists are replaced. */
  setValues(values: WarFormValues): Promise<void> {
    return this.handleCall((engine) => engine.writes.setValues(values));
  }

  /** Groups the writes of `change`: one notification, and none if it throws. */
  batch(change: () => void): Promise<void> {
    return this.handleCall((engine) => engine.writes.batch(change));
  }

  /** Values, errors, dirty and touched flags. */
  getState(): Promise<WarFormState> {
    return this.handleCall((engine) => (engine.readAll(), engine.getState()));
  }

  /** Goes back to the initial values, or starts again from `values`. */
  reset(values?: WarFormValues, options?: WarFormResetOptions): Promise<void> {
    return this.handleCall((engine) => engine.writes.reset(values, options));
  }

  /** Sets one field, or everything below a path, back to where it started. */
  resetField(path: string, options?: WarFormResetFieldOptions): Promise<void> {
    return this.handleCall((engine) => engine.writes.resetField(path, options));
  }

  /** Replaces the start that dirty state compares with; the values stay. */
  setInitialValues(values: WarFormValues): Promise<void> {
    return this.handleCall((engine) => engine.writes.setInitialValues(values));
  }

  /** The changed values only, ready to send as a partial update. */
  getDirtyValues(options?: WarFormDirtyOptions): WarFormValues {
    return this.loadedEngine?.writes.getDirtyValues(options) ?? {};
  }

  /** The whole state as a token; undefined until the form code is here. */
  snapshot(): WarFormSnapshot | undefined {
    return this.loadedEngine?.writes.snapshot();
  }

  /** Brings a snapshot of this form back; false for one of another form. */
  restore(
    snapshot: WarFormSnapshot,
    options?: { valuesOnly?: boolean },
  ): boolean {
    return this.loadedEngine?.writes.restore(snapshot, options) ?? false;
  }

  /** Calls `listener` after each change of the state; returns how to stop. */
  subscribe(
    listener: WarFormListener,
    options?: WarFormSubscribeOptions,
  ): () => void;
  /** Calls `listener` only when what `select` takes from the state changes. */
  subscribe<T>(
    select: (state: WarFormModelState) => T,
    listener: (slice: T, previous: T) => void,
    isSame?: (first: T, second: T) => boolean,
  ): () => void;
  subscribe(...args: unknown[]): () => void {
    let stop: (() => void) | undefined;
    let isStopped = false;
    void this.handleCall((engine) => {
      if (!isStopped) stop = engine.subscriptions.subscribe(...args);
    });
    return () => {
      isStopped = true;
      stop?.();
    };
  }

  /** Adds, removes and reorders the items of a list, keeping each item's state. */
  fieldArray(path: string): WarFormArray {
    type Name = keyof FormController['arrays']['edits'];
    const call = (name: Name, ...args: unknown[]) =>
      this.handleCall((engine) => {
        const create = engine.arrays.edits[name] as (
          ...values: unknown[]
        ) => never;
        engine.arrays.update(path, create(...args));
      });
    const getItems = () => this.loadedEngine?.arrays.getItems(path) ?? [];
    return {
      get items() {
        return getItems();
      },
      append: (value) => call('append', value),
      prepend: (value) => call('prepend', value),
      insert: (index, value) => call('insert', index, value),
      remove: (index) => call('remove', index),
      move: (from, to) => call('move', from, to),
      swap: (first, second) => call('swap', first, second),
    };
  }

  /** Checks everything and shows the errors; true when there are none. */
  checkValidity(): Promise<boolean> {
    return this.handleCall((engine) => (engine.readAll(), engine.checks.run()));
  }

  /** Shows messages from a server by field path; they clear as fields change. */
  setErrors(errors: WarFormErrorInput): Promise<void> {
    return this.handleCall(async (engine) => {
      await engine.checks.setServerErrors(errors);
      engine.syncState();
    });
  }

  /** The messages shown now, by path. */
  getErrors(): WarFormErrors {
    return this.loadedEngine?.checks.errors ?? {};
  }

  /** Removes every message. */
  clearErrors(): Promise<void> {
    return this.handleCall((engine) => {
      engine.checks.clear();
      engine.syncState();
    });
  }

  /** Submits as a submit button would; true when the values were accepted. */
  submit(): Promise<boolean> {
    return this.handleCall((engine) => engine.submission.submit());
  }
}
