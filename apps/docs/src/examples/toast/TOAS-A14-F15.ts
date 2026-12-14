import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A14-F15',
  title: 'Flood and spam protection',
  description: 'Limit how many toasts can pile up.',
  expectedBehavior: 'Extra toasts are dropped once the queue is full.',
  code: "createToaster({ maxVisible: 2, maxQueued: 3, queueOverflow: 'drop-newest' });",
  run({ toast, region, button, log, create }) {
    button('Flood with 20', () => {
      const guarded = create({
        id: 'flood',
        bufferBeforeMount: false,
        maxVisible: 2,
        maxQueued: 3,
        queueOverflow: 'drop-newest',
      });
      for (let i = 0; i < 20; i++)
        guarded.show(`Spam ${i}`, { duration: 60000 });
      log(`held ${guarded.getSnapshot().length} of 20`);
      guarded.destroy();
    });
  },
});
