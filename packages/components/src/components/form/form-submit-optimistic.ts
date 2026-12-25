/** The app's own guess of the result, taken back when a send fails (F18). */
import { createFormCopy } from './form-data.js';
import { isSpoken } from './form-submit-announce.js';
import { handleIsolated } from './form-subscriptions.js';
import type { FormSubmission } from './form-submit.js';
import type { SubmitOutcome } from './form-submit-record.js';
import type { WarFormSubmitContext, WarFormValues } from './form-types.js';

interface Guess {
  id: number;
  values: WarFormValues;
  context: WarFormSubmitContext;
  rollback: (() => void) | void;
  isConfirmed: boolean;
}

const stacks = new WeakMap<FormSubmission, Guess[]>();
/** The sends of a form whose taken back guess nobody has said yet. */
const unsaid = new WeakSet<FormSubmission>();

/** The words for a guess taken back, once; empty when the form is quiet. */
export function getRolledBackText({ form }: FormSubmission): string {
  if (!unsaid.delete(form.submission) || !isSpoken(form)) return '';
  return form.text('formRolledBack');
}

/** Puts the guess on the page; answers how to take it back. */
function handleGuess(
  { form }: FormSubmission,
  { values, context }: Pick<Guess, 'values' | 'context'>,
): Guess['rollback'] {
  return form.host.onOptimistic?.(createFormCopy(values), context);
}

function handleRollback(guess: Guess): void {
  handleIsolated(() => guess.rollback?.());
}

/** `isOptimistic` and `optimisticValues`, from what is not confirmed yet. */
function renderGuesses(submission: FormSubmission, stack: Guess[]): void {
  const last = stack.filter((guess) => !guess.isConfirmed).at(-1);
  submission.record.optimisticValues = last?.values;
  submission.form.syncState();
}

/** `onOptimistic`: after the checks and transforms, before the handler. */
export function setOptimistic(
  submission: FormSubmission,
  values: WarFormValues,
  context: WarFormSubmitContext,
): void {
  if (!submission.form.host.onOptimistic) return;
  const stack = stacks.get(submission) ?? [];
  stacks.set(submission, stack);
  const given = { values: createFormCopy(values), context };
  const rollback = handleGuess(submission, given);
  const id = context.submissionId!;
  stack.push({ ...given, id, rollback, isConfirmed: false });
  renderGuesses(submission, stack);
}

/**
 * Takes back the guess of a send that failed. Those made after it go first,
 * newest first, and are then made again, so each is undone over its own start.
 */
function handleFailed(
  submission: FormSubmission,
  stack: Guess[],
  at: number,
): Guess {
  const [failed, ...later] = stack.splice(at);
  for (const guess of [...later].reverse()) handleRollback(guess);
  handleRollback(failed!);
  for (const guess of later) {
    handleIsolated(() => (guess.rollback = handleGuess(submission, guess)));
    stack.push(guess);
  }
  return failed!;
}

/** The end of a send: its guess stays, or goes back exactly once. */
export function handleSettledGuess(
  submission: FormSubmission,
  id: number,
  { status, error }: SubmitOutcome,
): void {
  const stack = stacks.get(submission);
  const at = stack?.findIndex((guess) => guess.id === id) ?? -1;
  if (!stack || at < 0) return;
  if (status === 'success') stack[at]!.isConfirmed = true;
  else {
    const { values } = handleFailed(submission, stack, at);
    const { form } = submission;
    unsaid.add(submission);
    handleIsolated(() => form.host.onRollback?.(values, error));
  }
  // What no older send can still undo is settled for good.
  while (stack[0]?.isConfirmed) stack.shift();
  renderGuesses(submission, stack);
}
