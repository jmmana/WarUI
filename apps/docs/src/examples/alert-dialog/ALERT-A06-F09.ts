import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoButton } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A06-F09',
  title: 'Density',
  description: 'density is compact, comfortable or spacious.',
  expectedBehavior: 'Spacing changes.',
  configure(dialog, _status, stage) {
    dialog.callout = 'Check the spacing.';
    for (const density of ['compact', 'comfortable', 'spacious'] as const)
      demoButton(stage, density, () => {
        dialog.density = density;
        void dialog.show();
      });
  },
});
