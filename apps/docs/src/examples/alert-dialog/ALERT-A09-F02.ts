import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoButton } from '../../lib/alert-dialog-demo.js';
import { warAlertDialog } from '@warlockcode/warui';

export default alertDialogExample({
  featureId: 'ALERT-A09-F02',
  title: 'FIFO queue',
  description: 'Queued dialogs show one after another.',
  expectedBehavior: 'Three prompts appear in turn.',
  configure(_dialog, _status, stage) {
    demoButton(stage, 'Queue three', () => {
      for (const n of [1, 2, 3])
        void warAlertDialog.confirm({ heading: `Prompt ${n} of 3` });
    });
  },
});
