import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoButton } from '../../lib/alert-dialog-demo.js';
import { warAlertDialog } from '@warlockcode/warui';

export default alertDialogExample({
  featureId: 'ALERT-A09-F03',
  title: 'Urgent preemption',
  description:
    'priority urgent interrupts the current dialog, which returns afterwards.',
  expectedBehavior: 'A security alert replaces the first prompt.',
  configure(_dialog, _status, stage) {
    demoButton(stage, 'Normal then urgent', () => {
      void warAlertDialog.confirm({ heading: 'Rate the app?' });
      setTimeout(() => {
        void warAlertDialog.confirm({
          heading: 'New sign-in detected',
          intent: 'danger',
          priority: 'urgent',
        });
      }, 1500);
    });
  },
});
