/** A WarUI button submits a form through a native button like itself. */

/** What of a button goes into the submit. */
interface SubmitButtonLike extends HTMLElement {
  name?: string;
  value?: string;
  formAction?: string;
  formMethod?: string;
  formEnctype?: string;
  formTarget?: string;
  formNoValidate?: boolean;
}

/** Submits `form` as a press of `host` does: name, value and `form*` included. */
export function handleButtonSubmit(
  form: HTMLFormElement,
  host: SubmitButtonLike,
): void {
  const submitter = host.ownerDocument.createElement('button');
  submitter.hidden = true;
  submitter.type = 'submit';
  submitter.name = host.name ?? '';
  submitter.value = host.value ?? '';
  for (const [name, value] of [
    ['formaction', host.formAction],
    ['formmethod', host.formMethod],
    ['formenctype', host.formEnctype],
    ['formtarget', host.formTarget],
  ] as const)
    if (value) submitter.setAttribute(name, value);
  submitter.formNoValidate = host.formNoValidate === true;
  // Which button stands behind it, for a form that asks who submitted.
  Object.assign(submitter, { warSource: host });
  form.append(submitter);
  try {
    form.requestSubmit(submitter);
  } finally {
    submitter.remove();
  }
}
