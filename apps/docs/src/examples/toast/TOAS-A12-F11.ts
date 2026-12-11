import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A12-F11',
  title: 'Storage-backed history (localStorage)',
  description: 'Keep the history across reloads.',
  expectedBehavior:
    'Entries are written to localStorage with a schema version and loaded again on the next start.',

  code: "createToaster({ history: { storage: 'local', storageKey: 'my-toasts' } });",
  run({ toast, button, log, create, toasterId }) {
    create({
      id: toasterId,
      history: {
        storage: 'local',
        storageKey: 'war-toast-demo-history',
        writeDebounceMs: 0,
      },
    });
    log(`loaded entries: ${toast.getHistory().length}`);
    button('Add entry', () => {
      toast(`Saved ${new Date().toLocaleTimeString()}`).dismiss();
      log(`entries: ${toast.getHistory().length}`);
    });
    button('Clear', () => toast.clearHistory());
  },
});
