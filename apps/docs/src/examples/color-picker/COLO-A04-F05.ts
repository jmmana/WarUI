import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A04-F05',
  title: 'Selected-state indicator with auto contrast',
  expected:
    'The selected swatch shows a mark in whichever color of the contrast pair reads better on it. Translucent swatches show a checkerboard, and a tie keeps the first color of the pair.',
  controls: [
    choice('indicator', 'selectedIndicator', 'check', [
      'check',
      'ring',
      'none',
    ]),
    check('checker', 'showCheckerboard', true),
  ],
  setup(e, v, log, button) {
    e.panels = ['swatches'];
    e.swatches = [0, 40, 80, 150, 200, 250, 290, 330].map((h, i) => ({
      color: { h, s: 70, v: 85 },
      label: `Swatch ${i + 1}`,
    }));
    e.swatchColumns = 4;
    e.swatches = [
      ...(e.swatches ?? []),
      { color: { h: 0, s: 0, v: 100, a: 0.3 } },
    ];
    e.showAlpha = true;
    e.selectedIndicator = v.indicator as typeof e.selectedIndicator;
    e.showCheckerboard = Boolean(v.checker);
    e.defaultValue = { h: 220, s: 70, v: 85 };
  },
});
