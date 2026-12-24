/** Messages set and read by code, and the event that says they changed. */
import { handleFormErrorSpeech } from './form-announce.js';
import { devWarn } from '../../base/dev-warn.js';
import type { FormController } from './form-controller.js';
import { emitSpeech, type Politeness } from './form-error-speech.js';
import { parseExternalErrors } from './form-external.js';
import { parseCanonicalPath } from './form-path.js';
import { getResultKey } from './form-results.js';
import { getErrorsBySection } from './form-section-badges.js';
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
    { isMapped: true, isOwn: true },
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

const seen = new WeakMap<FormController, WarFormErrors>();
const queued = new WeakSet<FormController>();

/** `war-form-errors-change`, once however many messages changed together. */
export function emitErrorsChange(form: FormController): void {
  if (queued.has(form)) return;
  queued.add(form);
  queueMicrotask(() => {
    queued.delete(form);
    const errors = getErrorSnapshot(form.checks.errors);
    const before = seen.get(form) ?? {};
    if (JSON.stringify(errors) === JSON.stringify(before)) return;
    seen.set(form, errors);
    handleFormErrorSpeech(form, before, errors);
    const errorsBySection = getErrorsBySection(form, errors);
    form.emit('form-errors-change', {
      errors,
      ...(errorsBySection && { errorsBySection }),
    });
  });
}

export type ErrorSource = 'server' | 'manual' | 'client';

const getSource = (key: string | undefined): ErrorSource =>
  key === 'external' ? 'server' : key === 'manual' ? 'manual' : 'client';

/** Keeps what `isKept` accepts, path by path. */
function applyFilter<T>(
  map: Record<string, T[]>,
  isKept: (path: string, one: T) => boolean,
): void {
  for (const [path, list] of Object.entries(map)) {
    const kept = list.filter((one) => isKept(path, one));
    if (kept.length) map[path] = kept;
    else delete map[path];
  }
}

/** Takes off the messages of one source; the others stay. */
export async function handleSourceClear(
  form: FormController,
  source: ErrorSource,
): Promise<void> {
  const { store, results } = form.checks;
  applyFilter(store.external, (_, one) => getSource(one.key) !== source);
  applyFilter(store.found, (path, message) => {
    const key = results.get(getResultKey(path, message))?.key;
    return getSource(key) !== source;
  });
  await form.checks.painter.render();
  form.syncState();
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

export { closeTitlePrefix } from './form-title.js';
