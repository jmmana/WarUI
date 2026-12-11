import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A02-F21',
  'Option normalization hook and diagnostics',
  'normalizeOption rewrites items; rejected ones are listed in invalidOptions.',
  [],
  {
    setup: (f) => {
      f.normalizeOption = (r) => (r === '' ? null : String(r).trim());
      f.options = [' Austria ', '', 'Belgium'];
    },
    actions: [['Invalid', (f) => ({ invalid: f.invalidOptions.length })]],
  },
);
