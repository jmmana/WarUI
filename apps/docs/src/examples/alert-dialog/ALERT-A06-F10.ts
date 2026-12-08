import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A06-F10',
  title: 'Header styles',
  description: 'header-style is accent, tint or none.',
  expectedBehavior: 'The header takes a tint.',
  attributes: [
    ['header-style', 'tint'],
    ['intent', 'danger'],
  ],
});
