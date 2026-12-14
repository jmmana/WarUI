import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A06-F18',
  title: 'Stop constraints and locked stops',
  expected:
    'Locked stops can be selected but not edited, moved or removed. Attempts log stopLockedAttempt.',
  controls: [check('endpoints', 'lockEndpoints', true)],
  setup(e, v, log, button) {
    e.panels = ['area', 'hue', 'gradient'];
    e.mode = 'gradient';
    e.showLocks = true;
    e.stops = [
      { color: { h: 195, s: 100, v: 100 }, position: 0 },
      { color: { h: 265, s: 80, v: 100 }, position: 50 },
      { color: { h: 28, s: 90, v: 100 }, position: 100 },
    ];
    e.lockEndpoints = Boolean(v.endpoints);
    for (const name of ['stopLockedAttempt'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
    button('Try removing stop 1', () => e.removeStop(0));
  },
});
