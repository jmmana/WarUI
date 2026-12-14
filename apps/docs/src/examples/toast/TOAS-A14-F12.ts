import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A14-F12',
  title: 'Sensitive toasts and in-memory-only history',
  description: 'Sensitive toasts are never written to storage.',
  expectedBehavior:
    'The sensitive entry is in the history but is missing from localStorage; clearing the history removes it.',

  code: "toast('Code 482913', { sensitive: true });\ncreateToaster({ history: { storage: 'local' } });",
  run({ toast, button, log, create, toasterId }) {
    create({
      id: toasterId,
      history: {
        storage: 'local',
        storageKey: 'war-toast-demo-sensitive',
        writeDebounceMs: 0,
      },
    });
    button('Show sensitive and normal', () => {
      toast('Verification code 482913', { sensitive: true }).dismiss();
      toast('Profile saved').dismiss();
      const stored = JSON.parse(
        localStorage.getItem('war-toast-demo-sensitive') ?? '{"entries":[]}',
      ) as { entries: { message: string }[] };
      log(
        `in memory: ${toast.getHistory().length}, in storage: ${stored.entries.length}`,
      );
    });
    button('Clear history', () => log(`cleared ${toast.clearHistory()}`));
  },
});
