/** The popup and panel editors wait for the async validator as the inline one does. */
import { dataViewFeatures } from './features.js';

type Item = Record<string, unknown>;

interface CheckedForm {
  draft: Item;
  errors: { field: string; message: string }[];
  /** The values the async validator passed, in field order. */
  passed?: unknown[];
}

interface CheckHost {
  editing?: { asyncValidator?: unknown };
  requestUpdate(): void;
}

/**
 * True while a save has to wait. Once the check passes the values still in the
 * form, `save` runs again.
 */
export function applyFormCheck(host: CheckHost, form: CheckedForm, fields: string[], save: () => void): boolean {
  if (!host.editing?.asyncValidator && !dataViewFeatures.hasAsyncRule?.(host)) return false;
  const values = fields.map((field) => form.draft[field]);
  const isSame = (other: unknown[]): boolean => other.every((value, at) => Object.is(value, values[at]));
  if (form.passed && isSame(form.passed)) return false;
  void dataViewFeatures.validateAll?.(host as never, { ...form.draft }, fields)?.then((errors) => {
    if (!errors || !isSame(fields.map((field) => form.draft[field]))) return;
    form.errors = errors;
    if (errors.length) return host.requestUpdate();
    form.passed = values;
    save();
  });
  return true;
}
