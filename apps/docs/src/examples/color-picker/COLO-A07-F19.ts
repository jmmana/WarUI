import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A07-F19',
  title: 'React Hook Form adapter',
  expected:
    'fieldProps(field) maps a Controller field to value, onValueChange and onBlur, and focusPicker moves focus to the picker so an invalid submit can focus it.',
  controls: [
    choice('mode', 'mode', 'onChange', ['onSubmit', 'onBlur', 'onChange']),
  ],
  setup(e, v, log, button) {
    e.panels = ['area', 'hue'];
    e.defaultValue = '#fb5607';
    e.name = 'accent';
    e.addEventListener('valueChange', () =>
      log(`field.onChange(${e.currentValue}) in ${String(v.mode)} mode`),
    );
    e.addEventListener('focusout', () => log('field.onBlur()'));
    button('reset()', () => e.reset());
    button('setValue("accent", null)', () => e.setValue(null));
  },
});
