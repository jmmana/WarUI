import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A01-F06',
  title: 'Input-attached trigger',
  expected:
    'Enter or blur commits valid input once. Escape restores the last value. Short hexadecimal and functional RGB/HSL/HSV are accepted; names and trailing semicolons are rejected unless parseInput handles them.',
  controls: [
    check('focus', 'Open on focus'),
    choice('format', 'Input format', 'hex', ['hex', 'rgb', 'hsl', 'hsv']),
    choice('position', 'Swatch position', 'start', ['start', 'end']),
  ],
  setup(e, v, log, button) {
    e.displayMode = 'popover';
    e.trigger = 'input';
    e.openOnFocus = Boolean(v.focus);
    e.inputFormat = v.format as typeof e.inputFormat;
    e.swatchPosition = v.position as typeof e.swatchPosition;
    e.addEventListener('invalidInput', () =>
      log('Invalid input; last valid color retained.'),
    );
    e.addEventListener('valueInput', () => log(e.currentValue));
  },
});
