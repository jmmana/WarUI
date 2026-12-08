import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A05-F01',
  title: 'Alert dialog semantics',
  description: 'role="alertdialog", aria-modal, a label and a description.',
  expectedBehavior:
    'A screen reader announces the title and the description on open.',
});
