import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A11-F10',
  title: 'Burst throttling with overflow summary',
  description: 'A burst collapses into one counted toast.',
  expectedBehavior: 'Twenty equal toasts become one with a count.',
  code: "toast('Sync', { dedupeKey: 'sync', dedupeStrategy: 'count' });",
  run({ toast, region, button, log }) {
    button('Burst of 20', () => {
      for (let i = 0; i < 20; i++)
        toast('Sync event', {
          dedupeKey: 'sync',
          dedupeStrategy: 'count',
          duration: 60000,
        });
      const shown = toast.getAll();
      log(`toasts: ${shown.length}, count: ${shown[0]?.count}`);
    });
  },
});
