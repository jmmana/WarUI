import {
  renderStaticSwatches,
  upgradeStaticSwatches,
} from '@warlockcode/warui';
import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A12-F15',
  title: 'Zero-JS static swatch display mode',
  expected:
    'Static swatches are one node each and carry no listeners; upgradeOn click turns a single cell into an editor.',
  controls: [
    numberControl('rows', 'rows', 100, 10, 10000),
    choice('upgrade', 'upgradeOn', 'click', ['none', 'focus', 'click']),
    check('alpha', 'show alpha checkerboard'),
  ],
  setup(e, v, log) {
    e.panels = ['area'];
    const values = Array.from(
      { length: Number(v.rows) },
      (_, i) => `hsl(${i % 360}, 60%, 50%)`,
    );
    const t0 = performance.now();
    const table = renderStaticSwatches(values, { alpha: Boolean(v.alpha) });
    const box = e.ownerDocument.createElement('div');
    box.innerHTML = table.html;
    e.after(box);
    upgradeStaticSwatches(box, {
      upgradeOn: v.upgrade as 'none' | 'focus' | 'click',
      onUpgrade: (d) => log(`upgraded cell ${d.index}`),
    });
    log(
      `${values.length} swatches, ${table.nodesPerSwatch} node each, ${Math.round(performance.now() - t0)} ms`,
    );
  },
});
