import { defineWarColorPicker, forwardPublicEvents } from '@warlockcode/warui';
import {
  colorpickerExample,
  textControl,
} from '../../lib/color-picker-example.js';

export default colorpickerExample({
  id: 'COLO-A13-F02',
  title: '<war-color-picker> Web Component',
  expected:
    'The element keeps attribute and property in sync, emits bubbling composed war-input and war-change events and registers aliases idempotently.',
  controls: [
    textControl('tag', 'custom tag name', 'x-brand-picker'),
    textControl('value', 'value attribute', '#ff8800'),
  ],
  setup(e, v, log, button) {
    e.setAttribute('value', String(v.value));
    forwardPublicEvents(e);
    e.addEventListener('war-change', (ev) =>
      log(`war-change ${(ev as CustomEvent<{ value: string }>).detail.value}`),
    );
    button('Register alias twice', () => {
      defineWarColorPicker(String(v.tag));
      defineWarColorPicker(String(v.tag));
      log(
        `defined: ${String(customElements.get(String(v.tag)) !== undefined)}`,
      );
    });
  },
});
