import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A02-F07',
  title: 'Callout box',
  description: 'callout renders a note inside the body.',
  expectedBehavior: 'A highlighted note is shown.',
  attributes: [
    ['intent', 'warning'],
    ['callout', 'Backups older than 30 days are removed too.'],
  ],
});
