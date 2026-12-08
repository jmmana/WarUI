import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A03-F01',
  title: 'Confirm and cancel actions',
  description: 'Labels and variants of both actions are configurable.',
  expectedBehavior: 'The buttons read Delete and Keep.',
  attributes: [
    ['intent', 'danger'],
    ['confirm-label', 'Delete'],
    ['cancel-label', 'Keep'],
    ['cancel-variant', 'ghost'],
  ],
});
