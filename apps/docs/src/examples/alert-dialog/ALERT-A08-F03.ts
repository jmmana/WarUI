import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoButton } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A08-F03',
  title: 'Cleanup',
  description:
    'Closing or removing an open dialog restores scrolling and focus.',
  expectedBehavior: 'Remove it while open; the page scrolls again.',
  configure(dialog, status, stage) {
    demoButton(dialog, 'Remove element now', () => {
      dialog.remove();
      dialog.open = false;
      stage.before(dialog);
      status.value = 'Removed while open';
    });
  },
});
