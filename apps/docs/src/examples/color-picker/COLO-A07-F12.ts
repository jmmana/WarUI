import {
  colorpickerExample,
  textControl,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A07-F12',
  title: 'Native form integration',
  expected:
    'With a name, the picker submits its committed value in submitFormat through the form. An empty value submits an empty string.',
  controls: [
    choice('format', 'submitFormat', 'hex', ['hex', 'rgb', 'hsl']),
    textControl('name', 'name', 'accent'),
  ],
  setup(e, v, log, button) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.name = String(v.name);
    e.defaultValue = 'hsl(220, 60%, 50%)';
    e.submitFormat = v.format as typeof e.submitFormat;
    button('Log form value', () => log(`formValue ${String(e.formValue)}`));
  },
});
