import {
  colorpickerExample,
  textControl,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A08-F17',
  title: 'Accessible text inputs with validation feedback',
  expected:
    'Every field has a programmatic label. An invalid commit sets aria-invalid and shows a linked alert; the previous valid color is kept and the error clears once the input is valid.',
  controls: [
    choice('validateOn', 'validateOn', 'commit', ['commit', 'input']),
    textControl(
      'message',
      'errorMessages.invalid',
      'Enter a color such as #3366cc',
    ),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'inputs'];
    e.defaultValue = '#3366cc';
    e.validateOn = v.validateOn as typeof e.validateOn;
    e.errorMessages = { invalid: String(v.message) };
    e.onInvalidInput = (d) => log(`rejected "${d.value}"`);
  },
});
