import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A22-F02',
  'Tree-shakeable feature modules',
  'Optional features are grouped by module so an import pulls in only what it uses.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 10 }, (_, i) => `Option ${i + 1}`);
    },
    actions: [
      [
        'Modules',
        () => ({ modules: ['core', 'virtual', 'async', 'group', 'creatable'] }),
      ],
    ],
  },
);
