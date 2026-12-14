import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A25-F10',
  'Live accessibility audit panel',
  'runA11yAudit checks the rendered structure and lists any violations.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
      f.label = 'Fruit';
    },
    actions: [
      ['Audit closed', (f) => ({ issues: f.runA11yAudit() })],
      [
        'Audit open',
        async (f) => {
          f.show();
          await f.updateComplete;
          return { issues: f.runA11yAudit() };
        },
      ],
    ],
  },
);
