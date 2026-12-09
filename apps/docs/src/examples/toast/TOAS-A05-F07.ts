import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A05-F07',
  title: 'Queue Inspection and Control Methods',
  description: 'Hold, resume or empty the queue.',
  expectedBehavior:
    'While paused, closing a toast promotes nothing. Clear drops the queue unseen.',
  code: 'toast.pauseQueue();\ntoast.resumeQueue();\ntoast.dismissAll({ queuedOnly: true });',
  run({ toast, store, button, log }) {
    store.configure({ maxVisible: 2 });
    store.subscribe(() => log(`queued: ${store.getQueue().length}`));
    button('Add 4', () => {
      for (let n = 1; n <= 4; n++) toast(`Toast ${n}`, { duration: 0 });
    });
    button('Pause queue', () => toast.pauseQueue());
    button('Resume queue', () => toast.resumeQueue());
    button('Clear queue', () => toast.dismissAll({ queuedOnly: true }));
  },
});
