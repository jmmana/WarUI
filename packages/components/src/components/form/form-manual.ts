/** `validate()` and friends: checks asked for by code, and taking them back. */
import { GROUP, getMembers } from './form-field-groups.js';
import type { FormController } from './form-controller.js';
import type { WarFormCheckOptions } from './form-option-types.js';
import { parseCanonicalPath } from './form-path.js';
import { createReport } from './form-report.js';
import { handleValidationReset } from './form-reset.js';
import { createFormCheck, hasRules, loadSchema } from './form-rule-run.js';
import type { WarFormReport } from './form-rule-types.js';
import { computeFormErrors } from './form-validation.js';

/** A short pause between looks at a run still going. */
const getPause = () => new Promise((resolve) => setTimeout(resolve, 10));

/** Checks without showing anything: what is on the page stays as it is. */
async function computeHidden(
  form: FormController,
  paths: ReadonlySet<string> | undefined,
  skipAsync: boolean,
): Promise<WarFormReport> {
  const { checks, host } = form;
  const view = checks.painter.view;
  await Promise.all(view?.closeFieldErrors(form, paths) ?? []);
  const schema = host.schema ? await loadSchema(host) : undefined;
  const run = {
    abort: new AbortController(),
    paths: paths && new Set(paths),
    cause: { reason: 'manual' as const },
    skipAsync,
  };
  const check = createFormCheck(form, run, schema, new Map());
  const errors = await computeFormErrors(check);
  checks.paint();
  return createReport(errors, check.notes!, paths);
}

/** Checks some paths, or all, and answers what was found. */
async function computeReport(
  form: FormController,
  paths: ReadonlySet<string> | undefined,
  { showErrors = true, skipAsync = false, focus }: WarFormCheckOptions,
): Promise<WarFormReport> {
  const { checks } = form;
  form.readAll();
  if (!showErrors) return computeHidden(form, paths, skipAsync);
  checks.isRevealed = true;
  await checks.run(paths, { reason: 'manual' }, false, skipAsync);
  // A newer run may have taken these paths over: its answer is the one.
  while (!skipAsync && checks.pending > 0) await getPause();
  const report = createReport(checks.errors, checks.notes.found, paths);
  if (focus && !report.valid) {
    const view = await checks.getView();
    await view?.handleInvalidSubmit(form, report.errors);
  }
  return report;
}

/** A group with its members and its child groups. */
function getGroupPaths(form: FormController, name: string): string[] {
  const options = form.host.groups?.[name];
  if (!options) throw new Error(`war-form: "${name}" is no group.`);
  return [
    GROUP + name,
    ...getMembers(form, name),
    ...(options.groups ?? []).flatMap((child) => getGroupPaths(form, child)),
  ];
}

/** The path of a field the form has; throws for one it has not. */
function getKnownPath(form: FormController, name: string): string {
  const path = parseCanonicalPath(name);
  const isKnown =
    path &&
    (form.groups.some((group) => group.path === path) || hasRules(form, path));
  if (!isKnown) throw new Error(`war-form: "${name}" is no field.`);
  return path;
}

/** What is found now, without checking. */
const getSummary = (form: FormController) =>
  createReport(form.checks.errors, form.checks.notes.found);

/** The methods of checks asked for by code. */
export function createCheckCalls(form: FormController) {
  return {
    validate: (options: WarFormCheckOptions = {}) =>
      computeReport(form, undefined, options),
    validateField: async (name: string, options: WarFormCheckOptions = {}) =>
      computeReport(form, new Set([getKnownPath(form, name)]), options),
    validateGroup: async (name: string, options: WarFormCheckOptions = {}) =>
      computeReport(form, new Set(getGroupPaths(form, name)), options),
    resetValidation: (names?: string | readonly string[]) => {
      const paths =
        names === undefined
          ? undefined
          : new Set(
              [names]
                .flat()
                .map((name) => parseCanonicalPath(name as string) ?? name),
            );
      handleValidationReset(form, paths as Set<string> | undefined);
      return getSummary(form);
    },
    markAllTouched: () => {
      form.readAll();
      for (const group of form.groups) form.values.touched.add(group.path);
      form.syncState();
      return getSummary(form);
    },
  };
}
