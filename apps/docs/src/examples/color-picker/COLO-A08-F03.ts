import {
  bindAria,
  colorpickerExample,
  textControl,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A08-F03',
  title: 'Saturation and brightness area as a two-axis keyboard control',
  expected:
    'Combined mode is one slider whose value text names both axes; aria-valuenow is the saturation. Split mode exposes one slider per axis.',
  controls: [
    choice('mode', 'areaMode', 'combined', ['combined', 'split']),
    textControl('label', 'areaLabel', 'Saturation and value'),
  ],
  setup(e, v, log) {
    e.variant = 'square';
    e.panels = ['area', 'hue'];
    e.defaultValue = { h: 210, s: 60, v: 80 };
    e.areaMode = v.mode as typeof e.areaMode;
    e.areaLabel = String(v.label);
    bindAria(e, log, 'area');
  },
});
