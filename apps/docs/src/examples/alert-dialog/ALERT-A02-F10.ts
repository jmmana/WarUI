import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoButton } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A02-F10',
  title: 'Placement',
  description: 'placement is center, top or bottom-sheet.',
  expectedBehavior: 'Each button opens in another place.',
  configure(dialog, _status, stage) {
    for (const placement of ['center', 'top', 'bottom-sheet'] as const)
      demoButton(stage, placement, () => {
        dialog.placement = placement;
        void dialog.show();
      });
  },
});
