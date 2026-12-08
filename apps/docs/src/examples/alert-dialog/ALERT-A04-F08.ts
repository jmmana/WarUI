import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A04-F08',
  title: 'Hold to confirm',
  description: 'hold-ms requires Confirm to be held with pointer or keyboard.',
  expectedBehavior: 'A short click does nothing; hold for 1.5 s.',
  attributes: [
    ['hold-ms', '1500'],
    ['intent', 'danger'],
  ],
});
