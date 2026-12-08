import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoButton } from '../../lib/alert-dialog-demo.js';
import { warAlertDialog } from '@warlockcode/warui';

export default alertDialogExample({
  featureId: 'ALERT-A09-F04',
  title: 'Top-layer stack',
  description: 'queueMode stack opens over the current dialog.',
  expectedBehavior: 'Two dialogs are stacked.',
  configure(_dialog, _status, stage) {
    demoButton(stage, 'Stack two', () => {
      for (const heading of ['Underneath', 'On top'])
        void warAlertDialog.confirm({ heading, queueMode: 'stack' });
    });
  },
});
