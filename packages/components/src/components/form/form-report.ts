/** What the checks of a form say at one moment, as one summary. */
import type { FormController } from './form-controller.js';
import type { WarFormErrors } from './form-types.js';
import type { WarFormReport, WarFormSeverity } from './form-rule-types.js';

/** `only` keeps the messages of some paths; all of them when absent. */
export function createReport(
  form: FormController,
  only?: ReadonlySet<string>,
): WarFormReport {
  const { checks } = form;
  const pick = (found: WarFormErrors) =>
    Object.fromEntries(
      Object.entries(found).filter(
        ([path, list]) => list.length && (!only || only.has(path)),
      ),
    );
  const getNotes = (severity: WarFormSeverity) =>
    pick(
      Object.fromEntries(
        Object.keys(checks.notes.found).map((path) => [
          path,
          checks.notes.get(path, severity).map((note) => note.message),
        ]),
      ),
    );
  const errors = pick(checks.errors);
  return {
    valid: Object.keys(errors).length === 0,
    errors,
    warnings: getNotes('warning'),
    infos: getNotes('info'),
  };
}
