import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoElement } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A08-F05',
  title: 'Web Animations entrance and exit',
  description:
    'animationDuration animates opacity and transform in and out, and always finishes.',
  expectedBehavior:
    'The dialog animates both ways; with reduced motion it is instant.',
  attributes: [
    ['motion-preset', 'scale'],
    ['animation-duration', '300'],
  ],
  configure(dialog, status, stage) {
    for (const preset of ['scale', 'slide-up', 'fade', 'none'] as const)
      demoElement(stage, 'button', preset, { type: 'button' }).addEventListener(
        'click',
        () => {
          dialog.motionPreset = preset;
          void dialog.show();
        },
      );
    dialog.addEventListener('war-after-close', () => {
      status.value = 'Exit finished';
    });
  },
});
