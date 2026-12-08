import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoButton, wait } from '../../lib/alert-dialog-demo.js';
import { createAlertDialogDriver } from '@warlockcode/warui';

export default alertDialogExample({
  featureId: 'ALERT-A08-F07',
  title: 'Test driver',
  description:
    'createAlertDialogDriver() opens, types and confirms like a user.',
  expectedBehavior: 'Run the script and read the status.',
  attributes: [['confirm-text', 'go']],
  configure(dialog, status, stage) {
    demoButton(stage, 'Run driver script', () => {
      const driver = createAlertDialogDriver(dialog);
      void (async () => {
        await driver.open();
        await driver.type('go');
        await wait(500);
        await driver.confirm();
        status.value = `Driver finished: ${driver.state()}`;
      })();
    });
  },
});
