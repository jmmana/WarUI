import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A04-F17',
  title: 'Shade-scale matrix layout',
  expected:
    'The matrix uses grid semantics with row and column headers. Missing shades are empty, non-focusable placeholders, the tooltip label is the hue and shade, and arrow keys skip the gaps.',
  controls: [
    choice('orientation', 'matrixOrientation', 'hues-rows', [
      'hues-rows',
      'hues-columns',
    ]),
    check('headers', 'showScaleHeaders', true),
  ],
  setup(e, v, log, button) {
    e.panels = ['swatches'];
    e.swatches = [];
    const shade = (h: number, l: number) => ({ h, s: 60, v: l });
    e.palettes = [
      {
        id: 'scale',
        name: 'Scale',
        scale: {
          red: { 100: shade(0, 95), 500: shade(0, 70), 900: shade(0, 35) },
          green: { 100: shade(120, 95), 900: shade(120, 35) },
          blue: {
            100: shade(220, 95),
            500: shade(220, 70),
            900: shade(220, 35),
          },
        },
      },
    ];
    e.paletteDisplay = 'matrix';
    e.matrixOrientation = v.orientation as typeof e.matrixOrientation;
    e.showScaleHeaders = Boolean(v.headers);
    e.addEventListener('swatchSelect', (event) =>
      log(`swatchSelect ${JSON.stringify((event as CustomEvent).detail)}`),
    );
  },
});
