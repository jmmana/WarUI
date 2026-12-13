import { warMultiSelectExample } from '../../lib/multi-select-example.js';

const rows = Array.from({ length: 10000 }, (_, i) => ({
  value: i,
  label:
    i % 3 === 0 ? `Contact ${i} with a longer description` : `Contact ${i}`,
}));

export default warMultiSelectExample(
  'MULT-A09-F25',
  'Variable-Height Options with Virtualization',
  'measureOptions records real row heights from an estimatedOptionHeight so scrolling does not jump.',
  [],
  {
    setup: (f) => {
      f.valueField = 'value';
      f.textField = 'label';
      f.options = rows;
      f.virtualScroll = true;
      f.measureOptions = true;
      f.estimatedOptionHeight = 32;
      f.show();
    },
    actions: [
      [
        'Measure row 0 as 64px',
        (f) => {
          f.measureOption(0, 64);
          return { measured: true };
        },
      ],
    ],
  },
);
