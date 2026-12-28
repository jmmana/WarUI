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

/** Every text under a secret field, as typed and trimmed. */
function getSecrets(
  form: FormController,
  value: unknown,
  path: string,
  isUnder = false,
): string[] {
  const isHidden = isUnder || (!!path && isSecret(form, path));
  if (value && typeof value === 'object')
    return Object.entries(value).flatMap(([key, one]) => {
      const part = Array.isArray(value) ? `[${key}]` : `.${key}`;
      const next = path ? `${path}${part}` : key;
      return getSecrets(form, one, next, isHidden);
    });
  if (!isHidden || (typeof value !== 'string' && typeof value !== 'number'))
    return [];
  return [String(value), String(value).trim()].filter(Boolean);
}

/**
 * `text` with every secret taken out, the longest first. A text with a short
 * one goes whole: the holes left behind would spell it.
 */
function formatRedacted(text: string, secrets: ReadonlySet<string>): string {
  const found = [...secrets].sort((a, b) => b.length - a.length);
  if (found.some((secret) => secret.length < 4 && text.includes(secret)))
    return '[redacted]';
  return found.reduce(
    (left, secret) => left.replaceAll(secret, '[redacted]'),
    text,
  );
}

/** A copy with secrets masked, by path and by value, and files as notes. */
function getSafeValue(
  form: FormController,
  value: unknown,
  secrets: ReadonlySet<string>,
  path = '',
): unknown {
  if (path && isSecret(form, path)) return '[redacted]';
  // A transform may move a secret, or build a longer text around it.
  if (typeof value === 'string') return formatRedacted(value, secrets);
  if (secrets.has(String(value))) return '[redacted]';
  if (typeof File !== 'undefined' && value instanceof File)
    return getFileNote(value);
  if (Array.isArray(value))
    return value.map((one, at) =>
      getSafeValue(form, one, secrets, `${path}[${at}]`),
    );
  if (!value || Object.getPrototypeOf(value) !== Object.prototype) return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, one]) => [
      key,
      getSafeValue(form, one, secrets, path ? `${path}.${key}` : key),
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
  const raw = context.rawValues ?? values;
  const secrets = new Set(getSecrets(form, raw, ''));
  const hide = (given: WarFormValues) =>
    getSafeValue(form, given, secrets) as WarFormValues;
  const entry: WarFormHistoryEntry = {
    submissionId: context.submissionId!,
    intent: context.intent,
    startedAt: Date.now(),
    status: 'pending',
    rawValues: hide(raw),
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
      entry.error = formatRedacted(
        String((error as Error | undefined)?.message ?? error),
        secrets,
      );
  };
}

/** `getSubmissionHistory()`: copies, the oldest first. */
export function getSubmissionHistory(
  form: FormController,
): WarFormHistoryEntry[] {
  return createFormCopy(histories.get(form) ?? []);
}
