import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoButton, demoElement } from '../../lib/alert-dialog-demo.js';
import { createRouterGuard } from '@warlockcode/warui';

export default alertDialogExample({
  featureId: 'ALERT-A09-F05',
  title: 'Router guard',
  description: 'createRouterGuard() asks only when there are unsaved changes.',
  expectedBehavior: 'Tick dirty, then navigate.',
  configure(_dialog, status, stage) {
    const dirty = demoElement(stage, 'input', '', {
      type: 'checkbox',
      'aria-label': 'Unsaved changes',
    });
    stage.append(' Unsaved changes ');
    const guard = createRouterGuard(() => dirty.checked);
    demoButton(stage, 'Navigate', () => {
      void guard().then((leave) => {
        status.value = leave ? 'Navigated' : 'Stayed';
      });
    });
  },
});
