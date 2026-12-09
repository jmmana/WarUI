import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoButton } from '../../lib/alert-dialog-demo.js';
import { warAlertDialog } from '@warlockcode/warui';

export default alertDialogExample({
  featureId: 'ALERT-A04-F12',
  title: 'Session timeout',
  description:
    'warAlertDialog.sessionTimeout() counts down and offers Extend Session.',
  expectedBehavior: 'The status shows the outcome.',
  configure(_dialog, status, stage) {
    demoButton(stage, 'Simulate expiry', () => {
      void warAlertDialog.sessionTimeout(15).then((extended) => {
        status.value = extended ? 'Session extended' : 'Signed out';
      });
    });
  },
});
