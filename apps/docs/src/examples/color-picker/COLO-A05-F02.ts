import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A05-F02',
  title: 'EyeDropper fallback strategies',
  expected:
    'Without the native API the picker hides the control, shows a message, or lets the user click a supplied image to sample a pixel.',
  controls: [
    choice('fallback', 'eyedropperFallback', 'message', [
      'hide',
      'message',
      'source',
    ]),
  ],
  setup(e, v, log, button) {
    e.panels = ['area', 'eyedropper'];
    e.eyedropper = true;
    e.eyedropperFallback = v.fallback as typeof e.eyedropperFallback;
    e.eyedropperUnsupportedText = 'Your browser has no eyedropper.';
    for (const name of ['eyedropperPick', 'eyedropperStart'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
  },
});
