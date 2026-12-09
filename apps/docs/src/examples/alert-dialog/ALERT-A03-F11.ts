import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { wait } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A03-F11',
  title: 'Multi-step progress',
  description: 'confirmAction receives progress(value, label).',
  expectedBehavior: 'Confirm shows a progress bar through three steps.',
  configure(dialog) {
    dialog.confirmAction = async ({ progress }) => {
      for (let step = 1; step <= 3; step++) {
        progress(step / 3, `Step ${step} of 3`);
        await wait(700);
      }
    };
  },
});
