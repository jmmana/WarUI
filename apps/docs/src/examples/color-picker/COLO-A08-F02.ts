import {
  bindAria,
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A08-F02',
  title: 'Alpha slider semantics with percentage value text',
  expected:
    'The opacity slider ranges 0 to 100 and reads as a percentage, with fully transparent and fully opaque at the ends. formatAlphaText overrides the text.',
  controls: [
    check('showAlpha', 'showAlpha', true),
    numberControl('alpha', 'alpha', 75, 0, 100),
    check('custom', 'formatAlphaText', false),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'alpha'];
    e.showAlpha = Boolean(v.showAlpha);
    e.value = { h: 210, s: 70, v: 80, a: Number(v.alpha) / 100 };
    e.formatAlphaText = v.custom
      ? (percent) => `${percent} of 100 solid`
      : undefined;
    bindAria(e, log, 'alpha');
  },
});
