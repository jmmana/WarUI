import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A12-F16',
  title: 'Cross-tab sync of active toast dismissal',
  description: 'Dismissing a toast in one tab closes it in the others.',
  expectedBehavior:
    'Closing the toast in tab B closes the same toast in tab A with reason synced.',

  code: "toast('Update ready', { id: 'update', syncDismiss: true });",
  run({ button, log, create, toasterId }) {
    const sync = { enabled: true, channelName: 'war-toast-demo-dismiss' };
    const a = create({
      id: toasterId,
      bufferBeforeMount: false,
      history: { sync },
    });
    const b = create({
      id: `${toasterId}-b`,
      bufferBeforeMount: false,
      history: { sync },
    });
    button('Show in both tabs', () => {
      const first = a.show('Update ready', {
        id: 'update',
        syncDismiss: true,
        duration: 0,
      });
      b.show('Update ready', { id: 'update', syncDismiss: true, duration: 0 });
      void first.closed.then((close) => log(`tab A closed: ${close.reason}`));
    });
    button('Dismiss in tab B', () => b.dismiss('update'));
  },
});
