import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A03-F12',
  title: 'After confirm chaining',
  description:
    'afterConfirmAction and war-after-confirm run once the dialog closed.',
  expectedBehavior: 'A receipt appears under the button.',
  configure(dialog, _status, stage) {
    dialog.afterConfirmAction = (result) => {
      stage.textContent = `Receipt: ${result.reason} at ${new Date().toLocaleTimeString()}`;
    };
  },
});
