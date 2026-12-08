import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A04-F03',
  title: 'Acknowledgement',
  description: 'require-checkbox must be ticked.',
  expectedBehavior: 'Tick the box to enable Confirm.',
  attributes: [['require-checkbox', 'I understand this is permanent']],
});
