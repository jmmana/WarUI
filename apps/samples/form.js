export function showSubmission(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const value = new FormData(form, event.submitter).get('action');
  form.querySelector('output').value = String(value ?? '');
}
