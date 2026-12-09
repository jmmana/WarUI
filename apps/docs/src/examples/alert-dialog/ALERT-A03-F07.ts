import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A03-F07',
  title: 'Delayed confirm',
  description: 'confirm-delay keeps Confirm disabled for some milliseconds.',
  expectedBehavior: 'Confirm enables after three seconds.',
  attributes: [
    ['confirm-delay', '3000'],
    ['intent', 'danger'],
  ],
});
