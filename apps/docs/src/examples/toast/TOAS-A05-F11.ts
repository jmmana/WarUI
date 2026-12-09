import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A05-F11',
  title: 'Priority Preemption Policy',
  description: 'Critical toasts skip the visible limit.',
  expectedBehavior:
    'With three visible, the critical one shows as a fourth while normal ones wait.',
  code: '<war-toaster max-visible="3" bypass-priority="10"></war-toaster>',
  run({ toast, store, button }) {
    store.configure({ maxVisible: 3, bypassPriority: 10 });
    button('Fill with 4', () => {
      for (let n = 1; n <= 4; n++) toast(`Toast ${n}`, { duration: 0 });
    });
    button('Critical', () =>
      toast.error('Payment failed', { priority: 10, duration: 0 }),
    );
  },
});
