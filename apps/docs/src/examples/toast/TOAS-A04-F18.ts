import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A04-F18',
  title: 'Timer Start on Visibility (Queued Toasts)',
  description: 'Count from display or from the moment of queueing.',
  expectedBehavior:
    'With visible, queued toasts wait their turn. With enqueued, some expire before being shown.',
  code: '<war-toaster timer-start="enqueued" max-visible="1"></war-toaster>',
  run({ toast, store, button, log }) {
    for (const timerStart of ['visible', 'enqueued'] as const)
      button(timerStart, () => {
        store.configure({ timerStart, maxVisible: 1 });
        for (const n of [1, 2, 3]) {
          let shown = false;
          void toast(`Toast ${n}`, {
            duration: 2500,
            onVisible: () => (shown = true),
          }).closed.then(() =>
            log(shown ? `${n}: closed` : `${n}: expired-unseen`),
          );
        }
      });
  },
});
