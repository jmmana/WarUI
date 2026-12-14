import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A11-F08',
  'Constant-time selected-set lookup',
  'isSelected answers from a set, so 50,000 selections cost the same as one.',
  [['virtual-scroll', true], ['max-tag-count', '5']],
  {
    setup: (f) => {
      f.options = Array.from(
        { length: 120000 },
        (_, i) => `Item ${String(i).padStart(6, '0')}`,
      );
      f.value = (f.options as string[]).slice(0, 50000);
    },
    actions: [
      [
        'Time 1,000 lookups',
        (f) => {
          const t = performance.now();
          let n = 0;
          for (let i = 0; i < 1000; i++)
            if (f.isSelected(`Item ${String(i * 97).padStart(6, '0')}`)) n++;
          return { hits: n, ms: Math.round(performance.now() - t) };
        },
      ],
      [
        'Option order',
        (f) => {
          f.selectionOrder = 'option';
          return { first: f.orderedValue()[0] };
        },
      ],
    ],
  },
);
