import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A05-F10',
  title: 'Touch targets',
  description: 'Buttons, fields and checkboxes rows are at least 44px.',
  expectedBehavior: 'Every control is easy to tap.',
  attributes: [
    ['require-checkbox', 'I agree'],
    ['confirm-text', 'yes'],
  ],
});
