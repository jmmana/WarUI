import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A01-F10',
  title: 'Panel ordering',
  expected:
    'Panel order is DOM and Tab order. Omitted panels append in default order; hidden panels are skipped. Reordering preserves focus. Preview is decorative and should not enter the Tab order.',
  controls: [
    choice('order', 'Panel order', 'default', [
      'default',
      'inputs first',
      'preview first',
    ]),
  ],
  setup(e, v, log, button) {
    e.panels = ['area', 'hue', 'alpha', 'preview', 'inputs'];
    e.panelOrder =
      v.order === 'inputs first'
        ? ['inputs', 'hue', 'area']
        : v.order === 'preview first'
          ? ['preview', 'area', 'hue']
          : [];
    button('Rotate panel order', () => {
      const order = e.panelOrder.length ? [...e.panelOrder] : [...e.panels!];
      order.push(order.shift()!);
      e.panelOrder = order;
    });
    button('Reset order', () => {
      e.panelOrder = [];
    });
    e.addEventListener('valueInput', () => log(e.currentValue));
  },
});
