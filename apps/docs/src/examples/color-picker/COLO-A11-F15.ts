import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A11-F15',
  title: 'Offset and arrow alignment under collisions',
  expected:
    'The gap equals the main offset, the arrow follows the anchor centre within its padding and swaps edges when the popover flips.',
  controls: [
    numberControl('offset', 'offset', 8, 0, 32),
    numberControl('cross', 'crossOffset', 0, -40, 40),
    check('arrow', 'arrow', true),
    numberControl('padding', 'arrowPadding', 8, 0, 32),
  ],
  setup(e, v, log) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.offset = Number(v.offset);
    e.crossOffset = Number(v.cross);
    e.arrow = Boolean(v.arrow);
    e.arrowPadding = Number(v.padding);
    e.onPlacementChange = (d) => log(`placement: ${d.placement}`);
    e.show();
  },
});
