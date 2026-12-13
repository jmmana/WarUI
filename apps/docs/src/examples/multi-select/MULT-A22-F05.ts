import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A22-F05',
  'Lazy-loaded optional modules',
  'loadModule fetches a module once and reports progress through war-module-* events.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 10 }, (_, i) => `Option ${i + 1}`);
      f.modules = { virtual: () => Promise.resolve({ ready: true }) };
    },
    actions: [
      [
        'Load virtual',
        async (f) => {
          const seen: string[] = [];
          f.addEventListener('war-module-loaded', () => seen.push('loaded'));
          await f.loadModule('virtual');
          await f.loadModule('virtual');
          return { seen };
        },
      ],
    ],
  },
);
