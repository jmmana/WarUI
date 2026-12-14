import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A05-F01',
  title: 'Native EyeDropper button with feature detection',
  expected:
    'The button appears only where the browser has the EyeDropper API. Choosing a color on screen sets the value and logs eyedropperPick, and openEyedropper() does the same from code.',
  controls: [check('eye', 'eyedropper', true)],
  setup(e, v, log, button) {
    e.panels = ['area', 'eyedropper'];
    e.eyedropper = Boolean(v.eye);
    for (const name of ['eyedropperPick', 'eyedropperError'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
  },
});
