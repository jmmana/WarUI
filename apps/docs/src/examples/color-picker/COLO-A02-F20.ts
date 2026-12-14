import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A02-F20',
  title: 'Multi-format readout and copy panel',
  expected:
    'A table lists the color in every chosen format with a copy button. Without the clipboard API the text can still be selected.',
  controls: [check('table', 'showFormatTable', true)],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'inputs'];
    e.showFormatTable = Boolean(v.table);
    e.formatTableFormats = ['hex', 'rgb', 'hsl', 'hwb', 'oklch'];
    e.addEventListener('copy', (event) =>
      log(`copied ${JSON.stringify((event as unknown as CustomEvent).detail)}`),
    );
    e.addEventListener('copyFallback', () =>
      log('clipboard unavailable: select the text'),
    );
    e.value = { h: 215, s: 76, v: 96 };
  },
});
