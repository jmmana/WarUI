import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';

export default colorpickerExample({
  id: 'COLO-A05-F18',
  title: 'Color-blindness simulation preview',
  expected:
    'Previews show how the color looks with protanopia, deuteranopia, tritanopia or achromatopsia, at the chosen severity.',
  controls: [numberControl('severity', 'cvdSeverity', 1, 0, 1)],
  setup(e, v, log, button) {
    e.panels = ['area', 'insights'];
    e.defaultValue = { h: 215, s: 70, v: 60 };
    e.cvdSimulation = true;
    e.cvdTypes = ['protanopia', 'deuteranopia', 'tritanopia', 'achromatopsia'];
    e.cvdSeverity = Number(v.severity);
  },
});
