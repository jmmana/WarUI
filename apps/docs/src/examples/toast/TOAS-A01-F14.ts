import { choice, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A01-F14',
  title: 'Queueing with a maximum number of visible toasts',
  description: 'Extra toasts wait; higher priority goes first.',
  expectedBehavior: 'Only two toasts show. The region reports how many wait.',
  controls: [
    choice('overflow', 'Overflow', 'queue', [
      'queue',
      'drop-oldest',
      'drop-newest',
    ]),
  ],
  code: '<war-toaster max-visible="2"></war-toaster>\ntoast(\'Urgent\', { priority: 1 });',
  run({ toast, button, log, region, values }) {
    region.setAttribute('max-visible', '2');
    region.setAttribute('queue-overflow', String(values.overflow));
    let count = 0;
    button('Add toast', () => toast(`Toast ${++count}`));
    button('Add urgent', () => toast(`Urgent ${++count}`, { priority: 1 }));
    button('Read queue', () =>
      log(
        `queue: ${toast
          .getQueue()
          .map((t) => t.message)
          .join(', ')}`,
      ),
    );
  },
});
