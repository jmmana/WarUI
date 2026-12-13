import { createValueAccessor } from '@warlockcode/warui';
import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A13-F05',
  title: 'Angular adapter with ControlValueAccessor',
  expected:
    'writeValue never emits, touched is set when focus leaves and the disabled state syncs from the control.',
  controls: [
    check('disabled', 'disable control'),
    check('onBlur', 'updateOn blur'),
  ],
  setup(e, v, log, button) {
    const acc = createValueAccessor(e, {
      updateOn: v.onBlur ? 'blur' : 'change',
    });
    acc.registerOnChange((x) => log(`onChange ${String(x)}`));
    acc.registerOnTouched(() => log('touched'));
    acc.setDisabledState(Boolean(v.disabled));
    button('patchValue', () => acc.writeValue('#aa3366'));
  },
});
