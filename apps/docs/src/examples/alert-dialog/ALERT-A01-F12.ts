import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A01-F12',
  title: 'Auto-dismiss countdown',
  description:
    'auto-close-ms closes the dialog by itself; hovering or focusing inside after opening pauses it.',
  expectedBehavior: 'Wait five seconds, or hover to pause.',
  attributes: [['auto-close-ms', '5000']],
});
