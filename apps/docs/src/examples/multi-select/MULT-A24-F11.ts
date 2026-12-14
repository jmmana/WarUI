import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A24-F11',
  'Missing or mistyped label and value fields',
  'labelFallback decides what shows for an option without a label.',
  [['label-fallback', 'placeholder']],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
    },
    actions: [
      ['No label', (f) => ({ label: f.labelFor({ value: 7 }) })],
      [
        'Skip',
        (f) => {
          f.labelFallback = 'skip';
          return { label: f.labelFor({ value: 7 }) ?? null };
        },
      ],
    ],
  },
);
