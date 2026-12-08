import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoButton } from '../../lib/alert-dialog-demo.js';
import { warAlertDialog } from '@warlockcode/warui';

export default alertDialogExample({
  featureId: 'ALERT-A09-F06',
  title: 'Deduplication',
  description: 'Calls with the same dedupeKey share one dialog.',
  expectedBehavior: 'Five events, one prompt.',
  configure(_dialog, _status, stage) {
    demoButton(stage, 'Fire five events', () => {
      for (let i = 0; i < 5; i++)
        void warAlertDialog.confirm({
          heading: 'Connection lost',
          dedupeKey: 'offline',
        });
    });
  },
});
