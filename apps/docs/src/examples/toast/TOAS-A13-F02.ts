import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A13-F02',
  title: 'Typed event payloads',
  description: 'Listeners get a typed event for every lifecycle step.',
  expectedBehavior:
    'The log shows typed visible, action and dismissed events, each with its payload.',

  code: "toast.on('visible', (event) => event.snapshot.id);\ntoast.onAction((event) => event.actionId);\ntoast.onDismissed((event) => event.reason);\ntoast.once('removed', () => {});",
  run({ toast, button, log }) {
    toast.on('visible', (event) => log(`visible ${event.id}`));
    toast.onAction((event) => log(`action ${event.actionId}`));
    toast.onDismissed((event) => log(`dismissed: ${event.reason}`));
    button('Show with action', () =>
      toast('Typed events', { actions: [{ id: 'undo', label: 'Undo' }] }),
    );
  },
});
