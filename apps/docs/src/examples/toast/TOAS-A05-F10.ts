import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A05-F10',
  title: 'Priority Levels in Queue Ordering',
  description: 'Higher priority leaves the queue first.',
  expectedBehavior:
    'The urgent toast moves to the head of the queue and shows next.',
  code: "toast('Disk full', { priority: 5 });",
  run({ toast, store, button, log }) {
    store.configure({ maxVisible: 1 });
    store.subscribe(() =>
      log(
        `queue: ${store
          .getQueue()
          .map((t) => t.message)
          .join(', ')}`,
      ),
    );
    button('Add normal', () => toast('normal', { duration: 3000 }));
    button('Add urgent', () =>
      toast.error('urgent', { priority: 5, duration: 3000 }),
    );
  },
});
