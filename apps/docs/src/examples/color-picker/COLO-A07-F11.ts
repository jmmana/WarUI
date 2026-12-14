import {
  colorpickerExample,
  textControl,
} from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A07-F11',
  title: 'required state and validation messaging',
  expected:
    'A required picker with no color is invalid. The message is linked through aria-describedby and a custom errorMessage overrides the default.',
  controls: [
    check('required', 'required', true),
    textControl('message', 'errorMessage', 'Please choose a color.'),
  ],
  setup(e, v, log, button) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.value = null as unknown as undefined;
    e.required = Boolean(v.required);
    e.errorMessage = String(v.message);
    e.addEventListener('invalid', () => log('invalid event'));
    button('reportValidity()', () =>
      log(`valid: ${String(e.reportValidity())}`),
    );
  },
});
