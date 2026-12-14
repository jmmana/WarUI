import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A11-F04',
  title: 'Touch scroll and gesture isolation',
  expected:
    'The area never scrolls the page; tracks with pan-y let a vertical swipe scroll while a horizontal swipe adjusts the value.',
  controls: [
    choice('area', 'touchAction', 'none', ['none', 'pan-y', 'auto']),
    choice('track', 'trackTouchAction', 'none', ['none', 'pan-y']),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.touchAction = String(v.area);
    e.trackTouchAction = String(v.track);
    log(`area ${e.touchAction}, tracks ${e.trackTouchAction}`);
  },
});
