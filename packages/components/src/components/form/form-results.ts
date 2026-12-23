/** Keeps what each message stands for, and reads what a validator returned. */
import type { WarFormResult, WarFormResultInput } from './form-rule-types.js';
import { setFormError } from './form-server-errors.js';
import type { FormCheck } from './form-validation.js';

const getResultKey = (path: string, message: string): string =>
  `${path}\n${message}`;

/** True when a result of this severity stops a submit. */
export const isBlocking = (
  check: FormCheck,
  { severity }: WarFormResult,
): boolean => (check.blocking ?? ['error']).includes(severity);

/** Adds a result to the check that is running: an error, or a note beside it. */
export function setFormResult(
  check: FormCheck,
  path: string,
  result: WarFormResult,
): void {
  if (!isBlocking(check, result)) {
    ((check.notes ??= {})[path] ??= []).push(result);
    return;
  }
  check.results?.set(getResultKey(path, result.message), result);
  setFormError(check.errors!, path, result.message);
}

/** The results behind the messages of a path, in order. */
export function getFieldResults(
  results: ReadonlyMap<string, WarFormResult>,
  path: string,
  messages: readonly string[],
): WarFormResult[] {
  return messages.map(
    (message) =>
      results.get(getResultKey(path, message)) ?? {
        key: 'custom',
        message,
        severity: 'error',
      },
  );
}

/** One result out of a text or a partial result; undefined says valid. */
function createInputResult(
  check: FormCheck,
  path: string,
  input: unknown,
): WarFormResult | undefined {
  if (typeof input === 'string')
    return input
      ? { key: 'custom', message: input, severity: 'error' }
      : undefined;
  if (!input || typeof input !== 'object') return undefined;
  const {
    key = 'custom',
    message,
    params,
    severity = 'error',
  } = input as Exclude<WarFormResultInput, string>;
  const override = Object.hasOwn(check.messages, path)
    ? check.messages[path]
    : undefined;
  const text =
    message ??
    (typeof override === 'string' ? override : override?.[key]) ??
    check.text('formInvalid');
  return { key, message: text, severity, ...(params && { params }) };
}

/** Writes what a validator returned; true when something of it blocks. */
export function setValidatorResults(
  check: FormCheck,
  path: string,
  returned: unknown,
): boolean {
  let isBlocked = false;
  for (const input of Array.isArray(returned) ? returned : [returned]) {
    const result = createInputResult(check, path, input);
    if (!result) continue;
    setFormResult(check, path, result);
    isBlocked ||= isBlocking(check, result);
  }
  return isBlocked;
}
