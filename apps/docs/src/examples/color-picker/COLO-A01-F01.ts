import { colorpickerExample } from '../../lib/color-picker-example.js';

export default colorpickerExample({
  id: 'COLO-A01-F01',
  title: 'Inline saturation and hue',
  expected:
    'Drag in the area to change saturation/value; hue preserves its thumb position. Reset restores the initial value.',
  controls: [
    { name: 'defaultValue', label: 'Initial color', type: 'text', default: '' },
  ],
  setup(e, v, log, button) {
    e.defaultValue = String(v.defaultValue) || { h: 215, s: 76, v: 96 };
    button('Reset', () => {
      e.value = e.defaultValue;
      void e.updateComplete.then(() => {
        e.value = undefined;
      });
    });
    e.addEventListener('valueInput', () => log(e.currentValue));
  },
});
