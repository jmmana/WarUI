/** Runs the send handler, records how it ended and tells the page. */
import { devWarn } from '../../base/dev-warn.js';
import { applyAfterSuccess } from './form-after-success.js';
import type { FormController } from './form-controller.js';
import { parseFormErrors } from './form-server-errors.js';
import { createFormCopy } from './form-data.js';
import { getTransformed, SubmitTimeoutError } from './form-submit-send.js';
import { getAnswered } from './form-submit-auto.js';
import { handleRecorded } from './form-submit-history.js';
import { handleProgress } from './form-submit-progress.js';
import { handleWatched } from './form-submit-result.js';
import { handleSuccessFocus } from './form-submit-focus.js';
import { handleStale, setAttempt } from './form-submit-identity.js';
import {
  handleSettledGuess,
  setOptimistic,
  getRolledBackText,
} from './form-submit-optimistic.js';
import { setSpeechNote, getSpeechNote } from './form-error-speech.js';
import {
  emitStatus,
  getAnnouncement,
  handleAnnounced,
} from './form-submit-announce.js';
import { setSendFailure } from './form-submit-block.js';
import type { SubmitOutcome } from './form-submit-record.js';
import {
  getFocused,
  handleAborted,
  handleSettled,
} from './form-submit-lifecycle.js';
import { handleIsolated } from './form-subscriptions.js';
import type { FormSubmission } from './form-submit.js';
import type {
  WarFormErrors,
  WarFormSubmitDetail,
  WarFormValues,
} from './form-types.js';

/** A send in progress: what ends it, and what it took. */
export interface RunningSend {
  abort: AbortController;
  end: (outcome: SubmitOutcome) => boolean;
  /** Answers who waits for this send. */
  done: (isSent: boolean) => void;
  form: HTMLFormElement | null;
  values: WarFormValues;
  /** `submissionId`: higher for each send. */
  id: number;
}

export interface Attempt {
  form: HTMLFormElement | null;
  event: SubmitEvent | null;
  intent: string | undefined;
  /** Every value as it was sent, also when only the changed ones went. */
  sent: WarFormValues;
  /** Every value of the form then, also those a submit leaves out. */
  full: WarFormValues;
  done: (isSent: boolean) => void;
  /** Set for a send that goes again: its values are transformed already. */
  rawValues?: WarFormValues;
}

interface Answer {
  result?: unknown;
  failure?: { error: unknown };
}

/** The property that sends the values; read at each submit. */
export const getHandler = (form: FormController) =>
  // With `nativeSubmit` the browser sends, whatever handler there is.
  form.host.nativeSubmit
    ? undefined
    : (form.host.onSubmit ?? form.host.submitHandler);

/** What else the end of a send does, however it comes: also an abort. */
function setEnding(
  submission: FormSubmission,
  id: number,
  finish: (outcome: SubmitOutcome) => boolean,
): (outcome: SubmitOutcome) => boolean {
  const isNewest = () => id === submission.latestId;
  const announced = handleAnnounced(submission.form, isNewest);
  const watched = handleWatched(submission, id);
  return (outcome) => {
    announced(outcome);
    watched(outcome);
    handleSettledGuess(submission, id, outcome);
    return finish(outcome);
  };
}

/** Takes the number and the key of a send and says that it runs. */
function handleStart(
  submission: FormSubmission,
  detail: WarFormSubmitDetail,
  attempt: Attempt,
) {
  const { form, event, intent, done } = attempt;
  const abort = new AbortController();
  const finish = submission.record.start();
  const { values, formData, submitter } = detail;
  const id = ++submission.latestId;
  const end = setEnding(submission, id, finish);
  const run = { abort, end, form, values, done, id };
  submission.setBusy(true, form, submitter);
  const { signal } = abort;
  const rawValues = attempt.rawValues ?? values;
  const base = { formData, form, submitter, signal, event, intent };
  const record = setAttempt(submission, detail, attempt, rawValues);
  const progress = handleProgress(submission, id);
  const identity = {
    submissionId: id,
    idempotencyKey: record.key,
    reportProgress: progress.report,
  };
  const context = { ...base, rawValues, ...identity };
  const recorded = handleRecorded(submission.form, values, context);
  const stop = (outcome: SubmitOutcome) => {
    progress.stop(outcome);
    recorded(outcome, submission);
    return end(outcome);
  };
  run.end = stop;
  submission.runs.add(run);
  return { run, record, context, end: stop };
}

/** Sends the values with the handler of the page. */
export async function applySubmitHandler(
  submission: FormSubmission,
  detail: WarFormSubmitDetail,
  attempt: Attempt,
): Promise<void> {
  const { sent, full, done } = attempt;
  const { host } = submission.form;
  handleNamelessFields(submission.form);
  const started = handleStart(submission, detail, attempt);
  const { run, record, context, end } = started;
  const { values, submitter } = detail;
  handleIsolated(() => host.onSubmitStart?.(values, context));
  const answer: Answer = {};
  try {
    let out = attempt.rawValues
      ? values
      : getTransformed(submission.form, values, context);
    // Awaited only when a step is async: else the handler starts at once.
    if (out instanceof Promise) out = await out;
    if (!submission.runs.has(run)) return;
    submission.last = { ...record, values: createFormCopy(out), isDone: true };
    setOptimistic(submission, out, context);
    const send = getHandler(submission.form)!;
    const sending = { ...run, values: out };
    answer.result = await getAnswered(submission.form, sending, context, send);
  } catch (error) {
    answer.failure = { error };
  }
  // Called off meanwhile: what it answered is dropped.
  if (!submission.runs.delete(run)) return;
  const outcome = getOutcome(answer);
  const focused = getFocused(host.ownerDocument);
  const isCurrent = end(outcome);
  submission.setBusy(submission.runs.size > 0, run.form, submitter);
  if (handleStale(submission, run.id, outcome, values)) {
    setRolledBackSpeech(submission.form);
    done(outcome.status === 'success');
    return submission.queue.run();
  }
  if (outcome.status === 'aborted') {
    done(false);
    submission.queue.drop();
    return handleAborted(submission.form, values, focused);
  }
  // After a `reset()` the values are the page's: nothing moves them.
  const report = { values, sent, done, full: isCurrent ? full : undefined };
  await applyReport(submission, report, answer);
  await submission.queue.run();
}

/** The server messages an answer carries, returned or thrown. */
function getServerErrors({ result, failure }: Answer): unknown {
  const source = (failure ? failure.error : result) as
    { errors?: unknown; fieldErrors?: unknown } | null | undefined;
  return source?.errors ?? source?.fieldErrors;
}

function getOutcome(answer: Answer): SubmitOutcome {
  const { result, failure } = answer;
  const error = failure ? failure.error : result;
  if (failure?.error instanceof SubmitTimeoutError)
    return { status: 'error', errorKind: 'timeout', error };
  if ((failure?.error as Error | undefined)?.name === 'AbortError')
    return { status: 'aborted' };
  if (Object.keys(parseFormErrors(getServerErrors(answer))).length)
    return { status: 'error', errorKind: 'server-errors', error };
  if (failure) return { status: 'error', errorKind: 'exception', error };
  return { status: 'success', result };
}

/** What the end of a send is told from. */
interface Report {
  values: WarFormValues;
  sent: WarFormValues;
  /** Not there when `reset()` came meanwhile. */
  full?: WarFormValues;
  done: (isSent: boolean) => void;
}

/** Shows the server's messages and says how the submit ended. */
async function applyReport(
  submission: FormSubmission,
  { values, sent, full, done }: Report,
  answer: Answer,
): Promise<void> {
  const { form } = submission;
  const { result, failure } = answer;
  const messages = getServerErrors(answer);
  const isRefused = Object.keys(parseFormErrors(messages)).length > 0;
  if (!failure && !isRefused) {
    form.emit('form-success', { values, result });
    done(true);
    if (full) applyAfterSuccess(form, { full, sent }, result);
    handleSuccessFocus(form);
    handleIsolated(() => form.host.onSubmitSuccess?.(result, values));
    return handleSettled(form, { status: 'success', result }, values);
  }
  const text =
    failure?.error instanceof SubmitTimeoutError
      ? form.text('formSubmitTimeout')
      : getAnnouncement(form, 'failed');
  const fallback: WarFormErrors = { '': [text] };
  setSendFailure(form, messages == null ? text : undefined);
  await form.checks.setServerErrors(messages ?? fallback, {
    sentValues: sent,
    isMapped: true,
  });
  form.syncState();
  // As shown: an answer about an edited value is not in it.
  const errors = form.checks.errors;
  const error = failure?.error;
  form.emit('form-server-errors-applied', { errors });
  form.emit('form-error', { values, error, errors });
  const view = await form.checks.getView();
  setSpeechNote(form, getRolledBackText(submission));
  await view?.handleInvalidSubmit(form, errors);
  setRolledBackSpeech(form);
  done(false);
  const reason = failure ? error : result;
  handleIsolated(() => form.host.onSubmitError?.(reason, values));
  handleSettled(form, { status: 'error', error: reason }, values);
}

/** What no error text took along is said alone. */
function setRolledBackSpeech(form: FormController): void {
  const text = getSpeechNote(form) || getRolledBackText(form.submission);
  if (text) emitStatus(form, text);
}

const warned = new WeakSet<FormController>();

/** A field without a name is not part of the values: told to the author once. */
function handleNamelessFields(form: FormController): void {
  if (warned.has(form)) return;
  const { host } = form;
  const fields = host.querySelectorAll(
    ':is(input, select, textarea):not([name], :disabled, [type="submit"], [type="button"], [type="reset"], [type="image"])',
  );
  const isOwn = (field: Element) =>
    !field.closest('fieldset[disabled]') && !isPartOfComponent(field, host);
  if (![...fields].some(isOwn)) return;
  warned.add(form);
  devWarn('war-form', 'a field without a name is not submitted.');
}

/** An input another WarUI component draws is that component's own. */
function isPartOfComponent(field: Element, host: Element): boolean {
  let parent = field.parentElement;
  while (parent && parent !== host) {
    if (parent.localName.startsWith('war-')) return true;
    parent = parent.parentElement;
  }
  return false;
}
