import { createColorPicker } from '@warlockcode/warui';
import {
  colorpickerExample,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A13-F01',
  title: 'Framework-agnostic core in vanilla JavaScript',
  expected:
    'A plain container mounts the picker; programmatic setValue is silent unless emit is requested and destroy removes every node and listener.',
  controls: [
    textControl('value', 'value', '#3366ff'),
    choice('format', 'format', 'hex', ['hex', 'rgb', 'hsl', 'oklch']),
    check('disabled', 'disabled'),
  ],
  setup(e, v, log, button) {
    const box = e.ownerDocument.createElement('div');
    e.replaceWith(box);
    let picker = createColorPicker(box, {
      value: String(v.value) as `#${string}`,
      disabled: Boolean(v.disabled),
      onInput: (d) => log(`input ${d.value}`),
      onChange: (d) => log(`change ${d.value}`),
    });
    button('setValue silently', () => picker.setValue(String(v.value)));
    button('setValue with emit', () =>
      picker.setValue('#ff8800', { emit: true }),
    );
    button('Destroy / remount', () => {
      if (box.children.length) picker.destroy();
      else
        picker = createColorPicker(box, {
          value: String(v.value) as `#${string}`,
        });
      log(`nodes in host: ${box.children.length}`);
    });
  },
});
