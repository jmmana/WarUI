import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoButton } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A06-F08',
  title: 'Surface presets',
  description: 'surface is elevated, outlined, glass or flat.',
  expectedBehavior: 'Each button opens another surface.',
  configure(dialog, _status, stage) {
    for (const surface of ['elevated', 'outlined', 'glass', 'flat'] as const)
      demoButton(stage, surface, () => {
        dialog.surface = surface;
        void dialog.show();
      });
  },
});
