import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoButton } from '../../lib/alert-dialog-demo.js';
import { warAlertDialog, setWarAlertDialogDefaults } from '@warlockcode/warui';

export default alertDialogExample({
  featureId: 'ALERT-A07-F12',
  title: 'Global defaults',
  description:
    'setWarAlertDialogDefaults() applies to dialogs created afterwards.',
  expectedBehavior: 'The new dialog uses stacked buttons.',
  configure(_dialog, _status, stage) {
    demoButton(stage, 'Create with defaults', () => {
      setWarAlertDialogDefaults({ buttonOrder: 'stacked', locale: 'fr' });
      void warAlertDialog.confirm({ heading: 'Valeurs globales' });
      setWarAlertDialogDefaults();
    });
  },
});
