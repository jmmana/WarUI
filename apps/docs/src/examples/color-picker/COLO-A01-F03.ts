import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A01-F03',
  title: 'Optional opacity',
  expected:
    'Alpha uses a decorative checkerboard and snaps by alphaStep. Hiding alpha commits an opaque value. Hex carries opacity in eight digits.',
  controls: [
    check('alpha', 'Show alpha', true),
    choice('step', 'Alpha step', '0.05', ['0.01', '0.05', '0.1']),
    choice('format', 'Format', 'hex', ['hex', 'rgb', 'hsl', 'hsv']),
  ],
  setup(e, v, log, button) {
    e.showAlpha = Boolean(v.alpha);
    e.alphaStep = Number(v.step);
    e.format = v.format as typeof e.format;
    e.defaultValue = { h: 215, s: 76, v: 96, a: 0.6 };
    e.panels = [
      'area',
      'hue',
      ...(e.showAlpha ? ['alpha' as const] : []),
      'preview',
    ];
    button('Toggle alpha at runtime', () => {
      e.showAlpha = !e.showAlpha;
      e.panels = undefined;
    });
    e.addEventListener('valueInput', () => log(e.currentValue));
  },
});
