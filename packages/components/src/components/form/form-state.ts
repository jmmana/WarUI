/** The read-only state of a form: frozen in development, sharing what did not change. */
import { isDevMode } from '../../base/dev-warn.js';
import type { FormController } from './form-controller.js';
import { createFormCopy } from './form-data.js';
import { getFormDiff } from './form-diff.js';
import { setFormPathValue } from './form-path.js';
import type { WarFormModelState, WarFormState } from './form-types.js';

const isOpenable = (value: unknown): value is Record<string, unknown> =>
  Array.isArray(value) ||
  Object.prototype.toString.call(value) === '[object Object]';

/**
 * `next` built from the parts of `previous` that are the same, so an unchanged
 * branch keeps its reference.
 */
export function createSharedData<T>(
  previous: unknown,
  next: T,
  kept?: readonly string[],
): T {
  if (Object.is(previous, next)) return next;
  if (next instanceof Date && previous instanceof Date)
    return previous.getTime() === next.getTime() ? (previous as T) : next;
  if (!isOpenable(next)) return next;
  const old =
    isOpenable(previous) && Array.isArray(previous) === Array.isArray(next);
  const source = old ? previous : undefined;
  const result = (Array.isArray(next) ? [] : {}) as Record<string, unknown>;
  const keys = Object.keys(next);
  let isSame =
    source !== undefined && Object.keys(source).length === keys.length;
  for (const key of keys) {
    result[key] = kept?.includes(key)
      ? next[key]
      : createSharedData(source?.[key], next[key]);
    isSame &&=
      Object.hasOwn(source!, key) && Object.is(source![key], result[key]);
  }
  if (Array.isArray(next)) result['length'] = next.length;
  if (isSame) return source as T;
  return (isDevMode() ? Object.freeze(result) : result) as T;
}

/** The touched paths in the shape of the values. */
function getTouchedTree(paths: Iterable<string>): Record<string, unknown> {
  const tree: Record<string, unknown> = {};
  for (const path of paths) setFormPathValue(tree, path, true);
  return tree;
}

/** What the handler answered or threw is the page's own object: never copied. */
const HELD_AS_GIVEN = ['submitResult', 'submitError'];

/** The state as it is now, sharing what it can with `previous`. */
export function createFormState(
  form: FormController,
  previous: WarFormModelState | undefined,
): WarFormModelState {
  const { values, checks, submission } = form;
  const errors = checks.errors;
  const isDirty = values.isDirty;
  const isTouched = values.touched.size > 0;
  const dirty = getFormDiff(values.current, values.initial, '', {
    lists: values.matchedLists,
    isSame: values.isSame.bind(values),
    leaf: () => true,
    isWholeList: false,
  });
  return createSharedData<WarFormModelState>(
    previous,
    {
      values: createFormCopy(values.current),
      initialValues: createFormCopy(values.initial),
      errors,
      dirtyFields: (dirty ?? {}) as Record<string, unknown>,
      touchedFields: getTouchedTree(values.touched),
      isDirty,
      isPristine: !isDirty,
      isTouched,
      isUntouched: !isTouched,
      isValid: Object.keys(errors).length === 0,
      isValidating: checks.pending > 0,
      isSubmitting: submission.isSubmitting,
      isLoadingInitial: form.extras.initial.isLoading,
      hasInitialError: form.extras.initial.isFailed,
      submitCount: submission.submitCount,
      acceptedSubmitCount: submission.acceptedSubmitCount,
      ...submission.record.getFields(),
      errorCount: Object.keys(errors).length,
    },
    HELD_AS_GIVEN,
  );
}

/** What `getState()` answers: a copy of everything. */
export function createStateCopy(form: FormController): WarFormState {
  const { values, checks, submission } = form;
  const errors = checks.errors;
  return {
    values: form.getValues(),
    initialValues: createFormCopy(values.initial),
    errors,
    isDirty: values.isDirty,
    isTouched: values.touched.size > 0,
    isValid: Object.keys(errors).length === 0,
    isValidating: checks.pending > 0,
    isSubmitting: submission.isSubmitting,
    dirtyFields: values.dirtyFields,
    touchedFields: [...values.touched],
    submitCount: submission.submitCount,
  };
}

/** The attributes of the element that say how the form is. */
export function getHostFlags({ values, checks, submission }: FormController) {
  return {
    dirty: values.isDirty,
    invalid: Object.keys(checks.errors).length > 0,
    validating: checks.pending > 0,
    submitting: submission.isSubmitting,
  };
}

/** What `canUndo`, `canRedo`, `valid` and `hasWarnings` of the element say. */
export function getFormFlags({ extras, checks, submission }: FormController) {
  return {
    submitting: submission.isSubmitting || submission.isChecking,
    canUndo: extras.history.canUndo,
    canRedo: extras.history.canRedo,
    valid: !Object.keys(checks.errors).length,
    hasWarnings: checks.notes.hasWarnings,
    pending: checks.remote.size > 0,
  };
}
