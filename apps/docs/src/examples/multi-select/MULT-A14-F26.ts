import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A14-F26',
  'Screen reader and platform verification matrix',
  'Guided scenarios for manual screen reader checks; results are recorded locally and never uploaded.',
  [['label', 'Fruit']],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry'];
    },
    actions: [
      [
        'List scenarios',
        () => ({
          scenarios: [
            'name',
            'open',
            'navigate',
            'select',
            'deselect',
            'range',
            'results',
            'no results',
            'remove tag',
            'tag navigation',
            'loading',
            'error',
          ],
        }),
      ],
    ],
  },
);
