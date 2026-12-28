/** The methods of war-form that only forward to the form code: their names are all that ships early. */
import type { FormCalls } from './form-calls.js';
import type { FormController } from './form-controller.js';
import type { WarFormModelState } from './form-types.js';

interface Host {
  readonly formState: WarFormModelState;
  readonly loadedEngine: FormController | undefined;
  handleCall<T>(use: (engine: FormController) => T | Promise<T>): Promise<T>;
}

/** Methods that wait for the form code. Only their names ship in the first load. */
const LATER =
  'setTouched setValue setValues batch getState reset resetField setInitialValues ' +
  'checkValidity setErrors clearErrors setFieldError clearFieldError submit submitForResult unregister reloadInitialValues ' +
  'undo redo exportState importState clearDraft clearField bindElement setFocus renameField ' +
  'validate validateField validateGroup resetValidation markAllTouched ' +
  'announce setExternalErrors clearExternalErrors';

/** Methods that listen: they return how to stop. */
const LISTEN = 'subscribe subscribeField watch';

/** Reads that answer at once, grouped by what each answers before the form code is here. */
const NOW: readonly (readonly [unknown, string])[] = [
  [false, 'isFieldDirty isFieldTouched restore hasErrors'],
  [undefined, 'snapshot getDisplayValue getRawValue getDefaultValue'],
  [{}, 'getDirtyValues getErrors'],
  [[], 'getFieldElements getRegisteredPaths getFieldRegistry'],
  [
    {
      dirty: false,
      touched: false,
      invalid: false,
      isLoadingDefault: false,
      errors: [],
    },
    'getFieldState',
  ],
  [{ added: [], removed: [], moved: [], modified: [] }, 'getArrayChanges'],
];

const getCallResult = (
  engine: FormController,
  name: string,
  args: unknown[],
): unknown =>
  (engine.calls[name as keyof FormCalls] as (...list: unknown[]) => unknown)(
    ...args,
  );

/** Answers of the form code; before it, only `valid` is true. */
const FLAGS = [
  'canUndo',
  'canRedo',
  'valid',
  'hasWarnings',
  'pending',
  'submitting',
] as const;

/** Reads that are keys of `formState`. */
const LIVE =
  'isDirty isPristine isTouched isUntouched dirtyFields touchedFields submitCount';

/** Adds the forwarding methods to a prototype. */
export function applyFormMethods(prototype: object): void {
  const target = prototype as Record<string, unknown>;
  // Listening starts when the code is here; stopping works before that too.
  for (const name of LISTEN.split(' '))
    target[name] = function (this: Host, ...args: unknown[]) {
      let stop: (() => void) | undefined;
      let isStopped = false;
      void this.handleCall((engine) => {
        if (!isStopped) stop = getCallResult(engine, name, args) as () => void;
      });
      return () => {
        isStopped = true;
        stop?.();
      };
    };
  for (const name of LIVE.split(' '))
    Object.defineProperty(target, name, {
      get(this: Host) {
        return this.formState[name as keyof WarFormModelState];
      },
    });
  for (const name of FLAGS)
    Object.defineProperty(target, name, {
      get(this: Host) {
        return this.loadedEngine?.flags[name] ?? name === 'valid';
      },
    });
  // Writes wait for the form code.
  for (const name of LATER.split(' '))
    target[name] = function (this: Host, ...args: unknown[]) {
      return this.handleCall((engine) => getCallResult(engine, name, args));
    };
  // Reads answer at once, with a fresh copy of the fallback before the code is here.
  for (const [fallback, names] of NOW)
    for (const name of names.split(' '))
      target[name] = function (this: Host, ...args: unknown[]) {
        const engine = this.loadedEngine;
        return engine
          ? getCallResult(engine, name, args)
          : structuredClone(fallback);
      };
}
