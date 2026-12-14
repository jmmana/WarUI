import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A05-F03',
  title: 'EyeDropper lifecycle: cancel, abort and errors',
  expected:
    'Starting logs eyedropperStart, Escape logs eyedropperCancel, a failure logs eyedropperError and an AbortSignal cancels an open pick. eyedropperActive is true while it runs.',
  controls: [check('eye', 'eyedropper', true)],
  setup(e, v, log, button) {
    e.panels = ['area', 'eyedropper'];
    e.eyedropper = true;
    for (const name of [
      'eyedropperStart',
      'eyedropperCancel',
      'eyedropperError',
      'eyedropperPick',
    ])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
    const controller = new AbortController();
    button('Open with abort in 2 s', () => {
      void e.openEyedropper({ signal: controller.signal });
      setTimeout(() => controller.abort(), 2000);
    });
  },
});
