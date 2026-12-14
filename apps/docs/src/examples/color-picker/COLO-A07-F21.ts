import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A07-F21',
  title: 'Svelte bind:value adapter',
  expected:
    'The bindValue action keeps a Svelte variable and the picker in step: committed picker changes update the variable, store changes update the picker without emitting.',
  controls: [
    choice('timing', 'changeTiming', 'commit', ['live', 'commit', 'close']),
  ],
  setup(e, v, log, button) {
    e.panels = ['area', 'hue'];
    e.defaultValue = '#ffbe0b';
    e.name = 'highlight';
    e.changeTiming = v.timing as typeof e.changeTiming;
    e.addEventListener('valueChange', () =>
      log(`store.set(${e.currentValue}); form value ${String(e.formValue)}`),
    );
    button('Set store externally', () =>
      e.setValue('#fb5607', { emit: false }),
    );
  },
});
