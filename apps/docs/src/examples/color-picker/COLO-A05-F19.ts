import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';

export default colorpickerExample({
  id: 'COLO-A05-F19',
  title:
    'Simulated-vision mode for the palette, with distinguishability warnings',
  expected:
    'When two simulated colors fall under the distinctness threshold, cvdConflict logs the pairs.',
  controls: [numberControl('threshold', 'cvdDistinctThreshold', 0.02, 0, 1)],
  setup(e, v, log, button) {
    e.panels = ['area', 'insights'];
    e.defaultValue = { h: 215, s: 70, v: 60 };
    e.cvdSimulation = true;
    e.cvdPaletteMode = true;
    e.cvdDistinctThreshold = Number(v.threshold);
    for (const name of ['cvdConflict'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
  },
});
