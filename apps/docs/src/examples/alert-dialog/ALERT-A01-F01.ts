import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoButton } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A01-F01',
  title: 'Uncontrolled trigger',
  description:
    'trigger is a selector: clicking a match opens the dialog without host code.',
  expectedBehavior: 'The second button opens the dialog by itself.',
  configure(dialog, _status, stage) {
    demoButton(stage, 'Open through trigger', () => undefined).className =
      'ad-trigger';
    dialog.trigger = '.ad-trigger';
  },
});
