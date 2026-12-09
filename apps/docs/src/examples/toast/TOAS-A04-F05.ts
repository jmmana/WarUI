import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A04-F05',
  title: 'Min/Max Duration Constraints',
  description: 'Keep every finite duration within limits.',
  expectedBehavior:
    '1000 ms becomes 4000 and 60000 becomes 20000. The log shows requested and applied.',
  code: '<war-toaster min-duration="4000" max-duration="20000"></war-toaster>',
  run({ toast, store, button, log }) {
    store.configure({ minDuration: 4000, maxDuration: 20000 });
    for (const duration of [1000, 8000, 60000])
      button(`${duration} ms`, () => {
        const { id } = toast('Clamped', { duration });
        log(
          `requested ${duration}, applied ${store.find((t) => t.id === id)?.duration}`,
        );
      });
  },
});
