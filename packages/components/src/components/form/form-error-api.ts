/** Messages set and read by code, and the event that says they changed. */
import { devWarn } from '../../base/dev-warn.js';
import type { FormController } from './form-controller.js';
import { emitSpeech, type Politeness } from './form-error-speech.js';
import { parseExternalErrors } from './form-external.js';
import { parseCanonicalPath } from './form-path.js';
import { getResultKey } from './form-results.js';
import { isSameBranch } from './form-writes.js';
import type { WarFormErrors } from './form-types.js';

async function setFieldError(
  form: FormController,
  name: string,
  error: unknown,
): Promise<void> {
  const { store } = form.checks;
  const found = parseExternalErrors(
    form,
    { [name]: typeof error === 'string' ? { message: error } : error },
    { isMapped: true },
  );
  for (const [path, list] of Object.entries(found))
    store.external[path] = list.map((one) => {
      const made = one.key === 'external' ? { ...one, key: 'manual' } : one;
      // So `getFieldState()` gives the key back.
      form.checks.results.set(getResultKey(path, made.message), made);
      return made;
    });
  if (!Object.keys(found).length)
    devWarn('war-form', `setFieldError("${name}") was given no message.`);
  await form.checks.painter.render();
  form.syncState();
}

async function handleFieldErrorClear(
  form: FormController,
  name: string,
): Promise<void> {
  const path = parseCanonicalPath(name) ?? name;
  const { store } = form.checks;
  delete store.external[path];
  delete store.found[path];
  await form.checks.painter.render();
  form.syncState();
}

/** A copy nobody can write into. */
export function getErrorSnapshot(errors: WarFormErrors): WarFormErrors {
  return Object.freeze(
    Object.fromEntries(
      Object.entries(errors).map(([path, list]) => [
        path,
        Object.freeze([...list]) as string[],
      ]),
    ),
  );
}

const seen = new WeakMap<FormController, string>();
const queued = new WeakSet<FormController>();

/** `war-form-errors-change`, once however many messages changed together. */
export function emitErrorsChange(form: FormController): void {
  if (queued.has(form)) return;
  queued.add(form);
  queueMicrotask(() => {
    queued.delete(form);
    const errors = getErrorSnapshot(form.checks.errors);
    const now = JSON.stringify(errors);
    if (now === (seen.get(form) ?? '{}')) return;
    seen.set(form, now);
    form.emit('form-errors-change', { errors });
  });
}

/** The calls of code about messages. */
export function createErrorCalls(form: FormController) {
  return {
    announce: (message: string, politeness: Politeness = 'polite') =>
      emitSpeech(form, message, politeness, true),
    setFieldError: (path: string, error: unknown) =>
      setFieldError(form, path, error),
    clearFieldError: (path: string) => handleFieldErrorClear(form, path),
    hasErrors: (name?: string) => {
      const paths = Object.keys(form.checks.errors);
      if (name === undefined) return paths.length > 0;
      const path = parseCanonicalPath(name) ?? name;
      return paths.some((other) => isSameBranch(other, path));
    },
  };
}
