import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A06-F11',
  title: 'Conic gradient from-angle and center',
  expected:
    'The from-angle dial spins the preview. In ring mode the stop handles sit on a circle. Positions output in percent or degrees.',
  controls: [
    choice('track', 'conicTrackStyle', 'ring', ['linear', 'ring']),
    choice('unit', 'stopPositionUnit', '%', ['%', 'deg']),
  ],
  setup(e, v, log, button) {
    e.panels = ['gradient'];
    e.mode = 'gradient';
    e.stops = [
      { color: { h: 195, s: 100, v: 100 }, position: 0 },
      { color: { h: 265, s: 80, v: 100 }, position: 50 },
      { color: { h: 28, s: 90, v: 100 }, position: 100 },
    ];
    e.gradientType = 'conic';
    e.conicTrackStyle = v.track as typeof e.conicTrackStyle;
    e.stopPositionUnit = v.unit as typeof e.stopPositionUnit;
    for (const name of ['angleChange'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
  },
});
