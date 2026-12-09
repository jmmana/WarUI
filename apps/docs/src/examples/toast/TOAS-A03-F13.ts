import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A03-F13',
  title: 'Inline Quick Reply Input',
  description: 'Answer from inside the toast.',
  expectedBehavior:
    'Enter or Send submits the trimmed text. Fewer than 3 characters shows an error and keeps the toast.',
  code: "toast('Ana: lunch?', { input: {\n  label: 'Reply',\n  validate: (v) => v.length < 3 ? 'Write at least 3 characters' : undefined,\n  onSubmit: (v) => send(v),\n} });",
  run({ toast, button, log }) {
    button('Show toast', () =>
      toast('Ana: lunch today?', {
        duration: 0,
        input: {
          label: 'Reply',
          validate: (v) =>
            v.length < 3 ? 'Write at least 3 characters' : undefined,
          onSubmit: (v) => log(`onSubmit: ${v}`),
        },
      }),
    );
  },
});
