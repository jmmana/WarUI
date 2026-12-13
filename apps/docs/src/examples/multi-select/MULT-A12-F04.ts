import {
  warMultiSelectExample,
  pressKey,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A12-F04',
  'PageUp/PageDown navigation with configurable page size',
  'PageDown and PageUp move the active option by page-size options, or by the visible rows when it is 0.',
  [['page-size', '10']],
  {
    setup: (f) => {
      f.options = Array.from(
        { length: 200 },
        (_, i) => `Item ${String(i + 1).padStart(3, '0')}`,
      );
      f.show();
    },
    actions: [
      ['Page down', (f) => pressKey(f, 'PageDown')],
      ['Page up', (f) => pressKey(f, 'PageUp')],
    ],
  },
);
