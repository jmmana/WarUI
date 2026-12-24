/** `resetValidation()`: forgets what was checked; values stay. */
import type { FormController } from './form-controller.js';
import { createRun } from './form-runs.js';
import { isSameBranch } from './form-writes.js';

/** Forgets all about one path. */
function setForgotten(form: FormController, path: string): void {
  const { checks, values } = form;
  checks.store.remove(path);
  delete checks.notes.found[path];
  for (const set of [checks.checked, checks.wrong]) set.delete(path);
  for (const other of [...values.touched])
    if (isSameBranch(other, path)) values.touched.delete(other);
  checks.left.delete(path);
  checks.debounce.seen.delete(path);
}

/** Of some paths, or of all: messages, touched state and runs. */
export function handleValidationReset(
  form: FormController,
  paths?: ReadonlySet<string>,
): void {
  const { checks } = form;
  if (paths) {
    checks.runs.delete(createRun(checks.runs, paths));
    checks.remote.cancel(paths);
    checks.debounce.cancel(paths);
    for (const path of paths) setForgotten(form, path);
    checks.paint();
  } else {
    checks.isRevealed = false;
    form.values.touched.clear();
    checks.clear();
  }
  form.syncState();
}
