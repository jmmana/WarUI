import { createCellRendererBridge } from '@warlockcode/warui';
import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A13-F14',
  title: 'WarGrid cell renderer',
  expected:
    'Swatches are plain recyclable DOM with no picker instances; invalid values render an error marker without throwing.',
  controls: [
    choice('format', 'label format', 'hex', ['hex', 'rgb', 'hsl', 'oklch']),
    check('label', 'show label', true),
    choice('shape', 'swatch shape', 'square', ['square', 'circle']),
  ],
  setup(e, v, log, button) {
    e.panels = ['area'];
    const renderer = createCellRendererBridge({
      format: v.format as 'hex',
      showLabel: Boolean(v.label),
      shape: v.shape as 'square' | 'circle',
      emptyText: 'none',
    });
    const cell = renderer.render('hsl(210, 60%, 50%)');
    e.after(cell);
    button('Invalid value', () => renderer.render('nonsense', cell));
    button('Empty value', () => renderer.render('', cell));
    button('Valid value', () => renderer.render('hsl(30, 80%, 50%)', cell));
    log(
      `picker instances in cell: ${cell.querySelectorAll('war-color-picker').length}`,
    );
  },
});
