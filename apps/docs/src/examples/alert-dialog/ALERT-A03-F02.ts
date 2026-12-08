import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A03-F02',
  title: 'Asynchronous confirmation',
  description:
    'confirmAction locks the dialog and shows a spinner until its promise settles.',
  expectedBehavior: 'Confirm shows a spinner, then the dialog closes.',
  configure(dialog) {
    dialog.confirmAction = () =>
      new Promise<void>((resolve) => setTimeout(resolve, 1500));
  },
});
