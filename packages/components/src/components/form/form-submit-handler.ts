/** Runs the send handler, records how it ended and tells the page. */
import { devWarn } from '../../base/dev-warn.js';
import type { FormController } from './form-controller.js';
import { parseFormErrors } from './form-server-errors.js';
import type { SubmitOutcome } from './form-submit-record.js';
import { handleIsolated } from './form-subscriptions.js';
import type { FormSubmission } from './form-submit.js';
import type { WarFormErrors, WarFormSubmitDetail } from './form-types.js';

interface Answer {
  result?: unknown;
  failure?: { error: unknown };
}

/** The property that sends the values; read at each submit. */
export const getHandler = (form: FormController) =>
  form.host.onSubmit ?? form.host.submitHandler;

/** Sends the values with the handler of the page. */
export async function applySubmitHandler(
  submission: FormSubmission,
  detail: WarFormSubmitDetail,
  form: HTMLFormElement | null,
  event: SubmitEvent | null,
): Promise<void> {
  handleNamelessFields(submission.form);
  const abort = (submission.abortController = new AbortController());
  const end = submission.record.start();
  submission.setBusy(true, form);
  const answer: Answer = {};
  try {
    answer.result = await getHandler(submission.form)!(detail.values, {
      formData: detail.formData,
      form,
      submitter: detail.submitter,
      signal: abort.signal,
      event,
    });
  } catch (error) {
    answer.failure = { error };
  }
  const isAborted = abort.signal.aborted;
  const outcome: SubmitOutcome = isAborted
    ? { status: 'aborted' }
    : getOutcome(answer);
  end(outcome);
  submission.setBusy(false, form);
  if (!isAborted) await applyReport(submission, detail, answer);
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
  if (Object.keys(parseFormErrors(getServerErrors(answer))).length)
    return { status: 'error', errorKind: 'server-errors', error };
  if (failure) return { status: 'error', errorKind: 'exception', error };
  return { status: 'success', result };
}

/** Shows the server's messages and says how the submit ended. */
async function applyReport(
  submission: FormSubmission,
  detail: WarFormSubmitDetail,
  answer: Answer,
): Promise<void> {
  const { form } = submission;
  const { values } = detail;
  const { result, failure } = answer;
  const sent = getServerErrors(answer);
  const isRefused = Object.keys(parseFormErrors(sent)).length > 0;
  if (!failure && !isRefused) {
    form.emit('form-success', { values, result });
    submission.resolveWaiting(true);
    return handleIsolated(() => form.host.onSubmitSuccess?.(result, values));
  }
  const fallback: WarFormErrors = { '': [form.text('formSubmitFailed')] };
  await form.checks.setServerErrors(sent ?? fallback, {
    sentValues: values,
    isMapped: true,
  });
  form.syncState();
  // As shown: an answer about an edited value is not in it.
  const errors = form.checks.errors;
  const error = failure?.error;
  form.emit('form-server-errors-applied', { errors });
  form.emit('form-error', { values, error, errors });
  const view = await form.checks.getView();
  await view?.handleInvalidSubmit(form, errors);
  submission.resolveWaiting(false);
  handleIsolated(() =>
    form.host.onSubmitError?.(failure ? error : result, values),
  );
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
