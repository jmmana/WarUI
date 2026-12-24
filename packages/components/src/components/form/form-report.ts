/** What checks found at one moment, as one summary. */
import type { WarFormErrors } from './form-types.js';
import type {
  WarFormReport,
  WarFormResult,
  WarFormSeverity,
} from './form-rule-types.js';

/** `only` keeps the messages of some paths; all of them when absent. */
export function createReport(
  found: WarFormErrors,
  notes: Readonly<Record<string, readonly WarFormResult[]>>,
  only?: ReadonlySet<string>,
): WarFormReport {
  const pick = (all: WarFormErrors) =>
    Object.fromEntries(
      Object.entries(all).filter(
        ([path, list]) => list.length && (!only || only.has(path)),
      ),
    );
  const getNotes = (severity: WarFormSeverity) =>
    pick(
      Object.fromEntries(
        Object.entries(notes).map(([path, list]) => [
          path,
          list
            .filter((note) => note.severity === severity)
            .map((note) => note.message),
        ]),
      ),
    );
  const errors = pick(found);
  return {
    valid: Object.keys(errors).length === 0,
    errors,
    warnings: getNotes('warning'),
    infos: getNotes('info'),
  };
}
