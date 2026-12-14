import {
  colorpickerExample,
  textControl,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A07-F03',
  title: 'Null and empty value representation',
  expected:
    'Null, an empty string and a blank string render the empty state with a placeholder. A color with alpha 0 is a real value, not empty.',
  controls: [
    choice('empty', 'emptyValue', 'null', ['null', 'empty string']),
    textControl('placeholder', 'placeholder', 'No color'),
  ],
  setup(e, v, log, button) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.showAlpha = true;
    e.value = null as unknown as undefined;
    e.placeholder = String(v.placeholder);
    e.emptyValue = v.empty === 'null' ? null : '';
    button('Set null', () => {
      e.value = null as unknown as undefined;
    });
    button('Set transparent', () => {
      e.value = 'hsla(0, 0%, 0%, 0)';
    });
    button('Log getValue()', () =>
      log(`getValue ${JSON.stringify(e.getValue())}`),
    );
  },
});
