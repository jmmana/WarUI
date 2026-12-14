import { colorPickerFieldProps, focusColorPicker } from '@warlockcode/warui';
import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A13-F08',
  title: 'React Hook Form field helpers',
  expected:
    'colorPickerFieldProps maps a form field onto the picker props; changes call field.onChange and focusColorPicker moves focus to the picker.',
  controls: [check('empty', 'empty field value', false)],
  setup(e, v, log, button) {
    const field = {
      name: 'brand',
      value: v.empty ? '' : '#336699',
      onChange: (x: unknown) => log(`field.onChange ${String(x)}`),
      onBlur: () => log('field.onBlur'),
    };
    const props = colorPickerFieldProps(field);
    log(`value ${String(props.value)}, name ${String(props.name)}`);
    props.ref(e);
    e.addEventListener('valueChange', (event) =>
      props.onValueChange((event as CustomEvent<{ value: string }>).detail),
    );
    e.addEventListener('blur', () => props.onBlur());
    button('focus picker', () => focusColorPicker(e));
  },
});
