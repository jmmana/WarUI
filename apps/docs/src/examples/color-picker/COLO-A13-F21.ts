import { ENTRY_POINTS, loadColorPicker } from '@warlockcode/warui';
import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A13-F21',
  title: 'Entry points, tree-shaking and lazy loading',
  expected:
    'Utility-only imports exclude all UI code, each entry has a budget and the lazy helper retries failed loads.',
  controls: [
    check('utils', 'utils only', true),
    check('picker', 'full picker'),
  ],
  setup(e, v, log, button) {
    e.panels = ['area'];
    const chosen = ENTRY_POINTS.filter(
      (x) => (v.utils && !x.includesUi) || (v.picker && x.includesUi),
    );
    log(
      chosen
        .map(
          (x) =>
            `${x.name}: budget ${x.budgetGzip} gzip, ui=${String(x.includesUi)}`,
        )
        .join('\n'),
    );
    button(
      'Lazy load',
      () =>
        void loadColorPicker(() => Promise.resolve({ loaded: true })).then(() =>
          log('loaded'),
        ),
    );
  },
});
