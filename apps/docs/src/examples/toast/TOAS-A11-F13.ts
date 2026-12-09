import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A11-F13',
  title: 'Drift-Free Pause and Resume under Main-Thread Jank',
  description: 'Remaining time stays right even if the page freezes.',
  expectedBehavior:
    'Pause, block the page for a second and resume: the time left is unchanged.',
  code: 'toast.pause(); toast.resume();',
  run({ toast, store, region, button, log }) {
    region.setAttribute('progress', 'text');
    button('Run check', () => {
      const { id } = toast('Timing', { duration: 10000 });
      setTimeout(() => {
        toast.pause();
        const before = store.getRemaining(id);
        const end = Date.now() + 1000;
        while (Date.now() < end);
        log(`before ${before} ms, after ${store.getRemaining(id)} ms`);
        toast.resume();
      }, 1000);
    });
  },
});
