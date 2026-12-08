import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoElement } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A07-F08',
  title: 'Form integration',
  description: 'form="id" validates that form and submits it on Confirm.',
  expectedBehavior: 'Fill the field, open and confirm.',
  attributes: [['form', 'ad-form']],
  configure(_dialog, status, stage) {
    const form = demoElement(stage, 'form', '', { id: 'ad-form' });
    demoElement(form, 'input', '', {
      required: '',
      'aria-label': 'Invoice number',
      placeholder: 'Invoice number',
    });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      status.value = 'Form submitted';
    });
  },
});
