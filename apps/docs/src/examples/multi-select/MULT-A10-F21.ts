import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A10-F21',
  'Dependent request parameters',
  'sourceParams reach the data source and reset the cache when they change.',
  [],
  {
    setup: (f) => {
      f.options = [];
      f.debounce = 0;
      f.dataSource = () =>
        Promise.resolve({ rows: ['Austria', 'Belgium'] } as never);
      f.transformResponse = (r) => ({
        items: (r as { rows: string[] }).rows,
        total: 1240,
      });
      f.sourceParams = { country: 'de' };
    },
    actions: [
      [
        'Change country',
        (f) => {
          f.sourceParams = { country: 'fr' };
          return { params: f.sourceParams };
        },
      ],
    ],
  },
);
