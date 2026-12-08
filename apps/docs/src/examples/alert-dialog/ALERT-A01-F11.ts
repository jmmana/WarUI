import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoButton } from '../../lib/alert-dialog-demo.js';
import { warAlertDialog } from '@warlockcode/warui';

export default alertDialogExample({
  featureId: 'ALERT-A01-F11',
  title: 'Stacked dialogs',
  description:
    'A dialog opened over another sits on top; closing it returns to the first.',
  expectedBehavior: 'Open, then ask a second question.',
  configure(dialog) {
    demoButton(dialog, 'Ask a second question', () => {
      void warAlertDialog.confirm({
        heading: 'Are you really sure?',
        queueMode: 'stack',
      });
    });
  },
});
