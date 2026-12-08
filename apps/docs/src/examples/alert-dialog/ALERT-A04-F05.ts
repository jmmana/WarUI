import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A04-F05',
  title: 'PIN step-up',
  description: 'prompt-type is password or pin; a PIN accepts digits only.',
  expectedBehavior: 'Letters are discarded.',
  attributes: [
    ['prompt-label', 'Enter your PIN'],
    ['prompt-type', 'pin'],
  ],
});
