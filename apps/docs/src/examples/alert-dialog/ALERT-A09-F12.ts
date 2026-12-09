import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { wait } from '../../lib/alert-dialog-demo.js';
import { createAlertDialogController } from '@warlockcode/warui';

export default alertDialogExample({
  featureId: 'ALERT-A09-F12',
  title: 'Headless controller',
  description:
    'createAlertDialogController() holds the state; here it drives a war-alert-dialog.',
  expectedBehavior: 'The status prints each state.',
  configure(dialog, status) {
    const controller = createAlertDialogController(() => wait(500));
    controller.subscribe((state) => {
      status.value = `open=${state.open} outcome=${state.outcome}`;
    });
    dialog.addEventListener('war-confirm', (event) => {
      event.preventDefault();
      void controller.confirm().then(() => dialog.close('confirm'));
    });
    dialog.addEventListener('war-after-open', () => controller.open());
  },
});
