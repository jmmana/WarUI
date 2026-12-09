import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A11-F09',
  title: 'Duplicate Coalescing',
  description: 'A burst of the same event becomes one toast.',
  expectedBehavior: 'Fifty calls give one toast counting 50.',
  code: "toast('Retrying', { dedupeKey: 'retry', dedupeStrategy: 'count' });",
  run({ toast, store, button, log }) {
    button('Fire 50', () => {
      for (let n = 0; n < 50; n++)
        toast('Request failed', {
          dedupeKey: 'burst',
          dedupeStrategy: 'count',
          duration: 6000,
        });
      log(`toasts: ${store.getAll().length}`);
    });
  },
});
