/** Pure validation pipeline: rules, messages with placeholders, async validators. */

export interface AutoCompleteValidationError {
  key: string;
  message: string;
}

export interface AutoCompleteValidationContext {
  /** Text in the input. */
  text: string;
  /** Committed values (one entry for single mode). */
  values: readonly unknown[];
  /** Values of other fields, for cross-field rules. */
  form?: Readonly<Record<string, unknown>>;
}

export type AutoCompleteValidator = (
  value: readonly unknown[],
  context: AutoCompleteValidationContext,
) => AutoCompleteValidationError | string | null | undefined;

export type AutoCompleteAsyncValidator = (
  value: readonly unknown[],
  context: AutoCompleteValidationContext & { signal: AbortSignal },
) => Promise<AutoCompleteValidationError | string | null | undefined>;

export type AutoCompleteMessages = Record<string, string>;

export const autoCompleteDefaultMessages: AutoCompleteMessages = {
  required: 'This field is required',
  pattern: 'The value does not match the expected format',
  unmatched: 'Choose one of the suggestions',
  minItems: 'Select at least {min}',
  maxItems: 'Select at most {max}',
  custom: 'The value is not valid',
};

/** `{name}` placeholders replaced from `params`. */
export function autoCompleteFormatMessage(
  template: string,
  params: Readonly<Record<string, unknown>> = {},
): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) =>
    k in params ? String(params[k]) : `{${k}}`,
  );
}

export interface AutoCompleteRuleConfig {
  required?: boolean;
  pattern?: RegExp;
  /** Typed text must equal an option (`optionMatch` tells whether it does). */
  mustMatch?: boolean;
  optionMatch?: boolean;
  minItems?: number;
  maxItems?: number;
  validators?: readonly AutoCompleteValidator[];
  messages?: AutoCompleteMessages;
  patternMessage?: string;
  externalErrors?: readonly AutoCompleteValidationError[];
}

const asError = (
  r: AutoCompleteValidationError | string | null | undefined,
  messages: AutoCompleteMessages,
): AutoCompleteValidationError | null =>
  r == null
    ? null
    : typeof r === 'string'
      ? { key: 'custom', message: r }
      : { key: r.key, message: r.message || messages.custom || '' };

/** Checks the min and max item counts. */
function getItemCountErrors(
  config: AutoCompleteRuleConfig,
  messages: Record<string, string | undefined>,
  count: number,
): AutoCompleteValidationError[] {
  const found: AutoCompleteValidationError[] = [];
  if (
    config.minItems !== undefined &&
    count < config.minItems &&
    !(count === 0 && !config.required && config.minItems > 0 && false)
  )
    found.push({
      key: 'minItems',
      message: autoCompleteFormatMessage(messages.minItems!, {
        min: config.minItems,
        count,
      }),
    });
  if (config.maxItems !== undefined && count > config.maxItems)
    found.push({
      key: 'maxItems',
      message: autoCompleteFormatMessage(messages.maxItems!, {
        max: config.maxItems,
        count,
      }),
    });
  return found;
}

/** Runs the synchronous rules in a fixed order and returns every error. */
export function getAutoCompleteValidate(
  config: AutoCompleteRuleConfig,
  context: AutoCompleteValidationContext,
): AutoCompleteValidationError[] {
  const messages = { ...autoCompleteDefaultMessages, ...config.messages };
  const errors: AutoCompleteValidationError[] = [];
  const count = context.values.length;
  const empty = count === 0 && context.text.trim() === '';
  if (config.required && empty)
    errors.push({ key: 'required', message: messages.required! });
  if (
    config.pattern &&
    context.text.trim() !== '' &&
    !config.pattern.test(context.text.trim())
  )
    errors.push({
      key: 'pattern',
      message: config.patternMessage ?? messages.pattern!,
    });
  if (
    config.mustMatch &&
    context.text.trim() !== '' &&
    config.optionMatch === false
  )
    errors.push({ key: 'unmatched', message: messages.unmatched! });
  errors.push(...getItemCountErrors(config, messages, count));
  for (const v of config.validators ?? []) {
    const e = asError(v(context.values, context), messages);
    if (e) errors.push(e);
  }
  errors.push(...(config.externalErrors ?? []));
  return errors;
}

/**
 * Runs async validators after `debounceMs`. A newer `run` aborts the previous one; stale results
 * are dropped (the promise resolves to `undefined`).
 */
export class AutoCompleteAsyncValidation {
  private controller: AbortController | undefined;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private id = 0;
  pending = false;
  private settle: ((v: undefined) => void) | undefined;

  constructor(
    private readonly validators: readonly AutoCompleteAsyncValidator[],
    private readonly debounceMs = 300,
    private readonly messages: AutoCompleteMessages = autoCompleteDefaultMessages,
  ) {}

  cancel(): void {
    clearTimeout(this.timer);
    this.controller?.abort();
    this.pending = false;
    this.settle?.(undefined);
    this.settle = undefined;
  }

  run(
    context: AutoCompleteValidationContext,
  ): Promise<AutoCompleteValidationError[] | undefined> {
    this.cancel();
    const id = ++this.id;
    this.pending = true;
    return new Promise((resolve) => {
      this.settle = resolve;
      this.timer = setTimeout(() => {
        const controller = new AbortController();
        this.controller = controller;
        void Promise.all(
          this.validators.map((v) =>
            v(context.values, { ...context, signal: controller.signal }).catch(
              () => null,
            ),
          ),
        ).then((results) => {
          if (id !== this.id || controller.signal.aborted) {
            resolve(undefined);
            return;
          }
          this.pending = false;
          resolve(
            results
              .map((r) => asError(r, this.messages))
              .filter((e): e is AutoCompleteValidationError => e !== null),
          );
        });
      }, this.debounceMs);
    });
  }
}

/** The part of a Standard Schema (https://standardschema.dev) this adapter reads. */
export interface AutoCompleteStandardSchema {
  '~standard': {
    validate: (value: unknown) =>
      | {
          issues?: readonly { message: string; path?: readonly unknown[] }[];
        }
      | Promise<unknown>;
  };
}

/** Turns a Standard Schema into a synchronous validator; async schemas are skipped. */
export function autoCompleteSchemaValidator(
  schema: AutoCompleteStandardSchema,
  mapIssue: (issue: {
    message: string;
    path?: readonly unknown[];
  }) => AutoCompleteValidationError | string = (i) => ({
    key: 'schema',
    message: i.message,
  }),
  multiple = false,
): AutoCompleteValidator {
  return (values) => {
    const result = schema['~standard'].validate(multiple ? values : values[0]);
    if (result instanceof Promise) return null;
    const issue = result.issues?.[0];
    return issue ? mapIssue(issue) : null;
  };
}

// Names published in 2.0.0.
export { getAutoCompleteValidate as autoCompleteValidate };
