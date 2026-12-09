import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A04-F20',
  title: 'User-Adjustable Time Scale',
  description: 'Let the reader stretch every duration.',
  expectedBehavior:
    'After Long, new toasts last twice as long. The log shows the applied value.',
  code: '<war-toaster duration-scale="2"></war-toaster>',
  run({ toast, store, button, log }) {
    for (const [label, durationScale] of [
      ['Normal', 1],
      ['Long', 2],
    ] as const)
      button(label, () => {
        store.configure({ durationScale });
        const { id } = toast(label);
        log(`duration: ${store.find((t) => t.id === id)?.duration} ms`);
      });
  },
});
