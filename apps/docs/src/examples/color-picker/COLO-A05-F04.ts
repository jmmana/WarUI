import {
  colorpickerExample,
  textControl,
  numberControl,
} from '../../lib/color-picker-example.js';

export default colorpickerExample({
  id: 'COLO-A05-F04',
  title: 'WCAG 2.x contrast ratio readout',
  expected:
    'The readout shows the contrast ratio of the color against the reference background, rounded to contrastPrecision. It updates as the color changes and logs contrastChange.',
  controls: [
    numberControl('digits', 'contrastPrecision', 2, 0, 4),
    textControl('bg', 'contrastBackground', 'white'),
  ],
  setup(e, v, log, button) {
    e.panels = ['area', 'insights'];
    e.defaultValue = { h: 215, s: 70, v: 60 };
    e.showContrast = true;
    e.contrastPrecision = Number(v.digits);
    e.contrastBackground = String(v.bg);
    for (const name of ['contrastChange'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
  },
});
