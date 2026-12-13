import { colorpickerExample } from '../../lib/color-picker-example.js';

export default colorpickerExample({
  id: 'COLO-A07-F14',
  title: 'Constraint validation API and custom validators',
  expected:
    'Validators run on commit. checkValidity() dispatches invalid and validationMessage reports the first failing validator.',
  controls: [],
  setup(e, v, log, button) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.defaultValue = 'hsl(220, 60%, 20%)';
    e.validators = [
      {
        message: 'Color must not be dark.',
        validate: (value) => value !== null && !value.startsWith('#'),
      },
    ];
    e.addEventListener('invalid', () => log(`invalid: ${e.validationMessage}`));
    button('checkValidity()', () => log(`valid: ${String(e.checkValidity())}`));
    button('setCustomValidity', () => e.setCustomValidity('Manual error'));
  },
});
