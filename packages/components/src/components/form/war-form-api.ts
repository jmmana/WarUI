/** The methods of war-form. Reads answer at once; writes wait for the form code. */
import { getFeatureController, loadFeature } from '../../base/features.js';
import { WarElement } from '../../base/war-element.js';
import { applyFormMethods } from './form-methods.js';
import { EMPTY_STATE, getFormValue, getPathText } from './form-lookup.js';
import type { FormController } from './form-controller.js';
import type {
  WarFormLastSubmission,
  WarFormTransform,
} from './form-submit-types.js';
import type {
  WarFormFieldPath,
  WarFormFieldPathValue,
  Untyped,
  WarFormWatchPath,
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
  WarFormInitialValues,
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
  declare initialValues: WarFormInitialValues;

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

  declare readonly isDirty: boolean;
  declare readonly isPristine: boolean;
  declare readonly isTouched: boolean;
  declare readonly isUntouched: boolean;
  declare readonly dirtyFields: Readonly<Record<string, unknown>>;
  declare readonly touchedFields: Readonly<Record<string, unknown>>;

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
    return getFormValue(this.formState.values, getPathText(path));
  }

  /** True when the field differs from its starting value. */
  declare readonly isFieldDirty: (path: string) => boolean;
  /** True when the field, or one below it, has been touched. */
  declare readonly isFieldTouched: (path: string) => boolean;
  declare readonly setTouched: (
    path: string,
    isTouched?: boolean,
  ) => Promise<void>;
  /** Writes one value by path; `true` or `markTouched` also marks the field touched. */
  declare readonly setValue: <P extends WarFormFieldPath<TValues>>(
    path: P | readonly string[],
    value: WarFormFieldPathValue<TValues, P>,
    options?: boolean | WarFormSetOptions,
  ) => Promise<void>;
  /** Empties a field, or all below a path, by type: `''`, false, null, `[]`. */
  declare readonly clearField: (
    path: string,
    options?: WarFormSetOptions,
  ) => Promise<void>;
  /** Writes many values at once; objects merge key by key, lists are replaced. */
  declare readonly setValues: (values: WarFormValues) => Promise<void>;
  /** Groups the writes of `change`: one notification, and none if it throws. */
  declare readonly batch: (change: () => void) => Promise<void>;
  /** Values, errors, dirty and touched flags. */
  declare readonly getState: () => Promise<WarFormState>;
  /** Goes back to the initial values, or starts again from `values`. */
  declare readonly reset: (
    values?: WarFormValues,
    options?: WarFormResetOptions,
  ) => Promise<void>;
  /** Sets one field, or everything below a path, back to where it started. */
  declare readonly resetField: (
    path: string,
    options?: WarFormResetFieldOptions,
  ) => Promise<void>;
  /** Replaces the start that dirty state compares with; the values stay. */
  declare readonly setInitialValues: (values: WarFormValues) => Promise<void>;
  /** The changed values only, ready to send as a partial update. */
  declare readonly getDirtyValues: (
    options?: WarFormDirtyOptions,
  ) => WarFormValues;
  /** The whole state as a token; undefined until the form code is here. */
  declare readonly snapshot: () => WarFormSnapshot | undefined;
  /** Brings a snapshot of this form back; false for one of another form. */
  declare readonly restore: (
    snapshot: WarFormSnapshot,
    options?: { valuesOnly?: boolean },
  ) => boolean;
  /** Checks everything and shows the errors; true when there are none. */
  declare readonly checkValidity: () => Promise<boolean>;
  /** Shows messages from a server by field path; they clear as fields change. */
  declare readonly setErrors: (errors: WarFormErrorInput) => Promise<void>;
  /** The messages shown now, by path. */
  declare readonly getErrors: () => WarFormErrors;
  /** Removes every message. */
  declare readonly clearErrors: (options?: {
    /** Only the messages of this source. */
    source?: 'server' | 'manual' | 'client';
  }) => Promise<void>;
  /** Submits as a submit button would; true when the values were accepted. */
  declare readonly submit: (intent?: string) => Promise<boolean>;

  static {
    applyFormMethods(this.prototype);
  }

  /**
   * A copy of the values now, or of what is below `path`; the starting ones
   * until the form code is here.
   */
  getValues(): WarFormValues;
  getValues(path: string): unknown;
  getValues(path?: string): unknown {
    const engine = this.loadedEngine;
    if (engine && this.isConnected) engine.readAll();
    if (path !== undefined) return this.getValue(path);
    return engine ? engine.getValues() : this.getInitialValues();
  }

  /** Hears each change, or only of what `select` takes; returns how to stop. */
  declare readonly subscribe: {
    (listener: WarFormListener, options?: WarFormSubscribeOptions): () => void;
    <T>(
      select: (state: WarFormModelState) => T,
      listener: (slice: T, previous: T) => void,
      isSame?: (first: T, second: T) => boolean,
    ): () => void;
  };
  /** Hears of one field, and only of the slices asked for; returns how to stop. */
  declare readonly subscribeField: (
    path: string,
    listener: (
      next: WarFormFieldSubscription,
      previous: WarFormFieldSubscription,
    ) => void,
    options?: WarFormSubscribeFieldOptions,
  ) => () => void;
  /** Hears of paths, subtrees or `items.*.qty`, once per change or batch. */
  declare readonly watch: (
    paths: WarFormWatchPath<TValues> | readonly WarFormWatchPath<TValues>[],
    listener: (result: unknown, previous: unknown) => void,
    options?: WarFormWatchOptions,
  ) => () => void;
  /** Focuses the field of a path; `select` also selects its text. */
  declare readonly setFocus: (
    path: string,
    options?: WarFormFocusOptions,
  ) => Promise<void>;
  /** Moves a field and its state to a new path; rejects when it is taken. */
  declare readonly renameField: (
    from: string,
    to: string,
    options?: WarFormRenameOptions,
  ) => Promise<void>;
  /** The paths the form has, in canonical form. */
  declare readonly getRegisteredPaths: () => string[];
  /** Every field and how it is bound, as read-only copies. */
  declare readonly getFieldRegistry: () => readonly WarFormRegistryEntry[];
  /** @internal Binds an element that is inside a shadow root. */
  declare readonly bindElement: (element: Element) => Promise<void>;
  declare readonly getFieldElements: (path: string) => HTMLElement[];
  /** The value, dirty, touched and error of one field now. */
  declare readonly getFieldState: (path: string) => WarFormFieldSubscription;
  /** What the field itself shows, before `parse` and coercion. */
  declare readonly getRawValue: (path: string) => unknown;
  /** The value the field started with, after all defaults. */
  declare readonly getDefaultValue: (path: string) => unknown;
  #bound = new Map<string, WarFormRegistration>();

  /** Binds a native control to a path: `name`, `ref`, `onChange`, `onBlur`. */
  register(
    target: WarFormFieldPath<TValues> | readonly string[],
    options?: WarFormFieldOptions,
  ): WarFormRegistration {
    const path = getPathText(target);
    if (options)
      void this.handleCall((engine) => engine.calls.register(path, options));
    let bound = this.#bound.get(path);
    if (bound) return bound;
    bound = {
      name: path,
      ref: (element) => {
        if (!element) return;
        if (!element.getAttribute('name')) element.setAttribute('name', path);
        void this.bindElement(element);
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
    if (options) void this.handleCall((e) => e.calls.setIdKey(path, options));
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
  /** Turns the values into what the handler gets; the form keeps its own. */
  declare transformValues?: WarFormTransform;
  /** More steps, run in order after `transformValues`; each may be async. */
  declare transformPipeline?: readonly WarFormTransform[];
  /** Fails a handler that takes longer than this, in ms; 0 or unset: never. */
  declare submitTimeout?: number;
  /** `current` (default) retries with the values of now, `previous` the same. */
  declare retryPayload?: 'current' | 'previous';
  /** Sends again after a failure. There once the form code is here. */
  declare readonly retrySubmit?: () => Promise<boolean>;
  /** True after a send failed, timed out or was called off. */
  declare readonly canRetry?: boolean;
  /** What the last send with a handler carried. */
  declare readonly lastSubmission?: WarFormLastSubmission;
}
