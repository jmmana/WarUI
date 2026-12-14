import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A12-F14',
  title: 'Restore persistent toasts after reload',
  description: 'A persistent toast comes back after a reload.',
  expectedBehavior:
    'Persistent toasts are saved. Reload the page and the toast returns with the time it had left.',

  code: "createToaster({ restore: { storage: 'session', maxAgeMs: 3600000 } });\ntoast('Sync paused', { persistent: true, restore: true });",
  run({ toast, button, log, create, toasterId }) {
    const store = create({
      id: toasterId,
      bufferBeforeMount: false,
      restore: {
        storage: 'session',
        storageKey: 'war-toast-demo-restore',
        maxAgeMs: 3600000,
        onToastRestore: (record) => log(`restored: ${record.message}`),
      },
    });
    log(`restored ${store.restoreToasts()} toast(s) on start`);
    button('Persistent toast', () =>
      toast('Sync paused', { persistent: true, restore: true, id: 'sync' }),
    );
    button('Clear', () => toast.dismissAll());
  },
});
