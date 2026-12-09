import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A04-F02',
  title: 'Per-Type Durations',
  description: 'Give each type its own duration.',
  expectedBehavior:
    'The four toasts close in order: success, info, warning, error.',
  code: 'toaster.durationByType = { success: 2000, info: 3000, warning: 5000, error: 7000 };',
  run({ toast, store, button, log }) {
    store.configure({
      durationByType: { success: 2000, info: 3000, warning: 5000, error: 7000 },
    });
    button('Show all types', () => {
      for (const type of ['success', 'info', 'warning', 'error'] as const)
        void toast[type](type).closed.then(() => log(`${type} closed`));
    });
  },
});
