import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoButton } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A07-F01',
  title: 'Plain JavaScript API',
  description: 'show() resolves with the result and close() ends it from code.',
  expectedBehavior: 'The status shows the resolved reason.',
  configure(dialog, status, stage) {
    demoButton(stage, 'await show()', () => {
      void dialog.show().then((result) => {
        status.value = `show() resolved: ${result.reason}`;
      });
    });
  },
});
