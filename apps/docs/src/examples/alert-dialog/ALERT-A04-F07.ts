import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A04-F07',
  title: 'Do not ask again',
  description: 'remember-label adds a box and the result reports remember.',
  expectedBehavior: 'The receipt says whether it was ticked.',
  attributes: [['remember-label', 'Do not ask me again']],
  configure(dialog, _status, stage) {
    dialog.afterConfirmAction = ({ remember }) => {
      stage.textContent = `remember: ${String(remember)}`;
    };
  },
});
