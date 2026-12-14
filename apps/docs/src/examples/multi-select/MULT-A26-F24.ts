import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A26-F24',
  'In-browser accessibility audit panel',
  'runA11yAudit lists structural violations of the rendered field.',
  [['label', 'Fruit']],
  {
    setup: (f) => {
      f.options = [
        'Apple',
        'Banana',
        'Cherry',
        'Date',
        'Elderberry',
        'Fig',
        'Grape',
        'Honeydew',
      ];
    },
    actions: [['Audit', (f) => ({ issues: f.runA11yAudit() })]],
  },
);
