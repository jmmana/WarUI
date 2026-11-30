document.addEventListener('submit', (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || !form.matches('#warui-sample')) return;
  event.preventDefault();
  const output = form.querySelector('output');
  output.value = String(new FormData(form, event.submitter).get('action') ?? '');
});
