import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A07-F18',
  title: 'Angular forms adapter (ControlValueAccessor)',
  expected:
    'createValueAccessor(element) supplies writeValue, registerOnChange, registerOnTouched, setDisabledState and validate for an Angular directive. writeValue never emits; updateOn blur defers the change until the field loses focus.',
  controls: [
    choice('updateOn', 'updateOn', 'change', ['change', 'blur']),
    check('disabled', 'control.disable()', false),
  ],
  markup: () => '',
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.required = true;
    e.emptyStart = true;
    e.addEventListener('valueChange', () =>
      log(
        `control.value ${e.currentValue}; updateOn ${String(v.updateOn)}; valid ${String(e.checkValidity())}`,
      ),
    );
    e.disabled = Boolean(v.disabled);
    log(
      'Wrap createValueAccessor(element, { updateOn }) in an Angular directive that provides NG_VALUE_ACCESSOR and NG_VALIDATORS.',
    );
  },
});
