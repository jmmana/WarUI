import { colorPickerAction } from '@warlockcode/warui';
import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A13-F06',
  title: 'Svelte adapter with bind:value',
  expected:
    'The action keeps one instance across prop updates and cleans up with its node.',
  controls: [
    choice('mode', 'mode', 'action', ['action', 'component']),
    check('disabled', 'disabled'),
  ],
  setup(e, v, log, button) {
    const node = e.ownerDocument.createElement('div');
    e.replaceWith(node);
    const action = colorPickerAction(node, {
      value: '#336699',
      disabled: Boolean(v.disabled),
      oninput: (x) => log(`oninput ${x}`),
      onchange: (x) => log(`onchange ${x}`),
    });
    button('update', () => {
      action.update({ value: '#993366', disabled: Boolean(v.disabled) });
      log(`instances: ${node.querySelectorAll('war-color-picker').length}`);
    });
    button('destroy', () => action.destroy());
  },
});
