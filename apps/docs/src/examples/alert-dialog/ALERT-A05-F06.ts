import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A05-F06',
  title: 'Focus outlines',
  description: 'Controls draw a 3px focus-visible outline.',
  expectedBehavior: 'Tab through the dialog.',
  attributes: [
    ['show-close-button', true],
    ['require-checkbox', 'I agree'],
  ],
});
