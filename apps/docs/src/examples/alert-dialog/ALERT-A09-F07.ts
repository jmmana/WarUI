import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A09-F07',
  title: 'Default outcome',
  description: 'auto-close-action decides what the countdown does.',
  expectedBehavior: 'After four seconds it confirms.',
  attributes: [
    ['auto-close-ms', '4000'],
    ['auto-close-action', 'confirm'],
  ],
});
