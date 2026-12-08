import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A02-F01',
  title: 'Semantic intents',
  description: 'Neutral, info, success, warning and danger change the accent.',
  expectedBehavior:
    'Choosing an intent button opens the dialog with that accent.',
  configure(dialog) {
    for (const intent of [
      'neutral',
      'info',
      'success',
      'warning',
      'danger',
    ] as const) {
      const button = dialog.ownerDocument.createElement('button');
      button.type = 'button';
      button.textContent = intent;
      button.addEventListener('click', () => {
        dialog.intent = intent;
        dialog.open = true;
      });
      queueMicrotask(() => dialog.before(button));
    }
  },
});
