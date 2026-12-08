import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A02-F03',
  title: 'Title, subtitle and body',
  description:
    'Heading, subtitle, description and slotted content form the dialog text.',
  expectedBehavior: 'The dialog shows all four parts.',
  attributes: [['subtitle', 'Project Atlas']],
  configure(dialog) {
    dialog.append('Three members will lose access.');
  },
});
