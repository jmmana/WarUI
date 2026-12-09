import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A05-F02',
  title: 'Focus trap',
  description:
    'Tab and Shift+Tab cycle inside the dialog, including slotted controls.',
  expectedBehavior: 'Focus never leaves the dialog while it is open.',
  configure(dialog) {
    const input = dialog.ownerDocument.createElement('input');
    input.setAttribute('aria-label', 'Reason');
    dialog.append(input);
  },
});
