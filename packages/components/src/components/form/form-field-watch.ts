/** `subscribeField()`: tells about one field, and only about the parts asked for. */
import { getActiveRules } from './form-conditions.js';
import { isShown } from './form-modes.js';
import type { FormController } from './form-controller.js';
import { isLoadingDefault } from './form-async-default.js';
import { createFormCopy, isSameFormData } from './form-data.js';
import type {
  WarFormFieldSlice,
  WarFormFieldSubscription,
  WarFormSubscribeFieldOptions,
} from './form-option-types.js';
import { getFieldResults } from './form-results.js';
import { getFormPathValue, parseCanonicalPath } from './form-path.js';
import { isSameBranch } from './form-writes.js';

const SLICES: readonly WarFormFieldSlice[] = [
  'value',
  'dirty',
  'touched',
  'error',
  'isLoadingDefault',
];

export type FieldListener = (
  next: WarFormFieldSubscription,
  previous: WarFormFieldSubscription,
) => void;

const isSameSlice = (first: unknown, second: unknown): boolean =>
  Object.is(first, second) ||
  (typeof first === 'object' &&
    typeof second === 'object' &&
    isSameFormData(first, second));

/** True when typing in the field is told at once. */
function isControlled(form: FormController, path: string): boolean {
  const mode = form.values.getRule(path)?.mode ?? form.host.defaultFieldMode;
  return mode === 'controlled';
}

/** The parts of one field now; an unknown path has no value and no flags. */
export function getFieldSubscription(
  form: FormController,
  path: string,
): WarFormFieldSubscription {
  const { values, checks } = form;
  return {
    value: createFormCopy(getFormPathValue(values.current, path)),
    // A field still waiting for its default has nothing to compare with.
    dirty: !isLoadingDefault(form, path) && values.isFieldDirty(path),
    isLoadingDefault: isLoadingDefault(form, path),
    touched: [...values.touched].some((other) => isSameBranch(other, path)),
    error: checks.errors[path]?.[0],
    errors: getFieldResults(checks.results, path, checks.errors[path] ?? []),
    firstError: getFieldResults(
      checks.results,
      path,
      checks.errors[path] ?? [],
    )[0],
    invalid: Object.hasOwn(checks.errors, path),
    valid: !Object.hasOwn(checks.errors, path),
    validated: checks.checked.has(path),
    pending: checks.remote.isPending(path),
    validationRunId: checks.remote.getRunId(path),
    activeRules: Object.keys(getActiveRules(form, path) ?? {}),
    showErrors: isShown(form) && Object.hasOwn(checks.errors, path),
    warnings: checks.notes.get(path, 'warning'),
    infos: checks.notes.get(path, 'info'),
  };
}

export class FieldWatchers {
  readonly #watchers = new Set<() => void>();
  /** Paths typed in that have not been committed by a change or a blur. */
  readonly typing = new Set<string>();

  constructor(readonly form: FormController) {}

  subscribeField(
    name: string,
    listener: FieldListener,
    { slices = SLICES }: WarFormSubscribeFieldOptions = {},
  ): () => void {
    const path = parseCanonicalPath(name) ?? name;
    let last = getFieldSubscription(this.form, path);
    const check = (): void => {
      const next = getFieldSubscription(this.form, path);
      if (this.typing.has(path) && !isControlled(this.form, path))
        next.value = last.value;
      if (slices.every((slice) => isSameSlice(last[slice], next[slice])))
        return;
      const previous = last;
      last = next;
      listener(next, previous);
    };
    return this.add(check);
  }

  /** Runs `check` after each committed change; returns how to stop. */
  add(check: () => void): () => void {
    this.#watchers.add(check);
    return () => void this.#watchers.delete(check);
  }

  /** Tells the watchers what changed; not inside a batch. */
  commit(): void {
    if (this.form.subscriptions.depth) return;
    // A copy: a watcher added now starts with the next change.
    for (const check of [...this.#watchers])
      try {
        check();
      } catch (error) {
        console.error(error);
      }
  }

  clear(): void {
    this.#watchers.clear();
  }
}
