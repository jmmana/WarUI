import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A12-F08',
  title: 'Clear-history API and UI',
  description: 'Remove one entry or all of them.',
  expectedBehavior:
    'removeEntry deletes one entry, clearHistory deletes the matching ones and calls onHistoryClear.',

  code: "toast.removeEntry(id);\ntoast.clearHistory({ type: 'info' });",
  run({ toast, button, log, create, toasterId }) {
    create({
      id: toasterId,
      history: { onHistoryClear: () => log('onHistoryClear') },
    });
    button('Add 3', () => {
      for (const type of ['info', 'error', 'info'])
        toast(type, { type }).dismiss();
      log(`entries: ${toast.getHistory().length}`);
    });
    button('Remove newest', () => {
      const [entry] = toast.getHistory();
      if (entry) log(`removed: ${toast.removeEntry(entry.id)}`);
    });
    button('Clear info', () =>
      log(`cleared ${toast.clearHistory({ type: 'info' })}`),
    );
    button('Clear all', () => log(`cleared ${toast.clearHistory()}`));
  },
});
