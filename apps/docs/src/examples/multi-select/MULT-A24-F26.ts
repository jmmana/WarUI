import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A24-F26',
  'Security diagnostics mode and configuration audit',
  'auditConfig lists risky settings and diagnostics emits them as war-security-warning.',
  [
    ['render-mode', 'html'],
    ['diagnostics', true],
  ],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
    },
    actions: [['Audit', (f) => ({ findings: f.auditConfig() })]],
  },
);
