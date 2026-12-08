import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { wait } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A08-F02',
  title: 'Double-submit guard',
  description: 'A running confirmation ignores further clicks.',
  expectedBehavior: 'Click Confirm repeatedly; the count stays one.',
  configure(dialog, _status, stage) {
    let runs = 0;
    dialog.confirmAction = async () => {
      stage.textContent = `Requests: ${++runs}`;
      await wait(1500);
    };
  },
});
