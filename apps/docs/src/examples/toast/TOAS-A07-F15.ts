import { text, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A07-F15',
  title: 'Announcement queue and throttling',
  description: 'Live-region writes are spaced and batched.',
  expectedBehavior:
    'Writes are at least minAnnounceGap apart; beyond the threshold a summary replaces the polite ones, and assertive items go first.',
  controls: [
    text('gap', 'minAnnounceGap (ms)', '400'),
    text('threshold', 'batchThreshold', '5'),
  ],
  code: "createToaster({ announce: { minAnnounceGap: 500, batchThreshold: 4, batchTemplate: '{count} new notifications' } });",
  run({ toast, button, log, store, create, toasterId, values }) {
    create({
      id: toasterId,
      announce: {
        minAnnounceGap: Number(values.gap),
        batchThreshold: Number(values.threshold),
        batchTemplate: '{count} new notifications',
      },
    });
    const start = Date.now();
    store.announcer.subscribe((a) =>
      log(`+${Date.now() - start} ms [${a.politeness}] ${a.text}`),
    );
    button('Fire 20 toasts', () => {
      for (let i = 1; i <= 20; i++)
        toast(`Message ${i}`, {
          type: i % 7 === 0 ? 'error' : 'info',
          duration: 2000,
        });
    });
  },
});
