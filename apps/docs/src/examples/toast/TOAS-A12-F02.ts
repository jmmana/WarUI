import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A12-F02',
  title: 'History entry schema with dismissal reason',
  description: 'Every entry says why the toast closed.',
  expectedBehavior:
    'Entries carry id, text, type, reason, times, read state and a schema version.',

  code: "toast.getHistory()[0]; // { reason: 'user', schemaVersion: 1, ... }",
  run({ toast, button, log, create, toasterId }) {
    create({ id: toasterId, history: true });
    for (const reason of ['user', 'action', 'timeout', 'swipe'])
      button(reason, () => {
        toast('Closed by ' + reason).dismiss({ reason });
        const [entry] = toast.getHistory();
        log(`${entry?.reason} v${entry?.schemaVersion} read=${entry?.read}`);
      });
    button('api', () => {
      toast('Closed by code').dismiss();
      log(`reason: ${toast.getHistory()[0]?.reason}`);
    });
  },
});
