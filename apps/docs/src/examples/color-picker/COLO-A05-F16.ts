import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A05-F16',
  title: 'Tints, shades and tones scales',
  expected:
    'Tints mix with white, shades with black and tones with grey, in the chosen number of steps and mixing space. Clicking a step selects it and Copy puts the scale on the clipboard.',
  controls: [
    numberControl('steps', 'scaleSteps', 5, 2, 9),
    choice('space', 'scaleMixSpace', 'oklab', ['srgb', 'oklab']),
  ],
  setup(e, v, log, button) {
    e.panels = ['area', 'insights'];
    e.defaultValue = { h: 215, s: 70, v: 60 };
    e.colorScales = ['tints', 'shades', 'tones'];
    e.scaleSteps = Number(v.steps);
    e.scaleMixSpace = v.space as typeof e.scaleMixSpace;
    for (const name of ['scaleSelect', 'copy'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
  },
});
