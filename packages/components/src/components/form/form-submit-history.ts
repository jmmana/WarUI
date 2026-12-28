/** The last sends, for the one who builds the form (FORM-A12-F27). */
import { createFormCopy } from './form-data.js';
import type { FormController } from './form-controller.js';
import type { FormSubmission } from './form-submit.js';
import type {
  WarFormHistoryEntry,
  WarFormSubmitContext,
} from './form-submit-types.js';
import type { SubmitOutcome } from './form-submit-record.js';
import type { WarFormValues } from './form-types.js';

const LIMIT = 20;
const histories = new WeakMap<FormController, WarFormHistoryEntry[]>();

/** A file is told by what it is, never by what is in it. */
const getFileNote = ({ name, size, type }: File) => ({ name, size, type });

/** True for a field that no history shows. */
function isSecret(form: FormController, path: string): boolean {
  if (form.values.getRule(path)?.redact) return true;
  return form.groups.some(
    (group) =>
      group.path === path &&
      group.elements.some(
        (one) => (one as HTMLInputElement).type === 'password',
      ),
  );
}

/** A copy with secrets masked and files as their notes. */
function getSafeValue(
  form: FormController,
  value: unknown,
  path: string,
): unknown {
  if (path && isSecret(form, path)) return '[redacted]';
  if (typeof File !== 'undefined' && value instanceof File)
    return getFileNote(value);
  if (Array.isArray(value))
    return value.map((one, at) => getSafeValue(form, one, `${path}[${at}]`));
  if (!value || Object.getPrototypeOf(value) !== Object.prototype) return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, one]) => [
      key,
      getSafeValue(form, one, path ? `${path}.${key}` : key),
    ]),
  );
}

/** With `devtools`, records a send; answers what records how it ended. */
export function handleRecorded(
  form: FormController,
  values: WarFormValues,
  context: WarFormSubmitContext,
): (outcome: SubmitOutcome, submission?: FormSubmission) => void {
  const option = form.host.devtools;
  if (!option) return () => {};
  const limit = (option === true ? undefined : option.limit) ?? LIMIT;
  const list = histories.get(form) ?? [];
  histories.set(form, list);
  const hide = (given: WarFormValues) =>
    getSafeValue(form, given, '') as WarFormValues;
  const entry: WarFormHistoryEntry = {
    submissionId: context.submissionId!,
    intent: context.intent,
    startedAt: Date.now(),
    status: 'pending',
    rawValues: hide(context.rawValues ?? values),
    values: hide(values),
    states: [{ status: 'pending', at: Date.now() }],
    attempts: 1,
  };
  list.push(entry);
  list.splice(0, Math.max(0, list.length - limit));
  return ({ status, error }, submission) => {
    if (entry.status !== 'pending') return;
    const last = submission?.last;
    // Only this send's own: a newer one may be the last by now.
    const sent =
      submission?.latestId === entry.submissionId ? last?.values : undefined;
    entry.attempts = submission?.record.retryAttempt ?? entry.attempts;
    entry.status = status;
    entry.endedAt = Date.now();
    entry.states.push({ status, at: entry.endedAt });
    if (sent) entry.values = hide(sent);
    if (status === 'error')
      entry.error = String((error as Error | undefined)?.message ?? error);
  };
}

/** `getSubmissionHistory()`: copies, the oldest first. */
export function getSubmissionHistory(
  form: FormController,
): WarFormHistoryEntry[] {
  return createFormCopy(histories.get(form) ?? []);
}
