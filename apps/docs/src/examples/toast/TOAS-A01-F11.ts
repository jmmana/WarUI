import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A01-F11',
  title: 'Lifecycle state model and inspection',
  description: 'Follow queued, entering, visible, exiting and removed.',
  expectedBehavior:
    'The log lists each state; data-state on the toast matches it.',

  code: "toast.getState(id); // 'visible'",
  run({ toast, button, log }) {
    for (const name of [
      'queued',
      'entering',
      'visible',
      'exiting',
      'removed',
    ] as const)
      toast.on(name, (event) => log(`${event.from} -> ${event.to}`));
    button('Show', () => toast('Watch my states', { duration: 2000 }));
  },
});
