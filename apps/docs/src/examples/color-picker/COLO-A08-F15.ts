import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A08-F15',
  title: 'Reduced-motion support',
  expected:
    'With reduced motion no transition or animation runs and focus does not wait for any animation. never is not recommended and logs a development warning.',
  controls: [
    choice('mode', 'reducedMotion', 'always', ['auto', 'always', 'never']),
  ],
  setup(e, v, log) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.reducedMotion = v.mode as typeof e.reducedMotion;
    void e.updateComplete.then(() =>
      log(
        `reduced motion ${e.hasAttribute('data-reduced-motion') ? 'on' : 'off'}`,
      ),
    );
  },
});
