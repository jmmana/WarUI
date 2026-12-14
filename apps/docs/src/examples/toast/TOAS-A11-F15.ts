import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A11-F15',
  title: 'Announcement throttling for assistive technology',
  description: 'Many toasts do not flood a screen reader.',
  expectedBehavior:
    'A burst of toasts becomes a few live-region writes with a summary.',

  code: "createToaster({ announce: { minIntervalMs: 800, maxBatch: 3, summaryTemplate: '{count} new messages' } });",
  run({ toast, button, log, store, create, toasterId }) {
    create({
      id: toasterId,
      announce: {
        minIntervalMs: 800,
        maxBatch: 3,
        summaryTemplate: '{count} new messages',
      },
    });
    let writes = 0;
    store.announcer.subscribe((a) => log(`write ${++writes}: ${a.text}`));
    button('Burst of 10', () => {
      writes = 0;
      for (let i = 1; i <= 10; i++) toast(`Item ${i}`, { duration: 1500 });
    });
  },
});
