import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A03-F12',
  title: 'Escape Dismissal and Per-Action Shortcuts',
  description: 'Single keys run actions while focus is inside the toast.',
  expectedBehavior:
    'With a toast button focused, R replies, A archives and Escape closes. Elsewhere the keys type normally.',
  code: "actions: [{ id: 'reply', label: 'Reply (R)', key: 'r' }]",
  run({ toast, button, log }) {
    button(
      'Show toast',
      () =>
        void toast('New message', {
          duration: 0,
          actions: [
            {
              id: 'reply',
              label: 'Reply (R)',
              key: 'r',
              onClick: () => log('reply'),
            },
            {
              id: 'archive',
              label: 'Archive (A)',
              key: 'a',
              onClick: () => log('archive'),
            },
          ],
        }).closed.then(({ reason }) => log(`closed: ${reason}`)),
    );
  },
});
