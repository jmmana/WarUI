import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoElement } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A04-F10',
  title: 'Slotted form validation',
  description: 'Forms inside the dialog must be valid before Confirm.',
  expectedBehavior: 'Leave the field empty and press Confirm.',
  configure(dialog) {
    const form = demoElement(dialog, 'form');
    demoElement(form, 'input', '', {
      required: '',
      'aria-label': 'Reason',
      placeholder: 'Reason',
    });
  },
});
