/** Keeps what each message stands for, and reads what a validator returned. */
import {
  createMessageResult,
  createWriter,
  updateMessage,
  type MessageContext,
} from './form-messages.js';
import type { WarFormResult, WarFormResultInput } from './form-rule-types.js';
import { setFormError } from './form-server-errors.js';
import type { WarFormErrors } from './form-types.js';
import type { FormCheck } from './form-validation.js';

/** The key a result is kept under: its path and message. */
export const getResultKey = (path: string, message: string): string =>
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
  // A validator that names no key has one general text.
  const builtIn = key === 'custom' ? 'formInvalid' : undefined;
  return createMessageResult(
    check,
    { key, severity, ...(params && { params }) },
    createWriter(path, key, params ?? {}, message, builtIn),
  );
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

/** The messages of every path, written again in another language. */
export function updateMessages(
  errors: WarFormErrors,
  results: Map<string, WarFormResult>,
  context: MessageContext,
): WarFormErrors {
  return Object.fromEntries(
    Object.entries(errors).map(([path, list]) => [
      path,
      getFieldResults(results, path, list).map((result) => {
        const next = updateMessage(result, context);
        results.set(getResultKey(path, next.message), next);
        return next.message;
      }),
    ]),
  );
}
