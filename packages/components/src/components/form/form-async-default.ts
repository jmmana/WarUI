/** A `defaultValue` that is a promise, or a function that gives one. */
import { devWarn } from '../../base/dev-warn.js';
import type { FormController } from './form-controller.js';
import { createFormCopy, isSameFormData } from './form-data.js';
import { getFormPathValue } from './form-path.js';

/** True for a promise or a function: a default that comes later. */
export const isLater = (value: unknown): boolean =>
  typeof value === 'function' ||
  typeof (value as { then?: unknown } | null | undefined)?.then === 'function';

/** The paths still waiting, each with the run that may answer it. */
const waiting = new WeakMap<FormController, Map<string, object>>();

/** True while the default of the path is on its way. */
export const isLoadingDefault = (form: FormController, path: string): boolean =>
  waiting.get(form)?.has(path) ?? false;

/** The elements this disabled, so the page's own `disabled` stays. */
const held = new WeakSet<Element>();

function setBusy(form: FormController, path: string, isBusy: boolean): void {
  const group = form.groups.find((other) => other.path === path);
  for (const element of group?.elements ?? []) {
    if (isBusy) {
      element.setAttribute('aria-busy', 'true');
      if (!element.hasAttribute('disabled')) {
        element.setAttribute('disabled', '');
        held.add(element);
      }
    } else {
      element.removeAttribute('aria-busy');
      if (held.delete(element)) element.removeAttribute('disabled');
    }
  }
}

/** The answer, or a rejection after `timeout` milliseconds. */
function load(source: unknown, timeout: number | undefined): Promise<unknown> {
  const answer = Promise.resolve().then(() =>
    typeof source === 'function' ? (source as () => unknown)() : source,
  );
  if (!timeout) return answer;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), timeout);
    void answer.then(resolve, reject).finally(() => clearTimeout(timer));
  });
}

/**
 * Makes the answer the start of the path; what was written meanwhile stays.
 * A rejection or a timeout leaves the empty default.
 */
export function applyLaterDefault(
  form: FormController,
  path: string,
  source: unknown,
): void {
  let runs = waiting.get(form);
  if (!runs) waiting.set(form, (runs = new Map<string, object>()));
  const run = {};
  runs.set(path, run);
  const { values } = form;
  const before = createFormCopy(getFormPathValue(values.current, path));
  setBusy(form, path, true);
  form.syncState();
  void load(source, form.host.defaultTimeoutMs)
    .catch((error: unknown) => {
      devWarn('war-form', `default of "${path}" failed: ${String(error)}`);
      return undefined;
    })
    .then((found) => {
      if (runs.get(path) !== run) return;
      runs.delete(path);
      setBusy(form, path, false);
      const now = getFormPathValue(values.current, path);
      const isEdited = !isSameFormData(now, before);
      const next = found ?? before;
      values.setStart(path, next);
      if (!isEdited && values.set(path, next)) form.writes.commit([path]);
      else form.syncState();
    });
}
