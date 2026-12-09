import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoButton } from '../../lib/alert-dialog-demo.js';
import { warAlertDialog } from '@warlockcode/warui';

export default alertDialogExample({
  featureId: 'ALERT-A01-F05',
  title: 'Promise-based confirm',
  description:
    'warAlertDialog.confirm() creates a dialog and resolves true or false.',
  expectedBehavior: 'The status shows the resolved value.',
  configure(_dialog, status, stage) {
    demoButton(stage, 'Ask with a promise', () => {
      void warAlertDialog
        .confirm({ heading: 'Publish now?' })
        .then((answer) => (status.value = `Resolved ${String(answer)}`));
    });
  },
});
