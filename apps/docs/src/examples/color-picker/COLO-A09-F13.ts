import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A09-F13',
  title: 'RTL slider mirroring and keyboard semantics',
  expected:
    'In RTL with mirroring on the tracks and thumbs reverse; ArrowLeft and ArrowRight follow the visual direction.',
  controls: [
    check('sliders', 'mirrorSliders', true),
    check('area', 'mirrorColorArea', false),
    choice('dir', 'dir', 'rtl', ['ltr', 'rtl']),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'alpha'];
    e.setAttribute('dir', String(v.dir));
    e.mirrorSliders = Boolean(v.sliders);
    e.mirrorColorArea = Boolean(v.area);
    e.addEventListener('valueInput', () =>
      log(`h=${Math.round(e.getColor().h)}`),
    );
  },
});
