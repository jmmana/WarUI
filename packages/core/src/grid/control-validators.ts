/**
 * Form validators written for a control (Angular `ValidatorFn` and
 * `AsyncValidatorFn`) used as cell validators (GRID-A15-F11).
 */

/** What a control validator can read: the value and the other row fields. */
export interface ControlLike {
  readonly value: unknown;
  readonly parent: {
    readonly value: Record<string, unknown>;
    get(name: string): { readonly value: unknown };
  };
  readonly root: ControlLike['parent'];
  get(name: string): { readonly value: unknown };
}
type ControlErrors = Readonly<Record<string, unknown>>;
type ControlValidator = (control: ControlLike) => ControlErrors | null;

type Row = Record<string, unknown>;

/** A cell validator of `<war-grid>`. */
export type ControlCellValidator = (
  value: unknown,
  context: { readonly row: object; readonly signal: AbortSignal },
) => string | undefined | Promise<string | undefined>;

export interface ControlColumnValidators {
  readonly ngValidators?: readonly ((control: never) => unknown)[];
  readonly ngAsyncValidators?: readonly ((control: never) => unknown)[];
}

/** Message per Angular error key; a function receives the error value. */
export type ControlErrorMessages = Readonly<
  Record<string, string | ((error: unknown) => string)>
>;

const defaults: ControlErrorMessages = {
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
function controlFor(value: unknown, row: Row): ControlLike {
  const parent = {
    value: row,
    get: (name: string) => ({ value: row[name] }),
  };
  return {
    value,
    parent,
    root: parent,
    get: (name: string) => parent.get(name),
  };
}

function message(
  errors: ControlErrors | null | undefined,
  messages: ControlErrorMessages,
): string | undefined {
  const [key, error] = Object.entries(errors ?? {})[0] ?? [];
  if (key === undefined) return undefined;
  const text = messages[key] ?? (typeof error === 'string' ? error : key);
  return typeof text === 'function' ? text(error) : text;
}

interface Subscribable {
  subscribe(observer: {
    next(value: ControlErrors | null): void;
    error(error: unknown): void;
  }): { unsubscribe(): void };
}

/** Resolves a promise or observable; a superseded value unsubscribes. */
function settle(
  source: unknown,
  signal: AbortSignal,
): Promise<ControlErrors | null> {
  const subscribable = source as Partial<Subscribable>;
  if (typeof subscribable.subscribe !== 'function')
    return Promise.resolve(source as Promise<ControlErrors | null>);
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
export function validatorsFromControls(
  columns: Readonly<Record<string, ControlColumnValidators>>,
  errorMessages: ControlErrorMessages = {},
): Record<string, ControlCellValidator[]> {
  const messages = { ...defaults, ...errorMessages };
  const out: Record<string, ControlCellValidator[]> = {};
  for (const [columnId, { ngValidators, ngAsyncValidators }] of Object.entries(
    columns,
  )) {
    const list: ControlCellValidator[] = (ngValidators ?? []).map(
      (validator) =>
        (value, { row }) =>
          message(
            (validator as ControlValidator)(controlFor(value, row as Row)),
            messages,
          ),
    );
    for (const validator of ngAsyncValidators ?? [])
      list.push(async (value, { row, signal }) =>
        message(
          await settle(
            (validator as ControlValidator)(controlFor(value, row as Row)),
            signal,
          ),
          messages,
        ),
      );
    out[columnId] = list;
  }
  return out;
}
