/** The optional settings of war-form and the methods that go with them. */
import type { Untyped } from './form-path-types.js';
import type { PropertyDeclarations } from 'lit';
import { WarFormApi } from './war-form-api.js';
import type {
  WarFormArrayChanges,
  WarFormArrayDirtyMode,
  WarFormComparator,
  WarFormFieldMode,
  WarFormExport,
  WarFormExportOptions,
  WarFormFieldOptions,
  WarFormHistoryOptions,
  WarFormPersistOptions,
  WarFormUnmountPolicy,
  WarFormUnregisterOptions,
} from './form-option-types.js';
import type { WarFormValues } from './form-types.js';

export abstract class WarFormOptions<TValues = Untyped> extends WarFormApi<TValues> {
  static override properties: PropertyDeclarations = {
    fields: { attribute: false },
    isEqual: { attribute: false },
    keepValuesOnUnmount: { attribute: false },
    arrayDirtyMode: { attribute: 'array-dirty-mode' },
    history: { attribute: false },
    persist: { attribute: false },
    onInitialLoadError: { attribute: false },
    onDraftRestored: { attribute: false },
    notice: { state: true },
    defaultValues: { attribute: false },
  };

  /** The same as `initialValues`. */
  get defaultValues(): WarFormApi['initialValues'] {
    return this.initialValues;
  }

  set defaultValues(values: WarFormApi['initialValues']) {
    this.initialValues = values;
  }

  /** `uncontrolled` (default) or `controlled`, for fields without a `mode`. */
  declare defaultFieldMode?: WarFormFieldMode;
  /** `form-first` (default) or `field-first`: whose default value wins. */
  declare defaultPrecedence?: 'form-first' | 'field-first';
  /** False writes nothing below a missing object, like `missing-paths="warn"`. */
  declare createMissingContainers?: boolean;
  /** False makes `items.0` an object key instead of an array index. */
  declare numericSegmentsCreateArrays?: boolean;
  /** `keep-all` (default), `keep-value` or `remove`. */
  declare unmountPolicy?: WarFormUnmountPolicy;
  /** A character that escapes `.` and brackets in field names, besides `\`. */
  declare pathEscapeChar?: string;
  /** False leaves focus where it is after a failed submit. */
  declare focusOnError?: boolean;
  /** `dom` (default) or `registration`: which invalid field comes first. */
  declare focusOrder?: 'dom' | 'registration';
  /** Sends disabled fields too. */
  declare submitDisabled?: boolean;
  /** Checks disabled fields too. */
  declare validateDisabled?: boolean;
  /** How long an async `defaultValue` may take; no limit by default. */
  declare defaultTimeoutMs?: number;
  /** @internal Options given to `register()`, by path. */
  declare registered?: Readonly<Record<string, WarFormFieldOptions>>;

  /** Rules by field path: `isEqual`, `parse`, `format`, `keepValueOnUnmount`. */
  declare fields: Readonly<Record<string, WarFormFieldOptions>> | undefined;
  /** How every field compares with its start. */
  declare isEqual: WarFormComparator | undefined;
  /** False takes out the values of fields that leave the page. */
  declare keepValuesOnUnmount: boolean;
  /** `identity` (default) or `index`: how list items are compared. */
  declare arrayDirtyMode: WarFormArrayDirtyMode;
  /** Undo and redo; off unless `enabled`. */
  declare history: WarFormHistoryOptions | undefined;
  /** Keeps a draft in the browser; nothing is stored without it. */
  declare persist: WarFormPersistOptions | undefined;
  /** Called when the function in `initialValues` fails. */
  declare onInitialLoadError: ((error: unknown) => void) | null;
  /** Called after a stored draft was brought back. */
  declare onDraftRestored: ((values: WarFormValues) => void) | null;
  /** @internal What the form code shows above the fields. */
  declare notice: unknown;

  constructor() {
    super();
    this.fields = undefined;
    this.isEqual = undefined;
    this.keepValuesOnUnmount = true;
    this.arrayDirtyMode = 'identity';
    this.history = undefined;
    this.persist = undefined;
    this.onInitialLoadError = null;
    this.onDraftRestored = null;
  }

  /** Items added, removed, moved and modified since the start. */
  declare getArrayChanges: (path: string) => WarFormArrayChanges;
  /** The text a field shows, when the form holds another form of it. */
  declare getDisplayValue: (path: string) => unknown;
  /** Takes a value out of the form. */
  declare unregister: (
    path: string,
    options?: WarFormUnregisterOptions,
  ) => Promise<void>;
  /** Calls the function in `initialValues` again and starts over. */
  declare reloadInitialValues: () => Promise<void>;

  get canUndo(): boolean {
    return this.loadedEngine?.extras.history.canUndo ?? false;
  }

  get canRedo(): boolean {
    return this.loadedEngine?.extras.history.canRedo ?? false;
  }

  /** Goes back one change; false when there is none. */
  declare undo: () => Promise<boolean>;
  declare redo: () => Promise<boolean>;
  /** The state as JSON-safe data; password fields are left out. */
  declare exportState: (
    options?: WarFormExportOptions,
  ) => Promise<WarFormExport>;
  /** Loads exported state; rejects, changing nothing, when it is not valid. */
  declare importState: (json: string | WarFormExport) => Promise<void>;
  /** Removes the stored draft. */
  declare clearDraft: () => Promise<void>;
}
