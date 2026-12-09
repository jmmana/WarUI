import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoElement } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A03-F09',
  title: 'Disabled actions',
  description: 'confirm-disabled and cancel-disabled bind validation state.',
  expectedBehavior: 'The checkbox enables Confirm.',
  attributes: [['confirm-disabled', true]],
  configure(dialog) {
    const box = demoElement(dialog, 'input', '', {
      type: 'checkbox',
      'aria-label': 'Form is valid',
    });
    box.addEventListener('change', () => {
      dialog.confirmDisabled = !box.checked;
    });
    dialog.append(' Form is valid');
  },
});
