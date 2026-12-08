import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A01-F02',
  title: 'Controlled open state',
  description:
    'The open property and the war-open-change event keep the app and the dialog in sync.',
  expectedBehavior: 'Open the dialog and cancel; the status shows the reason.',
});
