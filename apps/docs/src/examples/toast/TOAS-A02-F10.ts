import { choice, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A02-F10',
  title: 'Multi-line truncation',
  description: 'Clamp long descriptions to a number of lines.',
  expectedBehavior:
    'The long description is cut after the chosen number of lines.',
  controls: [choice('lines', 'Lines', '2', ['1', '2', '3', '4'])],
  code: "toast('Long text', { description, lines: 2 });",
  run({ toast, button, values }) {
    const text =
      'This description is deliberately long so it wraps over many lines and shows how clamping hides the rest of the text until it is expanded. '.repeat(
        3,
      );
    button('Show clamped toast', () =>
      toast.info('Release notes', {
        description: text,
        lines: Number(values.lines),
        duration: 0,
      }),
    );
  },
});
