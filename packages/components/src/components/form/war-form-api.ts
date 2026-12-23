/** The methods of war-form. Reads answer at once; writes wait for the form code. */
import { getFeatureController, loadFeature } from '../../base/features.js';
import { WarElement } from '../../base/war-element.js';
import { defineFormMethods } from './form-methods.js';
import { EMPTY_STATE, readFormValue } from './form-lookup.js';
import type { FormController } from './form-controller.js';
import type {
  FieldPath,
  FieldPathValue,
  Untyped,
  WatchPath,
} from './form-path-types.js';
import type {
  WarFormArrayOptions,
  WarFormFieldOptions,
  WarFormFieldSubscription,
  WarFormPath,
  WarFormFocusOptions,
  WarFormRegistration,
  WarFormRegistryEntry,
  WarFormRenameOptions,
  WarFormSubscribeFieldOptions,
  WarFormWatchOptions,
} from './form-option-types.js';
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

export abstract class WarFormApi<TValues = Untyped> extends WarElement {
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
  getValue(path: WarFormPath): unknown {
    const engine = this.loadedEngine;
    if (engine) return engine.calls.getValue(path);
    return readFormValue(this.formState.values, path);
  }

  /** True when the field differs from its starting value. */
  declare isFieldDirty: (path: string) => boolean;
  /** True when the field, or one below it, has been touched. */
  declare isFieldTouched: (path: string) => boolean;
  declare setTouched: (path: string, isTouched?: boolean) => Promise<void>;
  /** Writes one value by path; `true` or `markTouched` also marks the field touched. */
  declare setValue: <P extends FieldPath<TValues>>(
    path: P | readonly string[],
    value: FieldPathValue<TValues, P>,
    options?: boolean | WarFormSetOptions,
  ) => Promise<void>;
  /** Empties a field, or all below a path, by type: `''`, false, null, `[]`. */
  declare clearField: (
    path: string,
    options?: WarFormSetOptions,
  ) => Promise<void>;
  /** Writes many values at once; objects merge key by key, lists are replaced. */
  declare setValues: (values: WarFormValues) => Promise<void>;
  /** Groups the writes of `change`: one notification, and none if it throws. */
  declare batch: (change: () => void) => Promise<void>;
  /** Values, errors, dirty and touched flags. */
  declare getState: () => Promise<WarFormState>;
  /** Goes back to the initial values, or starts again from `values`. */
  declare reset: (
    values?: WarFormValues,
    options?: WarFormResetOptions,
  ) => Promise<void>;
  /** Sets one field, or everything below a path, back to where it started. */
  declare resetField: (
    path: string,
    options?: WarFormResetFieldOptions,
  ) => Promise<void>;
  /** Replaces the start that dirty state compares with; the values stay. */
  declare setInitialValues: (values: WarFormValues) => Promise<void>;
  /** The changed values only, ready to send as a partial update. */
  declare getDirtyValues: (options?: WarFormDirtyOptions) => WarFormValues;
  /** The whole state as a token; undefined until the form code is here. */
  declare snapshot: () => WarFormSnapshot | undefined;
  /** Brings a snapshot of this form back; false for one of another form. */
  declare restore: (
    snapshot: WarFormSnapshot,
    options?: { valuesOnly?: boolean },
  ) => boolean;
  /** Checks everything and shows the errors; true when there are none. */
  declare checkValidity: () => Promise<boolean>;
  /** Shows messages from a server by field path; they clear as fields change. */
  declare setErrors: (errors: WarFormErrorInput) => Promise<void>;
  /** The messages shown now, by path. */
  declare getErrors: () => WarFormErrors;
  /** Removes every message. */
  declare clearErrors: () => Promise<void>;
  /** Submits as a submit button would; true when the values were accepted. */
  declare submit: () => Promise<boolean>;

  static {
    defineFormMethods(this.prototype);
  }

  /**
   * A copy of the values now, or of what is below `path`; the starting ones
   * until the form code is here.
   */
  getValues(): WarFormValues;
  getValues(path: string): unknown;
  getValues(path?: string): unknown {
    if (path !== undefined) {
      this.loadedEngine?.readAll();
      return this.getValue(path);
    }
    const engine = this.loadedEngine;
    if (!engine) return this.getInitialValues();
    if (this.isConnected) engine.readAll();
    return engine.getValues();
  }

  /** Hears each change, or only of what `select` takes; returns how to stop. */
  declare subscribe: {
    (listener: WarFormListener, options?: WarFormSubscribeOptions): () => void;
    <T>(
      select: (state: WarFormModelState) => T,
      listener: (slice: T, previous: T) => void,
      isSame?: (first: T, second: T) => boolean,
    ): () => void;
  };
  /** Hears of one field, and only of the slices asked for; returns how to stop. */
  declare subscribeField: (
    path: string,
    listener: (
      next: WarFormFieldSubscription,
      previous: WarFormFieldSubscription,
    ) => void,
    options?: WarFormSubscribeFieldOptions,
  ) => () => void;
  /** Hears of paths, subtrees or `items.*.qty`, once per change or batch. */
  declare watch: (
    paths: WatchPath<TValues> | readonly WatchPath<TValues>[],
    listener: (result: unknown, previous: unknown) => void,
    options?: WarFormWatchOptions,
  ) => () => void;
  /** Focuses the field of a path; `select` also selects its text. */
  declare setFocus: (
    path: string,
    options?: WarFormFocusOptions,
  ) => Promise<void>;
  /** Moves a field and its state to a new path; rejects when it is taken. */
  declare renameField: (
    from: string,
    to: string,
    options?: WarFormRenameOptions,
  ) => Promise<void>;
  /** The paths the form has, in canonical form. */
  declare getRegisteredPaths: () => string[];
  /** Every field and how it is bound, as read-only copies. */
  declare getFieldRegistry: () => readonly WarFormRegistryEntry[];
  /** @internal Says that a widget adapter has the path. */
  declare setAdapted: (path: string, isAdapted: boolean) => Promise<void>;
  /** @internal Binds an element that is inside a shadow root. */
  declare bindElement: (element: Element) => Promise<void>;
  declare getFieldElements: (path: string) => HTMLElement[];
  /** @internal Runs `read` before the values are read; returns how to stop. */
  declare addReader: (read: () => void) => () => void;
  /** The value, dirty, touched and error of one field now. */
  declare getFieldState: (path: string) => WarFormFieldSubscription;
  /** What the field itself shows, before `parse` and coercion. */
  declare getRawValue: (path: string) => unknown;
  /** The element of a path bound by a controller, for focus. */
  declare setFieldElement: (path: string, element?: Element) => Promise<void>;
  /** The value the field started with, after all defaults. */
  declare getDefaultValue: (path: string) => unknown;
  #bound = new Map<string, WarFormRegistration>();

  /** Binds a native control to a path: `name`, `ref`, `onChange`, `onBlur`. */
  register(
    target: FieldPath<TValues> | readonly string[],
    options?: WarFormFieldOptions,
  ): WarFormRegistration {
    const path =
      typeof target === 'string'
        ? target
        : target.map((key) => key.replace(/[.[\]\\]/g, '\\$&')).join('.');
    if (options)
      void this.handleCall((engine) => engine.calls.register(path, options));
    let bound = this.#bound.get(path);
    if (bound) return bound;
    bound = {
      name: path,
      ref: (element) => {
        if (!element) return;
        if (!element.getAttribute('name')) element.setAttribute('name', path);
        if (!this.contains(element)) void this.bindElement(element);
      },
      onChange: () =>
        void this.handleCall((engine) => engine.calls.syncPath(path)),
      onBlur: () => void this.setTouched(path),
    };
    this.#bound.set(path, bound);
    return bound;
  }

  /** Adds, removes and reorders the items of a list, keeping each item's state; `idKey` identifies them. */
  fieldArray(path: string, options?: WarFormArrayOptions): WarFormArray {
    const idKey = options?.idKey;
    if (idKey !== undefined)
      void this.handleCall((engine) => {
        engine.extras.idKeys.set(path, idKey);
        engine.syncState();
      });
    const getItems = () => this.loadedEngine?.arrays.getItems(path) ?? [];
    const list = {
      get items() {
        return getItems();
      },
    } as unknown as Record<string, unknown>;
    for (const name of 'append prepend insert remove move swap'.split(' '))
      list[name] = (...args: unknown[]) =>
        this.handleCall((engine) => engine.calls.editArray(path, name, args));
    return list as unknown as WarFormArray;
  }
}
