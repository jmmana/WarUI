import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A04-F20',
  title: 'Custom swatch rendering slot',
  expected:
    'The template receives the color, label, index, selected and focused state and the palette id, and re-renders when they change. Content that throws falls back to the default swatch, and interactive controls inside the template trigger a developer warning.',
  controls: [check('tpl', 'swatchTemplate', true)],
  setup(e, v, log, button) {
    e.panels = ['swatches'];
    e.swatches = [0, 40, 80, 150, 200, 250, 290, 330].map((h, i) => ({
      color: { h, s: 70, v: 85 },
      label: `Shade ${i + 1}`,
    }));
    e.swatchColumns = 4;
    e.swatchTemplate = v.tpl
      ? (ctx) => (ctx.selected ? 'on' : String(ctx.index + 1))
      : undefined;
  },
});
