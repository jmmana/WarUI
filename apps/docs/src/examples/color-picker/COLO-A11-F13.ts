import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A11-F13',
  title: 'Collision-aware flip',
  expected:
    'Near the bottom edge the popover flips to the top, fallbacks are tried in order and the placement badge updates; with flip off it overflows.',
  controls: [
    check('flip', 'flip', true),
    numberControl('padding', 'collisionPadding', 8, 0, 48),
    choice('fallback', 'fallbackPlacements', 'top', ['top', 'end', 'start']),
  ],
  setup(e, v, log) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.flip = Boolean(v.flip);
    e.collisionPadding = Number(v.padding);
    e.fallbackPlacements = [String(v.fallback)];
    e.onPlacementChange = (d) => log(`placement: ${d.placement}`);
    e.show();
  },
});
