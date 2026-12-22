/** Public types of war-form. */

/** The values of a form, nested by field path (`address.city`, `items[0].price`). */
export type WarFormValues = Record<string, unknown>;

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
}

/** A field rule: returns a message, or nothing when the value is valid. */
export type WarFormValidator = (
  value: unknown,
  context: WarFormValidatorContext,
) => string | null | undefined | void | Promise<string | null | undefined | void>;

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
  readonly path?: readonly (PropertyKey | { readonly key: PropertyKey })[] | undefined;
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
}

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
