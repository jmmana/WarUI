import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A06-F04',
  title: 'Remove stops',
  expected:
    'Delete, the remove button or dragging a handle off the track removes a stop. Removal is blocked at minStops and logs stopRemove.',
  controls: [
    numberControl('min', 'minStops', 2, 2, 4),
    check('dragOut', 'removeOnDragOut', true),
  ],
  setup(e, v, log, button) {
    e.panels = ['gradient'];
    e.mode = 'gradient';
    e.stops = [
      { color: { h: 0, s: 90, v: 100 }, position: 0 },
      { color: { h: 60, s: 90, v: 100 }, position: 33 },
      { color: { h: 120, s: 90, v: 100 }, position: 66 },
      { color: { h: 240, s: 90, v: 100 }, position: 100 },
    ];
    e.minStops = Number(v.min);
    e.removeOnDragOut = Boolean(v.dragOut);
    for (const name of ['stopRemove'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
    button('Remove selected', () => e.removeStop());
  },
});
