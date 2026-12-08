import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoButton } from '../../lib/alert-dialog-demo.js';
import { warAlertDialog } from '@warlockcode/warui';

export default alertDialogExample({
  featureId: 'ALERT-A09-F01',
  title: 'Imperative API',
  description: 'warAlertDialog.alert(), confirm() and prompt().',
  expectedBehavior: 'The status shows each result.',
  configure(_dialog, status, stage) {
    demoButton(stage, 'alert()', () => {
      void warAlertDialog
        .alert({ heading: 'Saved' })
        .then(() => (status.value = 'alert done'));
    });
    demoButton(stage, 'confirm()', () => {
      void warAlertDialog
        .confirm({ heading: 'Continue?' })
        .then((ok) => (status.value = String(ok)));
    });
    demoButton(stage, 'prompt()', () => {
      void warAlertDialog
        .prompt({ heading: 'Your name' })
        .then((name) => (status.value = String(name)));
    });
  },
});
