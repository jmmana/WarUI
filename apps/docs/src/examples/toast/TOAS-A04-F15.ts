import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A04-F15',
  title: 'Reading-Time Duration Extension',
  description: 'Longer messages stay longer.',
  expectedBehavior:
    'The log shows the computed duration: base plus reading time, within the limits.',
  code: '<war-toaster reading-speed="200" max-duration="15000"></war-toaster>',
  run({ toast, store, button, log }) {
    store.configure({ readingSpeed: 200, maxDuration: 15000 });
    for (const message of [
      'Saved',
      'Your export is ready and a copy was sent to everyone on the finance team for review before Friday',
    ])
      button(`${message.split(' ').length} words`, () => {
        const { id } = toast(message);
        log(`duration: ${store.find((t) => t.id === id)?.duration} ms`);
      });
  },
});
