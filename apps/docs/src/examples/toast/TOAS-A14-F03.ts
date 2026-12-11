import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A14-F03',
  title: 'Explicit opt-in HTML mode with mandatory sanitiser',
  description: 'HTML needs a sanitiser; turning it off is refused.',
  expectedBehavior:
    'With the sanitiser disabled the toast shows plain text and the log records sanitize-missing.',

  code: "toast(html, { contentMode: 'html', sanitize: null }); // refused: shown as text",
  run({ toast, button, log, store }) {
    store.onSecurity((event) => log(event.type));
    button('Built-in sanitiser', () =>
      toast('<b>Allowed</b><script>x</script>', { contentMode: 'html' }),
    );
    button('Sanitiser disabled', () =>
      toast('<b>Not parsed</b>', { contentMode: 'html', sanitize: null }),
    );
  },
});
