import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A11-F08',
  title: 'Visible Cap and Bounded Queue',
  description: 'Cap what is visible and what may wait.',
  expectedBehavior:
    'Only 2 show and 3 wait; older waiting ones are dropped with reason overflow.',
  code: '<war-toaster max-visible="2" max-queued="3"></war-toaster>',
  run({ toast, store, button, log }) {
    store.configure({ maxVisible: 2, maxQueued: 3 });
    store.on(
      'removed',
      (event) =>
        event.reason === 'overflow' && log(`dropped ${event.snapshot.message}`),
    );
    button('Add 8', () => {
      for (let n = 1; n <= 8; n++) toast(`Toast ${n}`, { duration: 0 });
      log(`waiting: ${store.getQueue().length}`);
    });
  },
});
