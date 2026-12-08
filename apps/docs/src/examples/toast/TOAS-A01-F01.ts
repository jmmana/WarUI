import { text, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A01-F01',
  title: 'Basic imperative toast() call',
  description: 'Show a message with one function call.',
  expectedBehavior:
    'Each click adds a toast with the message and description. It closes after 4 seconds.',
  controls: [
    text('message', 'Message', 'Settings saved'),
    text('description', 'Description', ''),
  ],
  code: "toast('Settings saved', { description: 'All changes are stored.' });",
  run({ toast, button, values }) {
    button('Show toast', () =>
      toast(String(values.message), {
        description: String(values.description) || undefined,
      }),
    );
  },
});
