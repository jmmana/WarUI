import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A04-F16',
  title: 'Action-Aware Duration Policy',
  description: 'Give toasts with actions more time or keep them open.',
  expectedBehavior:
    'persistent keeps it open, extend adds 5 seconds, none uses the normal duration.',
  code: '<war-toaster action-duration="extend"></war-toaster>',
  run({ toast, store, button, log }) {
    for (const actionDuration of ['persistent', 'extend', 'none'] as const)
      button(actionDuration, () => {
        store.configure({ actionDuration });
        const { id } = toast(actionDuration, {
          action: { id: 'ok', label: 'OK' },
        });
        log(
          `${actionDuration}: ${store.find((t) => t.id === id)?.duration} ms`,
        );
      });
  },
});
