import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';

export default colorpickerExample({
  id: 'COLO-A14-F06',
  title: 'Testing helpers drive the picker by role',
  expected:
    'Reading hex and hue from the picker after programmatic changes mirrors what a test helper does.',
  controls: [numberControl('hue', 'hue', 200)],
  setup(e, v, log) {
    e.value = `hsv(${Number(v.hue)}, 60%, 80%)`;
    void e.updateComplete.then(() => log(`value ${e.currentValue}`));
  },
});
