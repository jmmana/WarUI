/** The methods of war-form that only forward to the form code: their names are all that ships early. */
import type { FormCalls } from './form-calls.js';
import type { FormController } from './form-controller.js';

interface Host {
  readonly loadedEngine: FormController | undefined;
  handleCall<T>(use: (engine: FormController) => T | Promise<T>): Promise<T>;
}

/** Methods that wait for the form code. Only their names ship in the first load. */
const LATER =
  'setTouched setValue setValues batch getState reset resetField setInitialValues ' +
  'checkValidity setErrors clearErrors submit unregister reloadInitialValues ' +
  'undo redo exportState importState clearDraft setFieldElement clearField setFocus renameField setAdapted bindElement';

/** Methods that listen: they return how to stop. */
const LISTEN = 'subscribe subscribeField watch addReader';

/** Reads that answer at once, and what each answers before the form code is here. */
const NOW: Record<string, unknown> = {
  isFieldDirty: false,
  isFieldTouched: false,
  getDirtyValues: {},
  snapshot: undefined,
  restore: false,
  getErrors: {},
  getDisplayValue: undefined,
  getFieldElements: [],
  getRegisteredPaths: [],
  getFieldRegistry: [],
  getRawValue: undefined,
  getDefaultValue: undefined,
  getFieldState: { dirty: false, touched: false, isLoadingDefault: false },
  getArrayChanges: { added: [], removed: [], moved: [], modified: [] },
};

const run = (engine: FormController, name: string, args: unknown[]): unknown =>
  (engine.calls[name as keyof FormCalls] as (...list: unknown[]) => unknown)(
    ...args,
  );

const defineCall = (
  target: object,
  name: string,
  value: (this: Host, ...args: unknown[]) => unknown,
): void => {
  Object.defineProperty(target, name, {
    value,
    writable: true,
    configurable: true,
  });
};

/** Adds the forwarding methods to a prototype. */
export function defineFormMethods(target: object): void {
  // Listening starts when the code is here; stopping works before that too.
  for (const name of LISTEN.split(' '))
    defineCall(target, name, function (this: Host, ...args) {
      let stop: (() => void) | undefined;
      let isStopped = false;
      void this.handleCall((engine) => {
        if (!isStopped) stop = run(engine, name, args) as () => void;
      });
      return () => {
        isStopped = true;
        stop?.();
      };
    });
  // Writes wait for the form code.
  for (const name of LATER.split(' '))
    defineCall(target, name, function (this: Host, ...args) {
      return this.handleCall((engine) => run(engine, name, args));
    });
  // Reads answer at once, with a fresh copy of the fallback before the code is here.
  for (const [name, fallback] of Object.entries(NOW))
    defineCall(target, name, function (this: Host, ...args) {
      const engine = this.loadedEngine;
      return engine ? run(engine, name, args) : structuredClone(fallback);
    });
}
