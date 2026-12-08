import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A01-F03',
  title: 'Backdrop clicks are locked by default',
  description:
    'A click outside does not dismiss the dialog unless close-on-backdrop is set.',
  expectedBehavior: 'Clicking the dimmed area keeps the dialog open.',
});
