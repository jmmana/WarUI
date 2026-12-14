import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A24-F07',
  'Trusted Types compatibility',
  'The field never assigns strings to innerHTML; sanitized HTML is only produced for templates the host opts into.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
    },
    actions: [['Audit', (f) => ({ findings: f.auditConfig() })]],
  },
);
