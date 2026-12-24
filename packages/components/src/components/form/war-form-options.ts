/** The optional settings of war-form and the methods that go with them. */
import type {
  WarFormSubmitContext,
  WarFormLastSubmission,
  WarFormSubmitHandler,
  WarFormTransform,
  WarFormSubmitSettled,
  WarFormValidate,
} from './form-types.js';
import type {
  WarFormGroupOptions,
  WarFormGroupState,
} from './form-field-groups.js';
import type {
  WarFormAsyncOptions,
  WarFormAsyncValidator,
} from './form-async-types.js';
import type {
  WarFormMessageResolver,
  WarFormReport,
} from './form-rule-types.js';
import type { Untyped } from './form-path-types.js';
import type { PropertyDeclarations } from 'lit';
import type { WarFormSeverity } from './form-rule-types.js';
import type {
  WarFormSummaryItem,
  WarFormExternalClearOn,
  WarFormExternalOptions,
  WarFormCheckOptions,
  WarFormValidationState,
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
import { WarFormDisplayOptions } from './war-form-display-options.js';
import type { WarFormInitialValues, WarFormValues } from './form-types.js';

export abstract class WarFormOptions<
  TValues = Untyped,
> extends WarFormDisplayOptions<TValues> {
  static override properties: PropertyDeclarations = {
    fields: { attribute: false },
    isEqual: { attribute: false },
    keepValuesOnUnmount: { attribute: false },
    arrayDirtyMode: { attribute: 'array-dirty-mode' },
    history: { attribute: false },
    persist: { attribute: false },
    notice: { state: true },
    defaultValues: { attribute: false },
    // A new language writes the messages shown again.
    locale: {},
  };

  /** The same as `initialValues`. */
  get defaultValues(): WarFormInitialValues {
    return this.initialValues;
  }

  set defaultValues(values: WarFormInitialValues) {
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
  /** The severities that stop a submit; `['error']` by default. */
  declare submitBlockingSeverities?: readonly WarFormSeverity[];
  /** Asks before sending a form that has warnings. */
  declare confirmWarnings?: boolean;
  /** `firstError` (default) or `all`; `fields[path].validationStrategy` wins. */
  declare validationStrategy?: 'firstError' | 'all';
  /** Checks a field after its typing pauses this long, in ms; 0 by default. */
  declare debounceMs?: number;
  /** False lets a pause run on when the field is left. */
  declare flushOnBlur?: boolean;
  /** When fields are checked and their messages shown; see `form-modes.ts`. */
  declare validationMode?:
    'eager' | 'lazy' | 'onTouched' | 'afterSubmit' | 'lazyThenEager';
  /** Times a submit was asked for since the last reset. */
  declare readonly submitCount: number;
  /** Your own texts for rule keys; `messages` and a rule's own message win. */
  declare messageResolver?: WarFormMessageResolver;
  /** The language of the messages; `lang` of the page when absent. */
  declare locale?: string;
  /** Checks that answer later, by field path; see `asyncTimeoutMs` and friends. */
  declare asyncValidators?: Readonly<
    Record<string, WarFormAsyncValidator | readonly WarFormAsyncValidator[]>
  >;
  declare asyncTimeoutMs?: number;
  declare onAsyncFailure?: WarFormAsyncOptions['onAsyncFailure'];
  declare asyncWhen?: WarFormAsyncOptions['asyncWhen'];
  declare asyncCache?: WarFormAsyncOptions['asyncCache'];
  /** True while an async check is on its way. */
  declare readonly pending: boolean;
  /** Asks the async validators of a field again. There once a check has run. */
  declare readonly retry?: (field: string) => Promise<boolean>;
  /** Stops the async checks of a field, or of all. */
  declare readonly cancelPendingValidation?: (field?: string) => void;
  /** Forgets the kept answers of a field, or of all. */
  declare readonly clearAsyncCache?: (field?: string) => void;
  /** `validated` (default) rechecks dependents checked before; `always` all. */
  declare revalidateDependents?: 'validated' | 'always';
  /** Fields checked together, shown at `<fieldset data-war-group="name">`. */
  declare groups?: Readonly<Record<string, WarFormGroupOptions>>;
  /** The errors, validity and pending state of a group. There once checked. */
  declare readonly getGroupState?: (name: string) => WarFormGroupState;
  /** Checks of the whole form; what they say without a path is in `errors`. */
  declare formValidators?: readonly WarFormValidate[];
  declare formAsyncValidators?: readonly WarFormAsyncValidator[];
  /** `change` runs the form checks on each change, once per tick. */
  declare formValidateOn?: 'change' | 'submit';
  /** The messages of the whole form. There once checked. */
  declare readonly errors?: readonly string[];
  /** Sends the values of a valid form, as `submitHandler` does. */
  declare onSubmit?: WarFormSubmitHandler;
  /** Called when a submit is stopped by the checks. */
  declare onInvalidSubmit?: (
    report: WarFormReport,
    values: WarFormValues,
  ) => void;
  /** Called after the handler succeeded, with what it answered. */
  declare onSubmitSuccess?: (result: unknown, values: WarFormValues) => void;
  /** Called after the handler failed, once its messages are in place. */
  declare onSubmitError?: (error: unknown, values: WarFormValues) => void;
  /** False lets the browser send the form too, while the handler runs. */
  declare preventDefaultOnSubmit?: boolean;
  /** True forgets `submitSucceeded` at the first change of a value. */
  declare clearSuccessOnChange?: boolean;
  /** Runs before the checks; false, or a promise of false, calls it off. */
  declare onBeforeSubmit?: (
    values: WarFormValues,
  ) => boolean | void | Promise<boolean | void>;
  /** Called as the handler starts. */
  declare onSubmitStart?: (
    values: WarFormValues,
    context: WarFormSubmitContext,
  ) => void;
  /** Called last, however a started send ended. */
  declare onSubmitSettled?: (
    outcome: WarFormSubmitSettled,
    values: WarFormValues,
  ) => void;
  /** Called when the running handler is called off. */
  declare onSubmitAbort?: (values: WarFormValues) => void;
  /** Calls off the running handler. There once the form code is here. */
  declare readonly abortSubmit?: () => void;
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
  /** False lets the handler finish when the form leaves the page. */
  declare abortOnUnmount?: boolean;
  /**
   * `dirty` sends only what differs from the start; `all` by default. An object
   * one field holds goes whole. A key that was removed is not in what is sent.
   */
  declare submitMode?: 'all' | 'dirty';
  /** Paths that a `dirty` send always carries, as an id. */
  declare alwaysInclude?: readonly string[];
  /** With nothing changed, `skip` does not call the handler. */
  declare emptyDirtySubmit?: 'send' | 'skip';
  /** False for an intent sends it without the checks. */
  declare validateForIntent?: (intent: string | undefined) => boolean;
  /** True marks as busy only the button that submitted. */
  declare pendingOnSubmitterOnly?: boolean;
  /** `ignore` (default), `queueLatest` or `allow`. Asked during async checks: later values. */
  declare duplicateSubmitStrategy?: 'ignore' | 'queueLatest' | 'allow';
  /** Called for every submit that is not sent because of another. */
  declare onSubmitIgnored?: (values: WarFormValues) => void;
  /** What a success does to the values and to what counts as changed. */
  declare afterSuccess?: 'keep' | 'reset' | 'clear' | 'reinitialize';
  /** The new starting values from the answer, for `reinitialize`. */
  declare reinitializeFrom?: (
    result: unknown,
    sent: WarFormValues,
  ) => WarFormValues | void;
  /** An async check still unanswered this long after a submit fails. */
  declare submitTimeoutMs?: number;
  /** False leaves focus where it is after an invalid submit. */
  declare focusFirstInvalid?: boolean;
  /** How the page scrolls to a focused field; `instant` by default. */
  declare scrollBehavior?: 'smooth' | 'instant' | 'none';
  /** True from a submit until it has been checked and sent. */
  declare readonly submitting: boolean;
  /** The lines of the error summary. There once there has been a message. */
  declare readonly summary?: readonly WarFormSummaryItem[];
  /** Valid, pending, touched, dirty and validated, of all. There once checked. */
  declare readonly state?: WarFormValidationState;
  /** A rule of the whole form: messages by path, or one for the form. */
  declare validateValues?: WarFormValidate | null;
  /** Checks all now, and answers what was found. */
  declare readonly validate: (
    options?: WarFormCheckOptions,
  ) => Promise<WarFormReport>;
  /** Checks one field; rejects for a name the form has not. */
  declare readonly validateField: (
    name: string,
    options?: WarFormCheckOptions,
  ) => Promise<WarFormReport>;
  /** Checks the fields of a group of `groups`, and its own rules. */
  declare readonly validateGroup: (
    name: string,
    options?: WarFormCheckOptions,
  ) => Promise<WarFormReport>;
  /** Takes back messages, touched state and runs; values stay. */
  declare readonly resetValidation: (
    names?: string | readonly string[],
  ) => Promise<WarFormReport>;
  /** Every field counts as left. */
  declare readonly markAllTouched: () => Promise<WarFormReport>;
  /** When messages from outside go; `change` by default. */
  declare externalErrorClearOn?: WarFormExternalClearOn;
  /** Shows messages of a server: by path, with `severity`. */
  declare readonly setExternalErrors: (
    map: unknown,
    options?: WarFormExternalOptions & { focus?: boolean },
  ) => Promise<void>;
  /** Takes off the messages from outside of some paths, or all. */
  declare readonly clearExternalErrors: (
    paths?: string | readonly string[],
  ) => Promise<void>;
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
  declare onInitialLoadError?: ((error: unknown) => void) | null;
  /** Called after a stored draft was brought back. */
  declare onDraftRestored?: ((values: WarFormValues) => void) | null;
  /** @internal What the form code shows above the fields. */
  declare notice: unknown;

  constructor() {
    super();
    this.keepValuesOnUnmount = true;
    this.arrayDirtyMode = 'identity';
  }

  /** Items added, removed, moved and modified since the start. */
  declare readonly getArrayChanges: (path: string) => WarFormArrayChanges;
  /** The text a field shows, when the form holds another form of it. */
  declare readonly getDisplayValue: (path: string) => unknown;
  /** Takes a value out of the form. */
  declare readonly unregister: (
    path: string,
    options?: WarFormUnregisterOptions,
  ) => Promise<void>;
  /** Calls the function in `initialValues` again and starts over. */
  declare readonly reloadInitialValues: () => Promise<void>;

  declare readonly canUndo: boolean;
  declare readonly canRedo: boolean;
  /** False while a result of a blocking severity is shown. */
  declare readonly valid: boolean;
  declare readonly hasWarnings: boolean;

  /** Goes back one change; false when there is none. */
  declare readonly undo: () => Promise<boolean>;
  declare readonly redo: () => Promise<boolean>;
  /** The state as JSON-safe data; password fields are left out. */
  declare readonly exportState: (
    options?: WarFormExportOptions,
  ) => Promise<WarFormExport>;
  /** Loads exported state; rejects, changing nothing, when it is not valid. */
  declare readonly importState: (json: string | WarFormExport) => Promise<void>;
  /** Removes the stored draft. */
  declare readonly clearDraft: () => Promise<void>;
}
