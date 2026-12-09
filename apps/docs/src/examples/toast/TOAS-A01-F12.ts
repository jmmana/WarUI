import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A01-F12',
  title: 'Typed lifecycle events',
  description: 'Listen globally or per toast; data stays on the device.',
  expectedBehavior:
    'Per-toast callbacks and global listeners both write to the log.',

  code: "const off = toast.on('removed', (e) => console.log(e.id, e.reason));\ntoast('Hi', { onVisible: () => console.log('visible') });",
  run({ toast, button, log }) {
    toast.on('removed', (event) => log(`removed: ${event.reason}`));
    button('Show', () =>
      toast('Events', {
        duration: 2000,
        onVisible: (event) => log(`onVisible ${event.id}`),
      }),
    );
  },
});
