import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A04-F12',
  title: 'Custom swatches: add and remove',
  expected:
    'The plus button adds the current color until customMax is reached. Duplicates are rejected with a reason, Delete or Backspace removes a focused custom swatch, Undo restores it at its index and every change logs customSwatchesChange.',
  controls: [
    numberControl('max', 'customMax', 4, 1, 12),
    check('dupes', 'allowDuplicates'),
  ],
  setup(e, v, log, button) {
    e.panels = ['swatches'];
    e.swatches = [0, 40, 80, 150, 200, 250, 290, 330].map((h) => ({
      h,
      s: 70,
      v: 85,
    }));
    e.swatchColumns = 4;
    e.allowCustomAdd = true;
    e.customMax = Number(v.max);
    e.allowDuplicates = Boolean(v.dupes);
    for (const name of ['customSwatchesChange', 'customAddRejected'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail)}`),
      );
  },
});
