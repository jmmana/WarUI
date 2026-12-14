import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A06-F15',
  title: 'Hard stops and two-position stops',
  expected:
    'Two-position stops show as a handle pair joined by a bar. Make hard edge sets a stop equal to the next one. Disabling the option expands them to single stops.',
  controls: [check('twoPosition', 'allowTwoPositionStops', true)],
  setup(e, v, log, button) {
    e.panels = ['gradient'];
    e.mode = 'gradient';
    e.showHardEdge = true;
    e.setGradient(
      `linear-gradient(90deg, hsl(0, 100%, 50%) 0% 33%, hsl(0, 0%, 100%) 33% 66%, hsl(240, 100%, 50%) 66% 100%)`,
    );
    e.allowTwoPositionStops = Boolean(v.twoPosition);
    button('Split selected', () => e.splitStop());
  },
});
