import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoButton } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A03-F05',
  title: 'Button order',
  description: 'button-order is end, start, split or stacked.',
  expectedBehavior: 'Each button opens another layout.',
  configure(dialog, _status, stage) {
    for (const order of ['end', 'start', 'split', 'stacked'] as const)
      demoButton(stage, order, () => {
        dialog.buttonOrder = order;
        void dialog.show();
      });
  },
});
