/** Public types of war-form. */
import type {
  WarFormCondition,
  WarFormResultInput,
} from './form-rule-types.js';

export type * from './form-rule-types.js';

/** The values of a form, nested by field path (`address.city`, `items[0].price`). */
export type WarFormValues = Record<string, unknown>;

/** The starting values, or a function that loads them. */
export type WarFormInitialValues =
  WarFormValues | (() => Promise<WarFormValues>) | undefined;

/** Messages by field path. The empty path holds the messages of the whole form. */
export type WarFormErrors = Record<string, string[]>;

/**
 * Errors as a server or a handler may give them: a map by path, or a list of
 * issues. A path may be a string (`items[0].price`) or its segments.
 */
export type WarFormErrorInput =
  | Readonly<Record<string, string | readonly string[]>>
  | readonly {
      readonly path?: string | readonly unknown[];
      readonly field?: string;
      readonly name?: string;
      readonly message: string;
    }[];

export interface WarFormValidatorContext {
  /** All the values of the form, for rules that compare fields. */
  values: WarFormValues;
  /** The path being validated (empty for the form-level function). */
  path: string;
  /** Aborted when a newer check replaces this one. */
  signal: AbortSignal;
  /** The same as `path`. */
  field: string;
  /** Reads another field; what it gives cannot be changed. */
  getValue: (path: string) => unknown;
}

type ValidatorAnswer =
  WarFormResultInput | readonly WarFormResultInput[] | null | undefined | void;

/**
 * A field rule: returns a message, a result or a list of them, or nothing when
 * the value is valid.
 */
export type WarFormValidator = ((
  value: unknown,
  context: WarFormValidatorContext,
) => ValidatorAnswer | Promise<ValidatorAnswer>) & {
  /** Set on the function: it is asked only while this answers true. */
  when?: WarFormCondition;
};

/** The form-level rule: messages by path, or one message for the whole form. */
export type WarFormValidate = (
  values: WarFormValues,
  context: WarFormValidatorContext,
) =>
  | WarFormErrorInput
  | string
  | null
  | undefined
  | void
  | Promise<WarFormErrorInput | string | null | undefined | void>;

export interface WarStandardSchemaIssue {
  readonly message: string;
  readonly path?:
    readonly (PropertyKey | { readonly key: PropertyKey })[] | undefined;
}

export type WarStandardSchemaResult =
  | { readonly value?: unknown; readonly issues?: undefined }
  | { readonly issues: readonly WarStandardSchemaIssue[] };

/**
 * The adapter contract of `schema`: Standard Schema (standardschema.dev), which
 * Zod, Valibot and ArkType schemas already implement.
 */
export interface WarStandardSchema {
  readonly '~standard': {
    readonly version: 1;
    readonly vendor: string;
    readonly validate: (
      value: unknown,
    ) => WarStandardSchemaResult | Promise<WarStandardSchemaResult>;
  };
}

/** What `schema` takes: a JSON Schema object or any Standard Schema. */
export type WarFormSchema = WarStandardSchema | object;

/** When a field is first checked; a field with an error is always rechecked on change. */
export type WarFormValidateOn = 'submit' | 'blur' | 'change';

/** Why a field was checked. */
export type WarFormValidateReason =
  'change' | 'blur' | 'submit' | 'dependency' | 'manual';

export type WarFormLayout = 'vertical' | 'horizontal' | 'inline';

/** What gets focus after a failed submit. */
export type WarFormErrorFocus = 'field' | 'summary' | 'none';

export interface WarFormState {
  values: WarFormValues;
  initialValues: WarFormValues;
  errors: WarFormErrors;
  isDirty: boolean;
  isTouched: boolean;
  isValid: boolean;
  isValidating: boolean;
  isSubmitting: boolean;
  dirtyFields: string[];
  touchedFields: string[];
  submitCount: number;
}

export interface WarFormSubmitContext {
  /** The native form data, when war-form has a `<form>`. */
  formData: FormData | undefined;
  form: HTMLFormElement | null;
  submitter: HTMLElement | null;
  /** Aborted if the form leaves the page while the handler runs. */
  signal: AbortSignal;
  /** The `submit` event that started this; null without a `<form>`. */
  event: SubmitEvent | null;
  /** `data-intent` or `name="intent"` of the button, or `submit(intent)`. */
  intent: string | undefined;
  /** The values as they were before `transformValues` and its pipeline. */
  rawValues?: WarFormValues;
}

/** A step of `transformValues` or `transformPipeline`. */
export type WarFormTransform = (
  values: WarFormValues,
  context: WarFormSubmitContext,
) => WarFormValues | void | Promise<WarFormValues | void>;

/** What the last send with a handler carried. */
export interface WarFormLastSubmission {
  values: WarFormValues;
  rawValues: WarFormValues;
  intent: string | undefined;
}

/** How a send that started ended. */
export interface WarFormSubmitSettled {
  status: 'success' | 'error' | 'aborted';
  result?: unknown;
  error?: unknown;
}

/** Where the last send with a handler stands. */
export type WarFormSubmitStatus =
  'idle' | 'pending' | 'success' | 'error' | 'aborted';

/**
 * Why it ended in `error`: the handler threw, it gave messages for the fields,
 * or it took too long.
 */
export type WarFormSubmitErrorKind = 'exception' | 'server-errors' | 'timeout';

/**
 * Sends the values. Resolve for success, throw for failure. Return or throw
 * `{ errors }` to show server messages on the fields.
 */
export type WarFormSubmitHandler = (
  values: WarFormValues,
  context: WarFormSubmitContext,
) => unknown;

export interface WarFormChangeDetail {
  /** The path that changed; empty when many changed at once (`setValues`). */
  path: string;
  value: unknown;
  values: WarFormValues;
  isDirty: boolean;
}

export interface WarFormSubmitDetail {
  values: WarFormValues;
  formData: FormData | undefined;
  submitter: HTMLElement | null;
}

export interface WarFormInvalidDetail {
  errors: WarFormErrors;
}

/** The read-only state given by `formState` and to subscribers. */
export interface WarFormModelState {
  readonly values: WarFormValues;
  readonly initialValues: WarFormValues;
  readonly errors: WarFormErrors;
  /** `true` at each changed field, in the shape of the values. */
  readonly dirtyFields: Readonly<Record<string, unknown>>;
  /** `true` at each touched field, in the shape of the values. */
  readonly touchedFields: Readonly<Record<string, unknown>>;
  readonly isDirty: boolean;
  readonly isPristine: boolean;
  readonly isTouched: boolean;
  readonly isUntouched: boolean;
  readonly isValid: boolean;
  readonly isValidating: boolean;
  readonly isSubmitting: boolean;
  /** The function in `initialValues` has not answered yet. */
  readonly isLoadingInitial: boolean;
  /** The function in `initialValues` failed. */
  readonly hasInitialError: boolean;
  readonly submitCount: number;
  /** The attempts that passed and were sent. */
  readonly acceptedSubmitCount?: number;
  /** `idle` until a handler runs. Until the form code is here these are absent. */
  readonly submitStatus?: WarFormSubmitStatus;
  readonly submitErrorKind?: WarFormSubmitErrorKind;
  /** What the handler of the last successful send answered. */
  readonly submitResult?: unknown;
  /** What the handler of the last failed send threw or answered. */
  readonly submitError?: unknown;
  readonly submitSucceeded?: boolean;
  readonly submitFailed?: boolean;
  /** How many paths have a message. */
  readonly errorCount: number;
}

/** When a field becomes touched: when it loses focus, or as soon as it changes. */
export type WarFormTouchOn = 'blur' | 'change';

/** What writing below a missing object does: create it, or warn and write nothing. */
export type WarFormMissingPaths = 'create' | 'warn';

export interface WarFormSetOptions {
  markTouched?: boolean;
  /** `false` moves the starting value too, so the field stays pristine. */
  markDirty?: boolean;
  /** No `war-form-change`, `onValuesChange` or subscriber call. */
  silent?: boolean;
  /** The same as `markTouched`. */
  shouldTouch?: boolean;
  /** False makes the written value the new start, so the field is not dirty. */
  shouldDirty?: boolean;
  /** Checks the field, and the fields below it, after writing. */
  shouldValidate?: boolean;
  /** False writes without the check a change would start. */
  validate?: boolean;
}

export interface WarFormResetOptions {
  /** Fields the user edited keep their value and stay dirty. */
  keepDirtyValues?: boolean;
  /** Only the starting values change. */
  keepValues?: boolean;
}

export interface WarFormResetFieldOptions {
  keepTouched?: boolean;
  keepError?: boolean;
  /** The value stays as typed. */
  keepDirty?: boolean;
  /** Replaces what the field starts with, then resets to it. */
  defaultValue?: unknown;
}

export interface WarFormDirtyOptions {
  /** A changed list comes whole (the default) or with its changed items only. */
  arrayPolicy?: 'whole' | 'items';
}

/** An opaque token of the whole state, for `restore()`. */
export interface WarFormSnapshot {
  readonly createdAt: number;
}

export type WarFormTopic = 'values' | 'dirty' | 'touched' | 'status';

export interface WarFormSubscribeOptions {
  topics?: readonly WarFormTopic[];
}

export type WarFormListener = (
  state: WarFormModelState,
  previous: WarFormModelState,
) => void;

/** One item of a list; `key` stays with the item when it moves. */
export interface WarFormArrayItem {
  readonly key: string;
  readonly index: number;
  readonly path: string;
  readonly value: unknown;
}

/** The operations of `fieldArray(path)`; an index outside the list does nothing. */
export interface WarFormArray {
  readonly items: readonly WarFormArrayItem[];
  append(value: unknown): Promise<void>;
  prepend(value: unknown): Promise<void>;
  insert(index: number, value: unknown): Promise<void>;
  remove(index: number): Promise<void>;
  move(from: number, to: number): Promise<void>;
  swap(first: number, second: number): Promise<void>;
}

export type * from './form-option-types.js';
