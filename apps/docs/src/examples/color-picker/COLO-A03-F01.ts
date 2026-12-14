import {
  colorpickerExample,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A03-F01',
  title: 'Editable hex field with commit on Enter or blur',
  expected:
    'Typing changes neither the swatch nor the event log until the value is committed. Enter or tabbing away updates the swatch and logs one valueChange event with the normalized hex value.',
  controls: [
    choice('commitOn', 'commitOn', 'enter+blur', [
      'enter',
      'blur',
      'enter+blur',
    ]),
    check('hex', 'showHexField', true),
    textControl('label', 'hexFieldLabel', 'Hex color'),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'inputs'];
    e.showHexField = Boolean(v.hex);
    e.commitOn = v.commitOn as typeof e.commitOn;
    e.hexFieldLabel = String(v.label);
    e.addEventListener('valueChange', () =>
      log(`valueChange ${e.currentValue}`),
    );
    e.addEventListener('hexCommit', (event) =>
      log(`hexCommit ${JSON.stringify((event as CustomEvent).detail)}`),
    );
    e.value = undefined;
    e.defaultValue = { h: 220, s: 75, v: 80 };
  },
});
