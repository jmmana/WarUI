import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A24-F25',
  'Error isolation for developer callbacks',
  'guarded keeps a throwing callback from breaking the field and reports per errorReporting.',
  [['error-reporting', 'once']],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
    },
    actions: [
      [
        'Throwing callback',
        (f) => {
          let reports = 0;
          f.addEventListener('war-callback-error', () => reports++);
          const boom = (): string => {
            throw new Error('x');
          };
          f.guarded('filter', boom, '');
          f.guarded('filter', boom, '');
          return { reports };
        },
      ],
    ],
  },
);
