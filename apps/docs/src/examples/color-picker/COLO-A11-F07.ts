import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';

export default colorpickerExample({
  id: 'COLO-A11-F07',
  title: 'Pressure-independent sub-pixel precision',
  expected:
    'Fractional pointer positions give fractional values, pressure never matters and the rounded output follows the precision.',
  controls: [numberControl('decimals', 'precision', 2, 0, 4)],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    const show = () => {
      const r = e.pointerReadout(Number(v.decimals));
      log(`raw s ${r.raw.s} | rounded s ${r.rounded.s}`);
    };
    e.addEventListener('valueInput', show);
    show();
  },
});
