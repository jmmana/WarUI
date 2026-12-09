import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A04-F01',
  title: 'Type to confirm',
  description: 'confirm-text must be typed exactly before Confirm works.',
  expectedBehavior: 'Type acme/api to enable Confirm.',
  attributes: [
    ['intent', 'danger'],
    ['confirm-text', 'acme/api'],
  ],
});
