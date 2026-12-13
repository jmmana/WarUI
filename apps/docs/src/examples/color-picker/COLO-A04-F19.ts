import {
  colorpickerExample,
  textControl,
} from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A04-F19',
  title: 'Swatch search and filter',
  expected:
    'Typing filters swatches by label, id or hex with or without the hash, ignoring case. The result count is announced politely, no matches shows a message, clearing restores the full view and the selection is kept even when hidden.',
  controls: [
    check('search', 'swatchSearch', true),
    textControl('placeholder', 'swatchSearchPlaceholder', 'Search colors'),
  ],
  setup(e, v, log, button) {
    e.panels = ['swatches'];
    e.swatches = [0, 40, 80, 150, 200, 250, 290, 330].map((h, i) => ({
      color: { h, s: 70, v: 85 },
      label: `Shade ${i + 1}`,
    }));
    e.swatchColumns = 4;
    e.swatchSearch = Boolean(v.search);
    e.swatchSearchPlaceholder = String(v.placeholder);
    e.addEventListener('searchChange', (event) =>
      log(`searchChange ${JSON.stringify((event as CustomEvent).detail)}`),
    );
  },
});
