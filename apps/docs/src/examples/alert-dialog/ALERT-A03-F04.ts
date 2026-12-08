import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A03-F04',
  title: 'Initial focus policy',
  description:
    'auto focuses Cancel for risky intents; other values choose the target.',
  expectedBehavior: 'Opening focuses Cancel.',
  attributes: [
    ['intent', 'danger'],
    ['initial-focus', 'auto'],
  ],
});
