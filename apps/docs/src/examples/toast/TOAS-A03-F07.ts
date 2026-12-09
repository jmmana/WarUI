import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A03-F07',
  title: 'Undo Pattern with Deferred Commit',
  description: 'Commit a delete only when the undo window ends.',
  expectedBehavior:
    'Undo restores the item. If the toast closes any other way the delete is committed.',
  code: "const handle = toast('Item deleted', { action: { id: 'undo', label: 'Undo', onClick: () => 'undo' } });\nhandle.closed.then(({ reason }) => reason === 'undo' ? restore() : commit());",
  run({ toast, button, log }) {
    let items = 3;
    button('Delete item', () => {
      items--;
      log(`items: ${items}`);
      void toast('Item deleted', {
        duration: 5000,
        action: { id: 'undo', label: 'Undo', onClick: () => 'undo' },
      }).closed.then(({ reason }) => {
        if (reason === 'undo') items++;
        log(reason === 'undo' ? `onUndo, items: ${items}` : 'onCommit');
      });
    });
  },
});
