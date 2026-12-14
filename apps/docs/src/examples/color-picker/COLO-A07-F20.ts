import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A07-F20',
  title: 'Vue v-model adapter',
  expected:
    'vueModel(element, emit, { lazy, name }) emits update:modelValue (or update:value) for changes. With lazy it switches to commit timing, and external ref changes never echo back.',
  controls: [
    check('lazy', 'v-model.lazy', false),
    check('named', 'v-model:value', false),
  ],
  setup(e, v, log, button) {
    e.panels = ['area', 'hue'];
    e.defaultValue = '#8ac926';
    e.changeTiming = v.lazy ? 'commit' : 'live';
    const event = v.named ? 'update:value' : 'update:modelValue';
    e.addEventListener('valueChange', () => log(`${event} ${e.currentValue}`));
    button('Set ref externally', () => {
      e.setValue('#1982c4', { emit: false });
      log('external change, no event');
    });
  },
});
