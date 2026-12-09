import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { wait } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A05-F09',
  title: 'Announcements',
  description: 'Busy text uses role=status and failures role=alert.',
  expectedBehavior: 'Confirm announces progress, then the error.',
  configure(dialog) {
    dialog.confirmAction = async () => {
      await wait(1000);
      throw new Error('The server is unreachable.');
    };
  },
});
