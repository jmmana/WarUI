import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A01-F18',
  title: 'Dismiss reasons and close result',
  description: 'Know why a toast closed, for example to undo.',
  expectedBehavior: 'Undo logs reason action; the close button logs user.',

  code: "const handle = toast('Deleted', { action: { id: 'undo', label: 'Undo' } });\nconst { reason, data } = await handle.closed;",
  run({ toast, button, log }) {
    button('Delete item', () => {
      const handle = toast('Item deleted', {
        action: { id: 'undo', label: 'Undo' },
      });
      void handle.closed.then(({ reason, data }) =>
        log(`${reason} ${JSON.stringify(data ?? '')}`),
      );
    });
  },
});
