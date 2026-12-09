import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A11-F18',
  'Opt-In Performance Instrumentation Panel',
  'Measure how long filtering and rendering take on this device.',
  [],
  {
    options: Array.from({ length: 2000 }, (_, i) => `Row ${i + 1}`),
    actions: [
      [
        'Measure open',
        (box) => {
          const start = performance.now();
          box.show();
          void box.updateComplete.then(() => {
            box.dataset.ms = (performance.now() - start).toFixed(1);
          });
        },
      ],
      ['Read milliseconds', (box) => box.dataset.ms ?? 'press Measure first'],
    ],
  },
);
