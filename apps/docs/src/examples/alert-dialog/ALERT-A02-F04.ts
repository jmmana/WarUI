import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A02-F04',
  title: 'Close button',
  description: 'show-close-button adds a close control to the header.',
  expectedBehavior: 'The status reads close-button.',
  attributes: [['show-close-button', true]],
});
