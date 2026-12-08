import { choice, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A01-F06',
  title: 'Duration and persistent toasts',
  description: 'Set a duration per toast; 0 keeps it open.',
  expectedBehavior:
    'The toast closes after the chosen milliseconds, or never for 0.',
  controls: [
    choice('duration', 'Duration (ms)', '1500', ['1500', '8000', '0']),
  ],
  code: "toast('Short', { duration: 1500 });\ntoast('Stays', { duration: 0 });",
  run({ toast, button, values }) {
    button('Show', () =>
      toast(`Duration ${values.duration}`, {
        duration: Number(values.duration),
      }),
    );
  },
});
