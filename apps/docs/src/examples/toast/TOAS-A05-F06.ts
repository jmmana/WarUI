import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A05-F06',
  title: 'Maximum Visible Count with Overflow Queue',
  description: 'Show a few toasts and queue the rest.',
  expectedBehavior:
    'Three are visible; closing one promotes the next. The log counts the queue.',
  code: '<war-toaster max-visible="3"></war-toaster>',
  run({ toast, store, button, log }) {
    store.configure({ maxVisible: 3 });
    store.subscribe(() => log(`queued: ${store.getQueue().length}`));
    button('Add 6', () => {
      for (let n = 1; n <= 6; n++) toast(`Toast ${n}`, { duration: 0 });
    });
  },
});
