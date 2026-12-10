import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A06-F20',
  title: 'Interruptible animations and completion promises',
  description: 'handle.closed resolves when the exit finishes.',
  expectedBehavior: 'Dismissing mid-animation still resolves the promise once.',
  code: 'await handle.closed;',
  run({ toast, region, button, log }) {
    button('Dismiss at once', () => {
      const handle = toast('Closing', { duration: 60000 });
      handle.dismiss();
      handle.dismiss();
      void handle.closed.then((close) => log(`closed once: ${close.reason}`));
    });
  },
});
