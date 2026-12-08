import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A04-F11',
  title: 'No accidental Enter',
  description: 'prevent-enter-confirm stops Enter from confirming.',
  expectedBehavior: 'Enter does nothing; click still works.',
  attributes: [
    ['prevent-enter-confirm', true],
    ['initial-focus', 'confirm'],
  ],
});
