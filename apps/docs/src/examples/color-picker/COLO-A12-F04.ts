import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A12-F04',
  title: 'rAF-throttled pointer updates',
  expected:
    'In raf mode value updates stay at or below one per frame and the last position is always applied; sync mode updates on every event.',
  controls: [
    choice('mode', 'updateScheduling', 'raf', ['raf', 'sync']),
    check('coalesce', 'usePointerCoalescing', true),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.updateScheduling = v.mode as typeof e.updateScheduling;
    e.usePointerCoalescing = Boolean(v.coalesce);
    e.addEventListener('valueInput', () => {
      const s = e.pointerStats;
      log(`events ${s.events}, frames ${s.frames}`);
    });
  },
});
