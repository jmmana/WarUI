import { text, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A12-F03',
  title: 'History capacity limit and eviction',
  description: 'Keep only the newest entries.',
  expectedBehavior:
    'With a limit of 3, the fourth entry evicts the oldest and onEvict reports it.',
  controls: [text('max', 'maxEntries', '3')],
  code: 'createToaster({ history: { maxEntries: 3, onEvict: (entry) => log(entry.message) } });',
  run({ toast, button, log, create, toasterId, values }) {
    create({
      id: toasterId,
      history: {
        maxEntries: Number(values.max),
        onEvict: (entry, why) => log(`evicted "${entry.message}" (${why})`),
      },
    });
    let n = 0;
    button('Add entry', () => {
      toast(`Entry ${++n}`).dismiss();
      log(
        `kept: ${toast
          .getHistory()
          .map((e) => e.message)
          .join(', ')}`,
      );
    });
  },
});
