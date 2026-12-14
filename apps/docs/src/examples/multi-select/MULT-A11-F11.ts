import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A11-F11',
  'Random-access paged loading',
  'Only the pages in view stay cached; the least recent page is evicted.',
  [
    ['paging-mode', 'random'],
    ['page-cache-size', '3'],
  ],
  {
    setup: (f) => {
      f.options = ['Row 0'];
    },
    actions: [
      [
        'Visit pages 0-4',
        (f) => {
          const c = f.pageCache;
          for (let p = 0; p < 5; p++) c.markLoaded(p);
          return { map: c.map(5) };
        },
      ],
    ],
  },
);
