import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A11-F10',
  'Infinite scroll with async page loading',
  'Near the loaded end the field asks for the next page through war-load-more.',
  [
    ['virtual-scroll', true],
    ['has-more', true],
    ['load-threshold', '5'],
    ['total-count', '2000000'],
  ],
  {
    setup: (f) => {
      f.options = Array.from({ length: 100 }, (_, i) => `Row ${i}`);
      f.addEventListener('war-load-more', () => {
        const n = (f.options as string[]).length;
        f.options = [
          ...(f.options as string[]),
          ...Array.from({ length: 100 }, (_, i) => `Row ${n + i}`),
        ];
      });
    },
    actions: [
      [
        'Show',
        (f) => {
          f.show();
        },
      ],
      ['Rows loaded', (f) => ({ rows: (f.options as string[]).length })],
    ],
  },
);
