import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A14-F04',
  title: 'Sanitiser failure handling and safe fallback',
  description: 'A failing sanitiser never breaks or exposes the toast.',
  expectedBehavior:
    'The toast still appears, with the original text unparsed. The error goes to onSanitizeError and the log.',

  code: "createToaster({ onSanitizeError: (error) => report(error) });\ntoast(html, { contentMode: 'html', sanitize: () => { throw new Error('boom'); } });",
  run({ toast, button, log, store, create, toasterId }) {
    create({
      id: toasterId,
      onSanitizeError: (error) => log(`onSanitizeError: ${String(error)}`),
    });
    store.onSecurity((event) => log(event.type));
    button('Sanitiser throws', () =>
      toast('<i>Fallback to text</i>', {
        contentMode: 'html',
        sanitize: () => {
          throw new Error('sanitiser crashed');
        },
      }),
    );
  },
});
