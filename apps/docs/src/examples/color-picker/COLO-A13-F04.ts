import { createModelBinding } from '@warlockcode/warui';
import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A13-F04',
  title: 'Vue 3 adapter with v-model',
  expected:
    'The model updates on input by default and only on change when lazy; setting it back never loops.',
  controls: [
    check('lazy', 'lazy update', false),
    check('disabled', 'disabled'),
  ],
  setup(e, v, log, button) {
    e.disabled = Boolean(v.disabled);
    const binding = createModelBinding(e, {
      lazy: Boolean(v.lazy),
      onUpdate: (x) => log(`update:modelValue ${x}`),
    });
    button('Set model', () => binding.set('#00aa88'));
  },
});
