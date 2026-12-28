/** `submitForResult()`: a submit that answers how it ended (FORM-A12-F24). */
import type { FormSubmission } from './form-submit.js';
import type { SubmitOutcome } from './form-submit-record.js';
import type { WarFormSubmitResult } from './form-submit-types.js';

interface Watcher {
  id?: number;
  outcome?: SubmitOutcome;
}

const watchers = new WeakMap<FormSubmission, Set<Watcher>>();

/** A send starts: who waits and has none yet rides this one. */
export function handleWatched(
  submission: FormSubmission,
  id: number,
): (outcome: SubmitOutcome) => void {
  const set = watchers.get(submission);
  for (const watcher of set ?? []) watcher.id ??= id;
  return (outcome) => {
    for (const watcher of set ?? [])
      if (watcher.id === id) watcher.outcome = outcome;
  };
}

/**
 * Never rejects. `success`, `error` and `aborted` are how the send ended;
 * `idle` says nothing went: blocked, invalid, held back or a duplicate.
 */
export async function handleSubmitForResult(
  submission: FormSubmission,
  intent?: string,
): Promise<WarFormSubmitResult> {
  const set = watchers.get(submission) ?? new Set<Watcher>();
  watchers.set(submission, set);
  const watcher: Watcher = {};
  set.add(watcher);
  try {
    const isAccepted = await submission.submit(intent);
    const { status, result, error } = watcher.outcome ?? {
      status: isAccepted ? ('success' as const) : ('idle' as const),
    };
    return { status, result, error };
  } catch (error) {
    return { status: 'idle', result: undefined, error };
  } finally {
    set.delete(watcher);
  }
}
