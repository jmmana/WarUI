import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoButton } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A01-F10',
  title: 'Motion presets',
  description: 'motion-preset is scale, fade, slide-up or none.',
  expectedBehavior: 'Each button opens with its animation.',
  configure(dialog, _status, stage) {
    for (const preset of ['scale', 'fade', 'slide-up', 'none'] as const)
      demoButton(stage, preset, () => {
        dialog.motionPreset = preset;
        void dialog.show();
      });
  },
});
