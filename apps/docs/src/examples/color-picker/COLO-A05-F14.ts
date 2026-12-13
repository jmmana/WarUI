import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A05-F14',
  title: 'Triadic and tetradic harmonies',
  expected:
    'Triadic gives two colors 120 degrees apart. Tetradic gives a square or a rectangle with an offset.',
  controls: [
    choice('variant', 'tetradicVariant', 'square', ['square', 'rectangle']),
    numberControl('offset', 'tetradicOffset', 60, 10, 120),
  ],
  setup(e, v, log, button) {
    e.panels = ['area', 'insights'];
    e.defaultValue = { h: 215, s: 70, v: 60 };
    e.harmonies = ['triadic', 'tetradic'];
    e.tetradicVariant = v.variant as typeof e.tetradicVariant;
    e.tetradicOffset = Number(v.offset);
    for (const name of ['harmonySelect'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
  },
});
