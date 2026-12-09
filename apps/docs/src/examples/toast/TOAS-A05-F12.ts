import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A05-F12',
  title: 'Duplicate Collapsing with Repeat Counter',
  description: 'Count repeats on one toast.',
  expectedBehavior:
    'Repeats raise the counter on the same toast. After it closes, a new one is created.',
  code: "toast('Sync failed', { dedupeKey: 'sync', dedupeStrategy: 'count' });",
  run({ toast, button }) {
    button('Fail again', () =>
      toast.error('Sync failed', {
        dedupeKey: 'sync',
        dedupeStrategy: 'count',
        duration: 5000,
      }),
    );
  },
});
