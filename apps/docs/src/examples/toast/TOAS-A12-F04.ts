import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A12-F04',
  title: 'Programmatic history API and change subscription',
  description: 'Read, filter and watch the history from code.',
  expectedBehavior:
    'The subscription logs add, update, remove and clear changes; getHistory filters by type.',

  code: "toast.subscribeHistory((change) => console.log(change.type));\ntoast.getHistory({ type: 'error' });",
  run({ toast, button, log, create, toasterId }) {
    create({ id: toasterId, history: true });
    toast.subscribeHistory((change) =>
      log(`change: ${change.type} (${change.entries.length})`),
    );
    button('Add info', () => toast('Info', { type: 'info' }).dismiss());
    button('Add error', () => toast('Error', { type: 'error' }).dismiss());
    button('Errors only', () =>
      log(`errors: ${toast.getHistory({ type: 'error' }).length}`),
    );
  },
});
