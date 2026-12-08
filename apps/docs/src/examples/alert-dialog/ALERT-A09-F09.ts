import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoButton } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A09-F09',
  title: 'Remembered choice',
  description:
    'remember-key stores a ticked choice; show() then confirms without opening.',
  expectedBehavior: 'Tick, confirm and open again.',
  attributes: [
    ['remember-label', 'Do not ask again'],
    ['remember-key', 'warui-demo-skip'],
  ],
  configure(_dialog, _status, stage) {
    demoButton(stage, 'Forget choice', () => {
      localStorage.removeItem('warui-demo-skip');
    });
  },
});
