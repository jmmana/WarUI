import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';

export default colorpickerExample({
  id: 'COLO-A06-F03',
  title: 'Add a stop by clicking the track',
  expected:
    'Clicking the track adds a stop at that position with an interpolated color, selects it and logs stopAdd. Past maxStops nothing is added.',
  controls: [numberControl('max', 'maxStops', 5, 2, 10)],
  setup(e, v, log, button) {
    e.panels = ['area', 'hue', 'gradient'];
    e.mode = 'gradient';
    e.stops = [
      { color: { h: 190, s: 100, v: 100 }, position: 0 },
      { color: { h: 215, s: 100, v: 100 }, position: 100 },
    ];
    e.maxStops = Number(v.max);
    for (const name of ['stopAdd'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
    button('Add at 50%', () => e.addStop(50));
  },
});
