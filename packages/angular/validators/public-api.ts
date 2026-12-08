/**
 * Reuses Angular form validators in `<war-grid>` cells (GRID-A15-F11):
 * `validation.validators = WarNgValidationAdapter({ email: [Validators.email] })`.
 */
import type {
  AbstractControl,
  AsyncValidatorFn,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';

type Row = Record<string, unknown>;

/** A cell validator of `<war-grid>`. */
export type WarNgCellValidator = (
  value: unknown,
  context: { readonly row: object; readonly signal: AbortSignal },
) => string | undefined | Promise<string | undefined>;

export interface WarNgColumnValidators {
  readonly ngValidators?: readonly ValidatorFn[];
  readonly ngAsyncValidators?: readonly AsyncValidatorFn[];
}

/** Message per Angular error key; a function receives the error value. */
export type NgErrorMessages = Readonly<
  Record<string, string | ((error: unknown) => string)>
>;

const defaults: NgErrorMessages = {
  required: 'This value is required',
  requiredTrue: 'This value must be checked',
  email: 'Enter a valid email address',
  min: (error) => `The minimum is ${(error as { min: number }).min}`,
  max: (error) => `The maximum is ${(error as { max: number }).max}`,
  minlength: (error) =>
    `Use at least ${(error as { requiredLength: number }).requiredLength} characters`,
  maxlength: (error) =>
    `Use at most ${(error as { requiredLength: number }).requiredLength} characters`,
  pattern: 'The format is not valid',
};

/** What a validator can read: the value and the other fields of the row. */
function controlFor(value: unknown, row: Row): AbstractControl {
  const parent = {
    value: row,
    get: (name: string) => ({ value: row[name] }),
  };
  return {
    value,
    parent,
    root: parent,
    get: (name: string) => parent.get(name),
  } as unknown as AbstractControl;
}

function message(
  errors: ValidationErrors | null | undefined,
  messages: NgErrorMessages,
): string | undefined {
  const [key, error] = Object.entries(errors ?? {})[0] ?? [];
  if (key === undefined) return undefined;
  const text = messages[key] ?? (typeof error === 'string' ? error : key);
  return typeof text === 'function' ? text(error) : text;
}

interface Subscribable {
  subscribe(observer: {
    next(value: ValidationErrors | null): void;
    error(error: unknown): void;
  }): { unsubscribe(): void };
}

/** Resolves a promise or observable; a superseded value unsubscribes. */
function settle(
  source: unknown,
  signal: AbortSignal,
): Promise<ValidationErrors | null> {
  const subscribable = source as Partial<Subscribable>;
  if (typeof subscribable.subscribe !== 'function')
    return Promise.resolve(source as Promise<ValidationErrors | null>);
  return new Promise((resolve, reject) => {
    let done = false;
    const subscription = subscribable.subscribe!({
      next: (errors) => {
        if (done) return;
        done = true;
        resolve(errors);
        queueMicrotask(() => subscription.unsubscribe());
      },
      error: reject,
    });
    signal.addEventListener('abort', () => {
      subscription.unsubscribe();
      resolve(null);
    });
  });
}

/** Turns Angular validators per column id into `<war-grid>` validators. */
export function WarNgValidationAdapter(
  columns: Readonly<Record<string, WarNgColumnValidators>>,
  ngErrorMessages: NgErrorMessages = {},
): Record<string, WarNgCellValidator[]> {
  const messages = { ...defaults, ...ngErrorMessages };
  const out: Record<string, WarNgCellValidator[]> = {};
  for (const [columnId, { ngValidators, ngAsyncValidators }] of Object.entries(
    columns,
  )) {
    const list: WarNgCellValidator[] = (ngValidators ?? []).map(
      (validator) =>
        (value, { row }) =>
          message(validator(controlFor(value, row as Row)), messages),
    );
    for (const validator of ngAsyncValidators ?? [])
      list.push(async (value, { row, signal }) =>
        message(
          await settle(validator(controlFor(value, row as Row)), signal),
          messages,
        ),
      );
    out[columnId] = list;
  }
  return out;
}
