import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F24',
  'Blazor EditForm Integration',
  'A Regions field with required and min-selected reports invalid until two are chosen, like an EditForm field.',
  [
    ['name', 'regions'],
    ['required', true],
    ['min-selected', '2'],
  ],
  {
    setup: (f) => {
      f.options = ['Europe', 'Asia', 'Africa', 'Oceania'];
    },
    actions: [
      ['Submit', (f) => ({ valid: f.reportValidity() })],
      [
        'Select two',
        async (f) => {
          f.select('Europe');
          f.select('Asia');
          await f.updateComplete;
          return { valid: f.reportValidity() };
        },
      ],
    ],
  },
);
