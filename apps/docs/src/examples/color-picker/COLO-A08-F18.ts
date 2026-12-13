import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A08-F18',
  title: 'Keyboard-navigable swatch grid with roving tabindex',
  expected:
    'The grid is one tab stop that enters on the selected swatch. Arrows move in two dimensions, the selected swatch shows a check mark, and duplicate labels stay distinguishable.',
  controls: [
    choice('pattern', 'swatchPattern', 'listbox', ['listbox', 'grid']),
    numberControl('columns', 'swatchColumns', 6, 2, 12),
    check('follow', 'selectionFollowsFocus', false),
  ],
  setup(e, v, log) {
    e.panels = ['swatches'];
    e.swatches = Array.from({ length: 24 }, (_, i) => ({
      color: { h: (i * 15) % 360, s: 70, v: 60 + (i % 3) * 15 },
      label: i === 3 ? 'Accent' : i === 9 ? 'Accent' : `Color ${i + 1}`,
    }));
    e.defaultValue = { h: 45, s: 70, v: 75 };
    e.swatchPattern = v.pattern as typeof e.swatchPattern;
    e.swatchColumns = Number(v.columns);
    e.selectionFollowsFocus = Boolean(v.follow);
    e.onSwatchSelect = (d) => log(JSON.stringify(d));
  },
});
