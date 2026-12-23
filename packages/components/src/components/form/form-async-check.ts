/** Adds what the async validators answer to a run of checks. */
import type { WarFormResult } from './form-rule-types.js';
import type { AsyncOutcome, FormAsync } from './form-async.js';
import { createMessageResult, createWriter } from './form-messages.js';
import { setFormResult, setValidatorResults } from './form-results.js';
import { getFormPathValue } from './form-path.js';
import type { FormCheck } from './form-validation.js';
import type { WarFormValidatorContext } from './form-types.js';

/** What a late or failed check says, as `onAsyncFailure` wants it. */
function setFailure(
  check: FormCheck,
  remote: FormAsync,
  path: string,
  reason: NonNullable<AsyncOutcome['reason']>,
): void {
  const { onAsyncFailure = 'error' } = remote.getSettings(path);
  if (onAsyncFailure === 'ignore') return;
  const builtIn =
    reason === 'asyncTimeout' ? 'formAsyncTimeout' : 'formCheckFailed';
  setFormResult(
    check,
    path,
    createMessageResult(
      check,
      { key: reason, severity: onAsyncFailure },
      createWriter(path, reason, {}, undefined, builtIn),
    ),
  );
}

async function applyPath(
  check: FormCheck,
  remote: FormAsync,
  path: string,
  createContext: (signal: AbortSignal) => WarFormValidatorContext,
): Promise<void> {
  const value = getFormPathValue(check.values, path);
  const isAll = check.isAll?.(path) === true;
  // Like the other validators: the first answer that blocks ends the list.
  const isBlocker = (one: unknown): boolean => {
    if (typeof one === 'string') return one !== '';
    if (!one) return false;
    const { severity = 'error' } = one as Partial<WarFormResult>;
    return (check.blocking ?? ['error']).includes(severity);
  };
  const isLast = (answer: unknown) =>
    !isAll && (Array.isArray(answer) ? answer : [answer]).some(isBlocker);
  const outcome = await remote.run(path, value, createContext, isLast);
  // Cancelled, or the field moved on: this run says nothing of it.
  if (!outcome || !remote.isCurrent(path, value)) {
    (check.dropped ??= new Set()).add(path);
    return;
  }
  for (const answer of outcome.answers)
    setValidatorResults(check, path, answer);
  if (outcome.reason) setFailure(check, remote, path, outcome.reason);
}

/** Asks about every wanted path whose other checks let it be asked. */
export function applyAsyncChecks(
  check: FormCheck,
  isWanted: (path: string) => boolean,
  createContext: (path: string) => WarFormValidatorContext,
): Promise<void>[] {
  const { remote } = check;
  if (!remote) return [];
  return remote
    .getPaths()
    .filter(isWanted)
    .flatMap((path) => {
      const isBroken = Object.hasOwn(check.errors!, path);
      if (isBroken && remote.getSettings(path).asyncWhen !== 'always') {
        remote.cancel([path]);
        return [];
      }
      const context = createContext(path);
      return [
        applyPath(check, remote, path, (signal) => ({ ...context, signal })),
      ];
    });
}
