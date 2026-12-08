import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { wait } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A08-F04',
  title: 'Error recovery',
  description:
    'A rejected confirmAction keeps the dialog open with error-message; Confirm retries.',
  expectedBehavior: 'The first try fails, the second works.',
  attributes: [['error-message', 'Delete failed. Try again.']],
  configure(dialog) {
    let tries = 0;
    dialog.confirmAction = async () => {
      await wait(600);
      if (tries++ % 2 === 0) throw new Error('503');
    };
  },
});
