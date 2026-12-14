import {
  colorpickerExample,
  textControl,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A13-F19',
  title: 'Theming via WarUI theme tokens and CSS custom properties',
  expected:
    'Chrome colors come from documented custom properties; forced-colors keeps handles and focus visible.',
  controls: [
    choice('scheme', 'theme', 'light', ['light', 'dark']),
    textControl('surface', '--war-cp-surface', '#ffffff'),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.colorScheme = v.scheme as typeof e.colorScheme;
    e.tokens = { surface: String(v.surface) };
    log(`--war-cp-surface = ${String(v.surface)}`);
  },
});
